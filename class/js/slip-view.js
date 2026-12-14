/* =========================================================================
   🕵️ 수상한 영수증 잡아라! — 중3 눈높이 직관 UI
   - 긴 설명 없이 바로 1/6장 시작! AI 장부 vs 진짜 영수증 2장 비교
   - 영수증 펼쳐 보기(무료) + 통과/수상해요 + 쉬운 이유 4개 + 보너스 금액 고치기
   ========================================================================= */
(function (root) {
  'use strict';

  function mount(container, ctx) {
    const core = root.LabCore;
    const rules = root.LabSlipRules;
    const dataset = root.LAB_SLIPS && root.LAB_SLIPS[ctx.taskId];
    if (!dataset) {
      container.replaceChildren(core.el('p', 'lab-notice lab-notice-err', '영수증 자료를 찾을 수 없어요.'));
      return;
    }

    const session = rules.buildSession(dataset, ctx.seed);
    const decisions = new Array(session.items.length);
    let idx = 0;

    function renderStep(reviewOnlyItem, onReviewDone) {
      const item = reviewOnlyItem || session.items[idx];
      const isReview = Boolean(reviewOnlyItem);
      const wrap = core.el('div');

      if (!isReview && idx === 0 && ctx.seedAdjusted) {
        wrap.append(core.el('p', 'lab-notice', '번호 형식이 맞지 않아 새 판(#' + ctx.seed + ')으로 열었어요!'));
      }
      if (!isReview && idx === 0) {
        const reminder = core.getLastReminder(dataset.id);
        if (reminder) {
          const rem = core.el('div', 'lab-reminder');
          rem.append(core.el('strong', '', '방금 전 내가 고른 이번 판 작전'), core.el('span', '', reminder));
          wrap.append(rem);
        }
      }

      // 상단 바
      const bar = core.el('div', 'task-bar');
      const titleBox = core.el('div', 'task-bar-title');
      titleBox.append(
        core.el('span', 'lab-tag ' + (isReview ? 'lab-tag-warn' : ''), isReview ? '복습 한 장' : (idx + 1) + ' / ' + session.items.length + '장'),
        core.el('h1', '', dataset.title)
      );
      const statBox = core.el('div', 'task-bar-stats');
      statBox.append(core.el('span', 'lab-tag', '판 #' + ctx.seed));
      bar.append(titleBox, statBox);
      wrap.append(bar);

      // 픽셀 탐정 말풍선
      const stage = core.el('div', 'scene-stage');
      const av = core.el('div', 'scene-avatar');
      const avImg = document.createElement('img');
      avImg.src = '../tour/img/games/finance/detective.png';
      avImg.alt = '';
      avImg.width = 48;
      avImg.height = 48;
      av.append(avImg);
      const sp = core.el('div', 'scene-speech');
      sp.append(
        core.el('small', '', '축제 매점 탐정'),
        core.el('p', '', isReview
          ? '아까 헷갈렸던 영수증이에요! 차근차근 다시 비교해 볼까요?'
          : 'AI가 적은 장부와 진짜 영수증을 비교해서 수상한 기록을 잡아내요!')
      );
      stage.append(av, sp);
      wrap.append(stage);

      // 좌: AI 장부 / 우: 진짜 영수증
      const compare = core.el('div', 'slip-compare');

      const aiBox = core.el('section', 'doc-box');
      const aiTop = core.el('div', 'doc-box-top');
      const botImg = document.createElement('img');
      botImg.src = '../tour/img/games/ai/ai-bot.png';
      botImg.alt = '';
      botImg.width = 28;
      botImg.height = 28;
      aiTop.append(botImg, core.el('h2', '', 'AI 비서가 적은 장부'));
      aiBox.append(aiTop);

      const rows = core.el('div', 'doc-rows');
      [
        ['기록 번호', item.slipNo, false],
        ['무엇을 샀나', item.what, false],
        ['적어 둔 분류', item.category, false],
        ['적어 둔 금액', core.won(item.amount), true]
      ].forEach(([label, val, big]) => {
        const r = core.el('div', 'doc-row' + (big ? ' is-big' : ''));
        r.append(core.el('span', '', label), core.el('strong', '', val));
        rows.append(r);
      });
      aiBox.append(rows);

      const recBox = core.el('section', 'doc-box is-receipt');
      const recTop = core.el('div', 'doc-box-top');
      const billImg = document.createElement('img');
      billImg.src = '../tour/img/games/finance/bill-10000.png';
      billImg.alt = '';
      billImg.width = 28;
      billImg.height = 28;
      recTop.append(billImg, core.el('h2', '', '진짜 영수증'));
      recBox.append(recTop);

      let receiptOpened = false;
      const recSlot = core.el('div');
      const openRecBtn = core.el('button', 'receipt-reveal-btn', '🔍 톡 눌러서 진짜 영수증 펼쳐 보기');
      openRecBtn.addEventListener('click', () => {
        receiptOpened = true;
        const body = core.el('div', 'receipt-body');
        body.append(core.el('strong', '', item.receiptTitle));
        item.receiptLines.forEach(line => body.append(core.el('p', '', line)));
        body.append(core.el('span', 'receipt-stamp', '영수증 확인 완료 ✓'));
        recSlot.replaceChildren(body);
        core.announce('진짜 영수증을 펼쳤습니다.');
      });
      recSlot.append(openRecBtn);
      recBox.append(recSlot);

      compare.append(aiBox, recBox);
      wrap.append(compare);

      // 판정 카드
      const judgeCard = core.el('section', 'lab-card');
      let chosenVerdict = null;
      let chosenReason = null;
      let locked = false;
      let fixPhase = false;
      let fixVal = item.requiresFix ? Number(item.fixInit) : null;

      const verdictRow = core.el('div', 'slip-verdict-row');
      const passBtn = core.el('button', 'slip-choice is-pass', '👍 이상 없음');
      const rejectBtn = core.el('button', 'slip-choice is-reject', '🚨 수상해요!');
      passBtn.setAttribute('aria-pressed', 'false');
      rejectBtn.setAttribute('aria-pressed', 'false');
      verdictRow.append(passBtn, rejectBtn);
      judgeCard.append(verdictRow);

      const reasonField = core.el('fieldset', 'reason-grid');
      reasonField.hidden = true;
      reasonField.append(core.el('legend', '', '왜 수상한가요? 이유를 골라 주세요'));
      const rGroup = 'slip-reason-' + idx + '-' + Date.now();
      Object.entries(dataset.reasons).forEach(([key, labelText]) => {
        const lbl = core.el('label', 'reason-opt');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = rGroup;
        radio.value = key;
        radio.addEventListener('change', () => {
          chosenReason = key;
          updateSubmitState();
        });
        lbl.append(radio, core.el('span', '', labelText));
        reasonField.append(lbl);
      });
      judgeCard.append(reasonField);

      const fixBox = core.el('div', 'fix-box');
      fixBox.hidden = true;
      judgeCard.append(fixBox);

      const submitBtn = core.el('button', 'lab-btn lab-btn-primary lab-btn-full', '도장 쾅! 판정 확정');
      submitBtn.disabled = true;
      const feedbackHost = core.el('div');
      const nextBtn = core.el(
        'button',
        'lab-btn lab-btn-ok lab-btn-full',
        isReview ? '결과로 돌아가기' : (idx + 1 === session.items.length ? '🏆 탐정 결과 보기 →' : '다음 영수증 보기 →')
      );
      nextBtn.hidden = true;
      nextBtn.style.marginTop = '12px';

      function updateSubmitState() {
        if (locked) {
          submitBtn.disabled = true;
          return;
        }
        submitBtn.disabled = !(chosenVerdict === 'pass' || (chosenVerdict === 'reject' && chosenReason));
      }

      passBtn.addEventListener('click', () => {
        if (locked) return;
        chosenVerdict = 'pass';
        chosenReason = null;
        passBtn.setAttribute('aria-pressed', 'true');
        rejectBtn.setAttribute('aria-pressed', 'false');
        reasonField.hidden = true;
        reasonField.querySelectorAll('input').forEach(r => { r.checked = false; });
        updateSubmitState();
      });

      rejectBtn.addEventListener('click', () => {
        if (locked) return;
        chosenVerdict = 'reject';
        passBtn.setAttribute('aria-pressed', 'false');
        rejectBtn.setAttribute('aria-pressed', 'true');
        reasonField.hidden = false;
        updateSubmitState();
      });

      function finalizeItem(finalDecision) {
        locked = true;
        passBtn.disabled = true;
        rejectBtn.disabled = true;
        reasonField.querySelectorAll('input').forEach(r => { r.disabled = true; });
        submitBtn.hidden = true;
        fixBox.querySelectorAll('button').forEach(b => { b.disabled = true; });

        if (!isReview) decisions[idx] = finalDecision;
        const ev = rules.evaluateDecision(item, finalDecision, dataset.score);
        const cls = ev.ok ? 'is-good' : (ev.points > 0 ? 'is-warn' : 'is-bad');
        const fb = core.el('div', 'slip-feedback ' + cls);
        fb.append(
          core.el('strong', '', ev.ok ? '🎉 ' + ev.summary : '💡 ' + ev.summary),
          core.el('p', '', item.why)
        );
        feedbackHost.replaceChildren(fb);
        nextBtn.hidden = false;
        nextBtn.focus({ preventScroll: true });
        core.announce(ev.summary);
      }

      submitBtn.addEventListener('click', () => {
        if (locked || fixPhase) return;
        const baseDecision = {
          verdict: chosenVerdict,
          reason: chosenReason,
          fixValue: null,
          viewedEvidence: receiptOpened
        };

        // 보너스 2단계: 금액 오류를 정확히 잡았을 때만 숫자 고치기
        if (
          item.verdict === 'reject' &&
          item.requiresFix &&
          chosenVerdict === 'reject' &&
          chosenReason === item.reason &&
          receiptOpened
        ) {
          fixPhase = true;
          passBtn.disabled = true;
          rejectBtn.disabled = true;
          reasonField.querySelectorAll('input').forEach(r => { r.disabled = true; });
          submitBtn.hidden = true;

          fixBox.hidden = false;
          fixBox.replaceChildren();
          fixBox.append(core.el('p', '', item.fixPrompt));

          const ctrl = core.el('div', 'stepper-ctrl');
          const step = Number(item.fixStep || 1000);
          const minV = Number(item.fixMin != null ? item.fixMin : 0);
          const maxV = Number(item.fixMax != null ? item.fixMax : 500000);

          const minus = core.el('button', '', '−');
          minus.setAttribute('aria-label', core.won(step) + ' 줄이기');
          const out = core.el('output', '', core.won(fixVal));
          out.style.minWidth = '104px';
          const plus = core.el('button', '', '+');
          plus.setAttribute('aria-label', core.won(step) + ' 늘리기');

          function syncFix() {
            out.textContent = core.won(fixVal);
            minus.disabled = fixVal <= minV;
            plus.disabled = fixVal >= maxV;
          }
          minus.addEventListener('click', () => { fixVal = Math.max(minV, fixVal - step); syncFix(); });
          plus.addEventListener('click', () => { fixVal = Math.min(maxV, fixVal + step); syncFix(); });
          syncFix();

          ctrl.append(minus, out, plus);
          const confirmFix = core.el('button', 'lab-btn lab-btn-primary lab-btn-full', '이 금액으로 정정 도장 쾅!');
          confirmFix.style.marginTop = '12px';
          confirmFix.addEventListener('click', () => {
            finalizeItem(Object.assign({}, baseDecision, { fixValue: fixVal }));
          });
          fixBox.append(ctrl, confirmFix);
          confirmFix.focus({ preventScroll: true });
          core.announce('이유가 맞아요! 올바른 금액으로 고쳐 주세요.');
          return;
        }

        finalizeItem(baseDecision);
      });

      nextBtn.addEventListener('click', () => {
        if (isReview) {
          onReviewDone && onReviewDone();
          return;
        }
        idx += 1;
        if (idx < session.items.length) renderStep();
        else renderResult();
      });

      judgeCard.append(submitBtn, feedbackHost, nextBtn);
      wrap.append(judgeCard);
      container.replaceChildren(wrap);
    }

    function renderResult() {
      const summary = rules.summarizeSession(dataset, session.items, decisions);
      const saved = core.recordRun(dataset.id, {
        seed: ctx.seed,
        ver: dataset.ver,
        score: summary.score,
        metrics: summary.metrics,
        misses: summary.misses
      });
      renderResultView(summary, saved, false);
      core.announce('수상한 영수증 잡아라 완료! 점수는 ' + summary.score + '점입니다.');
    }

    function renderResultView(summary, saved, fromReview) {
      const wrap = core.el('div');
      const card = core.el('section', 'lab-card');
      card.append(
        core.el('span', 'result-rank', summary.rank),
        core.el('h1', '', (fromReview ? '복습 완료! ' : '') + '탐정 점수: ' + summary.score + '점')
      );

      const kpis = core.el('div', 'cafe-kpi-grid');
      [
        ['정상 통과', summary.metrics.passOk + ' / ' + summary.metrics.normalCount + '장', 'is-pos'],
        ['수상한 건 검거', summary.metrics.rejectOk + ' / ' + summary.metrics.errorCount + '장', 'is-pos'],
        ['놓친 오류', summary.metrics.miss + '장', summary.metrics.miss ? 'is-neg' : ''],
        ['억울한 의심', summary.metrics.falseAlarm + '장', summary.metrics.falseAlarm ? 'is-neg' : '']
      ].forEach(([label, val, cls]) => {
        const box = core.el('div', 'cafe-kpi ' + cls);
        box.append(core.el('small', '', label), core.el('strong', '', val));
        kpis.append(box);
      });
      card.append(kpis);

      const wrongRows = summary.results.filter(r => !r.eval.ok);
      if (wrongRows.length) {
        const det = document.createElement('details');
        det.open = true;
        det.append(core.el('summary', '', '아까웠던 영수증 다시 보기 (' + wrongRows.length + '장)'));
        const list = core.el('div', 'review-list');
        wrongRows.forEach(r => {
          const box = core.el('div', 'review-item');
          box.append(
            core.el('strong', '', r.index + '번 · ' + r.item.what),
            core.el('p', '', r.item.why)
          );
          const retryOne = core.el('button', 'lab-btn lab-btn-soft', '이 장만 다시 해 보기');
          retryOne.addEventListener('click', () => {
            renderStep(r.item, () => renderResultView(summary, saved, true));
          });
          box.append(retryOne);
          list.append(box);
        });
        det.append(list);
        card.append(det);
      }
      wrap.append(card);

      const copySummary = [
        '[군산여상 미리 해 보기 · 수상한 영수증 잡아라!]',
        summary.rank + ' · ' + summary.score + '점 (판 #' + ctx.seed + ')',
        '정상 통과 ' + summary.metrics.passOk + '/' + summary.metrics.normalCount +
          ' · 수상한 건 검거 ' + summary.metrics.rejectOk + '/' + summary.metrics.errorCount
      ].join('\n');

      wrap.append(core.renderReflectionPanel({
        taskId: dataset.id,
        taskTitle: dataset.title,
        seed: ctx.seed,
        ver: dataset.ver,
        entry: saved.entry,
        history: saved.history,
        summaryText: copySummary,
        nextOptions: dataset.nextOptions,
        deptHook: dataset.deptHook,
        onRetrySame: () => ctx.navigate(dataset.id, ctx.seed),
        onNewSeed: () => ctx.navigate(dataset.id, core.randomSeed())
      }));

      container.replaceChildren(wrap);
    }

    renderStep();
  }

  root.LabSlipView = { mount };
})(typeof globalThis !== 'undefined' ? globalThis : this);
