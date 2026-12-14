/* =========================================================================
   C03 전표 검수대 — 순수 규칙·채점 엔진 (DOM 없음 · 브라우저/Node 공용)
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

  function sumLines(lines) {
    return (lines || []).reduce((acc, row) => acc + Number(row[1] || 0), 0);
  }

  function buildSession(dataset, seed, coreOverride) {
    const core = getCore(coreOverride);
    const rng = core.createRng(dataset.id, dataset.ver, seed);
    const minErr = Array.isArray(dataset.errors) ? dataset.errors[0] : 3;
    const maxErr = Array.isArray(dataset.errors) ? dataset.errors[1] : 5;
    const maxSame = Number(dataset.maxSameReason || 2);
    const total = Number(dataset.count || 10);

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
      { passOk: 10, rejectOk: 20, wrongFix: 12, wrongReason: 5, falseAlarm: -8, miss: -15, unverified: 0 },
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
          severity: 2,
          summary: '정상 거래를 반려했습니다 (업무 지연 손실).'
        };
      }
      if (item.needsEvidence && !viewed) {
        return {
          outcome: 'unverified',
          points: sc.unverified,
          maxPoints,
          ok: false,
          severity: 1,
          summary: '증빙을 열지 않고 승인했습니다 (찍기 차단: 0점).'
        };
      }
      return {
        outcome: 'pass_ok',
        points: sc.passOk,
        maxPoints,
        ok: true,
        severity: 0,
        summary: '증빙을 확인하고 정상 전표를 정확히 승인했습니다.'
      };
    }

    // 오류 전표(reject가 정답)
    if (verdict === 'pass') {
      return {
        outcome: 'miss',
        points: sc.miss,
        maxPoints,
        ok: false,
        severity: 4,
        summary: '오류 전표를 그대로 승인했습니다 (장부 오류 확정).'
      };
    }

    if (item.needsEvidence && !viewed) {
      return {
        outcome: 'unverified',
        points: sc.unverified,
        maxPoints,
        ok: false,
        severity: 2,
        summary: '필수 증빙을 열람하지 않고 반려했습니다 (찍기 차단: 0점).'
      };
    }

    if (reason !== item.reason) {
      return {
        outcome: 'wrong_reason',
        points: sc.wrongReason,
        maxPoints,
        ok: false,
        severity: 3,
        summary: '오류는 잡았지만 반려 사유가 다릅니다.'
      };
    }

    if (item.requiresFix && fixValue !== Number(item.fixAnswer)) {
      return {
        outcome: 'wrong_fix',
        points: sc.wrongFix,
        maxPoints,
        ok: false,
        severity: 1,
        summary: '반려 사유는 정확하지만 정정 금액이 다릅니다.'
      };
    }

    return {
      outcome: 'reject_ok',
      points: sc.rejectOk,
      maxPoints,
      ok: true,
      severity: 0,
      summary: item.requiresFix
        ? '오류 반려, 사유 선택, 금액 정정까지 모두 정확합니다.'
        : '오류 전표와 구체적인 반려 사유를 정확히 짚어냈습니다.'
    };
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
      const myAct = r.decision.verdict === 'pass'
        ? '승인'
        : '반려(' + (dataset.reasons[r.decision.reason] || '사유 미선택') + ')';
      const rightAct = r.item.verdict === 'pass'
        ? '정상 승인'
        : '반려(' + (dataset.reasons[r.item.reason] || r.item.reason) + ')';
      return {
        id: r.item.id,
        title: r.index + '번 전표 [' + r.item.memo + ']',
        concept: r.item.concept,
        detail: '내 판정: ' + myAct + ' → 정답: ' + rightAct + '. ' + r.item.why
      };
    });

    return {
      raw,
      maxRaw,
      score,
      metrics,
      results,
      misses
    };
  }

  return {
    sumLines,
    buildSession,
    evaluateDecision,
    summarizeSession
  };
});
