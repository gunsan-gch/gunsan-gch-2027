/* =========================================================================
   🕵️ 수상한 영수증 잡아라! — 순수 규칙·채점 엔진 (DOM 없음 · 브라우저/Node 공용)
   ========================================================================= */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.LabSlipRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  function getCore(injected) {
    if (injected) return injected;
    if (root && root.LabCore) return root.LabCore;
    if (typeof require === 'function') return require('./lab-core.js');
    throw new Error('LabCore is required');
  }

  function buildSession(dataset, seed, coreOverride) {
    const core = getCore(coreOverride);
    const rng = core.createRng(dataset.id, dataset.ver, seed);
    const minErr = Array.isArray(dataset.errors) ? dataset.errors[0] : 2;
    const maxErr = Array.isArray(dataset.errors) ? dataset.errors[1] : 3;
    const maxSame = Number(dataset.maxSameReason || 2);
    const total = Number(dataset.count || 6);

    const normals = rng.shuffle(dataset.items.filter(it => it.verdict === 'pass'));
    const errors = rng.shuffle(dataset.items.filter(it => it.verdict === 'reject'));
    const targetErrCount = Math.min(errors.length, rng.int(minErr, maxErr));

    const pickedErrors = [];
    const reasonCounts = Object.create(null);
    for (const item of errors) {
      if (pickedErrors.length >= targetErrCount) break;
      const r = item.reason || 'other';
      if ((reasonCounts[r] || 0) >= maxSame) continue;
      reasonCounts[r] = (reasonCounts[r] || 0) + 1;
      pickedErrors.push(item);
    }

    const pickedNormals = normals.slice(0, Math.max(0, total - pickedErrors.length));
    const items = rng.shuffle(pickedErrors.concat(pickedNormals));
    return {
      taskId: dataset.id,
      ver: dataset.ver,
      seed: String(seed),
      items,
      errorCount: pickedErrors.length,
      normalCount: pickedNormals.length
    };
  }

  function evaluateDecision(item, decision, scoreConfig) {
    const sc = Object.assign(
      { passOk: 15, rejectOk: 25, wrongFix: 15, wrongReason: 5, falseAlarm: -10, miss: -20, unverified: 0 },
      scoreConfig || {}
    );
    const verdict = decision.verdict;
    const reason = decision.reason || null;
    const viewed = Boolean(decision.viewedEvidence);
    const fixValue = decision.fixValue == null ? null : Number(decision.fixValue);
    const maxPoints = item.verdict === 'pass' ? sc.passOk : sc.rejectOk;

    if (item.verdict === 'pass') {
      if (verdict === 'reject') {
        return {
          outcome: 'false_alarm',
          points: sc.falseAlarm,
          maxPoints,
          ok: false,
          summary: '멀쩡한 영수증을 의심해 버렸어요! (친구들이 기다려요)'
        };
      }
      if (!viewed) {
        return {
          outcome: 'unverified',
          points: sc.unverified,
          maxPoints,
          ok: false,
          summary: '진짜 영수증을 펼쳐 보지 않고 찍어서 0점이에요!'
        };
      }
      return {
        outcome: 'pass_ok',
        points: sc.passOk,
        maxPoints,
        ok: true,
        summary: '영수증까지 꼼꼼히 확인하고 통과시켰어요!'
      };
    }

    // 수상한 기록 (reject가 정답)
    if (verdict === 'pass') {
      return {
        outcome: 'miss',
        points: sc.miss,
        maxPoints,
        ok: false,
        summary: '앗! 수상한 영수증을 그냥 통과시켜 버렸어요!'
      };
    }

    if (!viewed) {
      return {
        outcome: 'unverified',
        points: sc.unverified,
        maxPoints,
        ok: false,
        summary: '진짜 영수증을 확인하지 않고 찍어서 0점이에요!'
      };
    }

    if (reason !== item.reason) {
      return {
        outcome: 'wrong_reason',
        points: sc.wrongReason,
        maxPoints,
        ok: false,
        summary: '수상한 건 잘 찾았는데, 이유가 조금 달랐어요!'
      };
    }

    if (item.requiresFix && fixValue !== Number(item.fixAnswer)) {
      return {
        outcome: 'wrong_fix',
        points: sc.wrongFix,
        maxPoints,
        ok: false,
        summary: '이유는 정확해요! 다만 고친 금액이 조금 달랐어요.'
      };
    }

    return {
      outcome: 'reject_ok',
      points: sc.rejectOk,
      maxPoints,
      ok: true,
      summary: item.requiresFix
        ? '완벽해요! 수상한 이유부터 금액 수정까지 한 번에 맞혔어요!'
        : '정확해요! 수상한 기록과 이유를 딱 잡아냈어요!'
    };
  }

  function rankForScore(score) {
    if (score >= 90) return '🕵️ 전설의 매점 탐정!';
    if (score >= 70) return '⭐ 센스 만점 돈 지킴이!';
    if (score >= 45) return '🔍 성장 중인 초보 탐정!';
    return '🌱 영수증을 먼저 펼쳐 보고 한 판 더!';
  }

  function summarizeSession(dataset, items, decisions) {
    let raw = 0;
    let maxRaw = 0;
    const metrics = {
      total: items.length,
      errorCount: 0,
      normalCount: 0,
      passOk: 0,
      rejectOk: 0,
      wrongFix: 0,
      wrongReason: 0,
      falseAlarm: 0,
      miss: 0,
      unverified: 0
    };
    const results = [];

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const dec = decisions[i];
      const ev = evaluateDecision(item, dec, dataset.score);
      raw += ev.points;
      maxRaw += ev.maxPoints;
      if (item.verdict === 'reject') metrics.errorCount += 1;
      else metrics.normalCount += 1;

      if (ev.outcome === 'pass_ok') metrics.passOk += 1;
      else if (ev.outcome === 'reject_ok') metrics.rejectOk += 1;
      else if (ev.outcome === 'wrong_fix') metrics.wrongFix += 1;
      else if (ev.outcome === 'wrong_reason') metrics.wrongReason += 1;
      else if (ev.outcome === 'false_alarm') metrics.falseAlarm += 1;
      else if (ev.outcome === 'miss') metrics.miss += 1;
      else if (ev.outcome === 'unverified') metrics.unverified += 1;

      results.push({ index: i + 1, item, decision: dec, eval: ev });
    }

    const score = maxRaw > 0 ? Math.max(0, Math.min(100, Math.round((raw / maxRaw) * 100))) : 0;
    const missed = results
      .filter(r => !r.eval.ok)
      .sort((a, b) => (b.eval.maxPoints - b.eval.points) - (a.eval.maxPoints - a.eval.points));

    const misses = missed.map(r => {
      const rightAct = r.item.verdict === 'pass'
        ? '이상 없음(통과)'
        : (dataset.reasons[r.item.reason] || r.item.reason);
      return {
        id: r.item.id,
        title: r.index + '번 [' + r.item.what + '] — ' + r.item.concept,
        detail: '정답은 「' + rightAct + '」! ' + r.item.why
      };
    });

    return {
      raw,
      maxRaw,
      score,
      rank: rankForScore(score),
      metrics,
      results,
      misses
    };
  }

  return {
    buildSession,
    evaluateDecision,
    rankForScore,
    summarizeSession
  };
});
