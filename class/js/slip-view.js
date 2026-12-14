/* =========================================================================
   C03 전표 검수대 — 화면 렌더러
   - 360px 1열 / PC 2열, 증빙 무료 열람(미열람 찍기 0점), 선택 정정(무스포일러 2단계),
     종료 후 오답 무점수 복습 + LabCore 최근 5회 성찰 패널 연동
   ========================================================================= */
(function (root) {
  'use strict';

  function mount(container, ctx) {
    const core = root.LabCore;
    const rules = root.LabSlipRules;
    const dataset = root.LAB_SLIPS && root.LAB_SLIPS[ctx.taskId];
    if (!dataset) {
      container.replaceChildren(core.el('p', 'lab-notice lab-notice-err', '전표 자료를 찾을 수 없습니다.'));
      return;
    }

    const session = rules.buildSession(dataset, ctx.seed);
    const decisions = new Array(session.items.length);
    const startedAt = Date.now();
    let idx = 0;

    function renderIntro() {
      const wrap = core.el('div');
      if (ctx.seedAdjusted) {
        wrap.append(core.el('p', 'lab-notice', '입력된 과제 번호 형식이 맞지 않아 새 과제 번호(' + ctx.seed + ')로 시작합니다.'));
      }
      const reminder = core.getLastReminder(dataset.id);
      if (reminder) {
        const rem = core.el('div', 'lab-reminder');
        rem.append(core.el('strong', '', '지난번에 정한 이번 판 목표'), core.el('span', '', reminder));
        wrap.append(rem);
      }

      const card = core.el('section', 'lab-card');
      card.append(
        core.el('span', 'lab-tag', dataset.dept),
        core.el('h1', '', dataset.title),
        core.el('p', '', dataset.subtitle)
      );

      const ul = core.el('ul');
      [
        '총 ' + session.items.length + '건의 전표에 정상 거래와 오류 전표(3~5건)가 섞여 있습니다.',
        '오류 전표는 [반려]를 누른 뒤 정확한 사유 5가지 중 하나를 골라야 합니다.',
        '증빙 열람은 무료입니다. 증빙 확인이 필요한 전표를 열지 않고 판정하면 찍기로 간주해 0점 처리됩니다.',
        '시간 제한은 없습니다. 천천히 차변·대변 합계와 영수증을 대조하세요.'
      ].forEach(line => ul.append(core.el('li', '', line)));
      card.append(ul);

      const meta = core.el('p', 'ev-muted', '과제 번호: ' + ctx.seed + ' · 자료 ' + dataset.ver + '판 · 수업용 가상 사례');
      const startBtn = core.el('button', 'lab-btn lab-btn-primary', '전표 검수 시작하기 →');
      startBtn.addEventListener('click', () => {
        idx = 0;
        renderStep();
      });
      card.append(meta, startBtn);
      wrap.append(card);
      container.replaceChildren(wrap);
      startBtn.focus({ preventScroll: true });
    }

    function renderLedgerCard(item) {
      const card = core.el('section', 'lab-card');
      const head = core.el('div', 'slip-doc-title');
      head.append(
        core.el('h2', '', '회계 전표 #' + item.slipNo),
        core.el('span', 'lab-tag', item.date)
      );
      card.append(head);

      const memo = core.el('p', 'slip-memo');
      memo.append(core.el('b', '', '적요: '), document.createTextNode(item.memo));
      card.append(memo);

      const table = core.el('table', 'slip-table');
      const thead = document.createElement('thead');
      const htr = document.createElement('tr');
      ['구분', '계정과목', '금액'].forEach((t, i) => {
        const th = core.el('th', i === 2 ? 'num' : '', t);
        htr.append(th);
      });
      thead.append(htr);
      table.append(thead);

      const tbody = document.createElement('tbody');
      item.debit.forEach(([acct, amt]) => {
        const tr = document.createElement('tr');
        tr.append(core.el('td', '', '차변'), core.el('td', '', acct), core.el('td', 'num', core.won(amt)));
        tbody.append(tr);
      });
      item.credit.forEach(([acct, amt]) => {
        const tr = document.createElement('tr');
        tr.append(core.el('td', '', '대변'), core.el('td', '', acct), core.el('td', 'num', core.won(amt)));
        tbody.append(tr);
      });

      const dSum = rules.sumLines(item.debit);
      const cSum = rules.sumLines(item.credit);
      const sumTr = core.el('tr', 'sum-row');
      sumTr.append(
        core.el('td', '', '합계'),
        core.el('td', '', '차변 ' + core.won(dSum) + ' / 대변 ' + core.won(cSum)),
        core.el('td', 'num', dSum === cSum ? '일치' : '불일치')
      );
      tbody.append(sumTr);
      table.append(tbody);
      card.append(table);
      return card;
    }

    function renderStep(reviewOnlyItem, onReviewDone) {
      const item = reviewOnlyItem || session.items[idx];
      const isReview = Boolean(reviewOnlyItem);
      const wrap = core.el('div');

      const bar = core.el('div', 'task-bar');
      const titleBox = core.el('div', 'task-bar-title');
      titleBox.append(
        core.el('span', 'lab-tag', isReview ? '오답 무점수 복습' : (idx + 1) + ' / ' + session.items.length + '건'),
        core.el('h1', '', dataset.title)
      );
      const statBox = core.el('div', 'task-bar-stats');
      statBox.append(core.el('span', 'lab-tag', '과제 #' + ctx.seed));
      bar.append(titleBox, statBox);
      wrap.append(bar);

      const grid = core.el('div', 'slip-grid');
      const leftCol = core.el('div');
      leftCol.append(renderLedgerCard(item));

      // 증빙 카드
      const evCard = core.el('section', 'lab-card');
      evCard.style.marginTop = '14px';
      evCard.append(core.el('h2', '', '첨부 증빙 확인 (무료)'));
      const evTabs = core.el('div', 'ev-tabs');
      evTabs.setAttribute('role', 'tablist');
      const evBox = core.el('div', 'ev-box');
      evBox.append(core.el('p', 'ev-muted', '위 증빙 버튼을 눌러 내용을 확인하세요.'));

      const seenTabs = new Set();
      item.evidence.forEach((ev, eIdx) => {
        const tab = core.el('button', 'ev-tab', ev.name);
        tab.setAttribute('role', 'tab');
        tab.setAttribute('aria-selected', 'false');
        tab.addEventListener('click', () => {
          seenTabs.add(eIdx);
          evTabs.querySelectorAll('.ev-tab').forEach((b, bi) => {
            b.setAttribute('aria-selected', String(bi === eIdx));
          });
          tab.classList.add('is-seen');
          evBox.replaceChildren(
            core.el('p', '', '[' + ev.name + ']'),
            core.el('p', '', ev.text)
          );
          core.announce(ev.name + ' 증빙을 열었습니다.');
        });
        evTabs.append(tab);
      });
      evCard.append(evTabs, evBox);
      leftCol.append(evCard);

      // 우측 판정 카드
      const judgeCard = core.el('section', 'lab-card');
      judgeCard.append(core.el('h2', '', '검수 판정'));

      let chosenVerdict = null;
      let chosenReason = null;
      let locked = false;
      let fixPhase = false;
      let fixVal = item.requiresFix ? Number(item.fixInit) : null;

      const verdictRow = core.el('div', 'slip-verdict-row');
      const passBtn = core.el('button', 'slip-choice is-pass', '✓ 정상 승인');
      const rejectBtn = core.el('button', 'slip-choice is-reject', '✕ 오류 반려');
      passBtn.setAttribute('aria-pressed', 'false');
      rejectBtn.setAttribute('aria-pressed', 'false');
      verdictRow.append(passBtn, rejectBtn);
      judgeCard.append(verdictRow);

      const reasonField = core.el('fieldset', 'reason-list');
      reasonField.hidden = true;
      reasonField.append(core.el('legend', '', '반려 사유를 하나 고르세요'));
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

      // 2단계 무스포일러 정정 상자 (사유 정답 + requiresFix인 경우에만 노출)
      const fixBox = core.el('div', 'fix-box');
      fixBox.hidden = true;
      judgeCard.append(fixBox);

      const submitBtn = core.el('button', 'lab-btn lab-btn-primary', '판정 확정');
      submitBtn.disabled = true;
      const feedbackHost = core.el('div');
      const nextBtn = core.el('button', 'lab-btn lab-btn-ok', isReview ? '복습 마치기' : (idx + 1 === session.items.length ? '최종 성찰 보기 →' : '다음 전표 보기 →'));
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

        if (!isReview) {
          decisions[idx] = finalDecision;
        }
        const ev = rules.evaluateDecision(item, finalDecision, dataset.score);
        const cls = ev.ok ? 'is-good' : (ev.points > 0 ? 'is-warn' : 'is-bad');
        const fb = core.el('div', 'slip-feedback ' + cls);
        const ptsText = (ev.points >= 0 ? '+' : '−') + Math.abs(ev.points) + '점';
        fb.append(
          core.el('strong', '', (ev.ok ? '정확합니다! ' : '다시 확인해 보세요. ') + (isReview ? '(복습 모드)' : '(' + ptsText + ')')),
          core.el('p', '', ev.summary),
          core.el('p', '', '해설 [' + item.concept + ']: ' + item.why)
        );
        feedbackHost.replaceChildren(fb);
        nextBtn.hidden = false;
        nextBtn.focus({ preventScroll: true });
        core.announce(ev.summary);
      }

      submitBtn.addEventListener('click', () => {
        if (locked || fixPhase) return;
        const viewedAllNeeded = seenTabs.size > 0;
        const baseDecision = {
          verdict: chosenVerdict,
          reason: chosenReason,
          fixValue: null,
          viewedEvidence: viewedAllNeeded
        };

        // 오류 반려 + 정확한 사유 + 금액 정정 항목이면 스포일러 없이 2단계 정정창 열기
        if (
          item.verdict === 'reject' &&
          item.requiresFix &&
          chosenVerdict === 'reject' &&
          chosenReason === item.reason &&
          (!item.needsEvidence || viewedAllNeeded)
        ) {
          fixPhase = true;
          passBtn.disabled = true;
          rejectBtn.disabled = true;
          reasonField.querySelectorAll('input').forEach(r => { r.disabled = true; });
          submitBtn.hidden = true;

          fixBox.hidden = false;
          fixBox.replaceChildren();
          fixBox.append(core.el('p', '', '반려 사유가 정확합니다! ' + item.fixPrompt));

          const ctrl = core.el('div', 'stepper-ctrl');
          const minus = core.el('button', '', '−');
          minus.setAttribute('aria-label', core.won(item.fixStep) + ' 줄이기');
          const out = core.el('output', '', core.won(fixVal));
          const plus = core.el('button', '', '+');
          plus.setAttribute('aria-label', core.won(item.fixStep) + ' 늘리기');

          const step = Number(item.fixStep || 1000);
          const minV = Number(item.fixMin != null ? item.fixMin : 0);
          const maxV = Number(item.fixMax != null ? item.fixMax : 1000000);

          function syncFix() {
            out.textContent = core.won(fixVal);
            minus.disabled = fixVal <= minV;
            plus.disabled = fixVal >= maxV;
          }
          minus.addEventListener('click', () => { fixVal = Math.max(minV, fixVal - step); syncFix(); });
          plus.addEventListener('click', () => { fixVal = Math.min(maxV, fixVal + step); syncFix(); });
          syncFix();

          ctrl.append(minus, out, plus);
          const confirmFix = core.el('button', 'lab-btn lab-btn-primary', '정정 금액 확정');
          confirmFix.style.marginTop = '10px';
          confirmFix.addEventListener('click', () => {
            finalizeItem(Object.assign({}, baseDecision, { fixValue: fixVal }));
          });
          fixBox.append(ctrl, document.createElement('br'), confirmFix);
          confirmFix.focus({ preventScroll: true });
          core.announce('반려 사유가 맞습니다. 올바른 금액으로 정정해 주세요.');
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
      grid.append(leftCol, judgeCard);
      wrap.append(grid);
      container.replaceChildren(wrap);
    }

    function renderResult() {
      const elapsedSec = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
      const summary = rules.summarizeSession(dataset, session.items, decisions);
      const saved = core.recordRun(dataset.id, {
        seed: ctx.seed,
        ver: dataset.ver,
        score: summary.score,
        metrics: summary.metrics,
        misses: summary.misses
      });
      renderResultView(summary, saved, elapsedSec, false);
      core.announce('전표 검수가 완료되었습니다. 점수는 ' + summary.score + '점입니다.');
    }

    function renderResultView(summary, saved, elapsedSec, fromReview) {
      const wrap = core.el('div');
      const card = core.el('section', 'lab-card');
      const statusLabel = fromReview
        ? '복습 완료 · 최초 기록 ' + summary.score + '점 유지 (소요 ' + Math.floor(elapsedSec / 60) + '분 ' + (elapsedSec % 60) + '초)'
        : '검수 완료 · 소요 ' + Math.floor(elapsedSec / 60) + '분 ' + (elapsedSec % 60) + '초';
      card.append(
        core.el('span', 'lab-tag lab-tag-ok', statusLabel),
        core.el('h1', '', dataset.title + ' 결과: ' + summary.score + '점')
      );

      const kpis = core.el('div', 'cafe-kpi-grid');
      [
        ['정확한 승인', summary.metrics.passOk + ' / ' + summary.metrics.normalCount + '건', 'is-pos'],
        ['정확한 반려', summary.metrics.rejectOk + ' / ' + summary.metrics.errorCount + '건', 'is-pos'],
        ['오류 승인(누락)', summary.metrics.miss + '건', summary.metrics.miss ? 'is-neg' : ''],
        ['정상 반려(오탐)', summary.metrics.falseAlarm + '건', summary.metrics.falseAlarm ? 'is-neg' : ''],
        ['사유·정정 오답', (summary.metrics.wrongReason + summary.metrics.wrongFix) + '건', ''],
        ['증빙 미열람', summary.metrics.unverified + '건', summary.metrics.unverified ? 'is-neg' : '']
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
        det.append(core.el('summary', '', '틀린 전표 복기 (' + wrongRows.length + '건)'));
        const list = core.el('div', 'review-list');
        wrongRows.forEach(r => {
          const box = core.el('div', 'review-item');
          box.append(
            core.el('strong', '', r.index + '번 전표 · ' + r.item.memo + ' (' + r.item.concept + ')'),
            core.el('p', '', r.eval.summary + ' ' + r.item.why)
          );
          const retryOne = core.el('button', 'lab-btn lab-btn-soft', '이 전표만 다시 풀어보기 (무점수)');
          retryOne.addEventListener('click', () => {
            renderStep(r.item, () => renderResultView(summary, saved, elapsedSec, true));
          });
          box.append(retryOne);
          list.append(box);
        });
        det.append(list);
        card.append(det);
      }

      wrap.append(card);

      const copySummary = [
        '[군산여상 수업 실습실 결과 요약]',
        '과제: ' + dataset.title + ' (자료 ' + dataset.ver + '판 / 과제번호 ' + ctx.seed + ')',
        '점수: ' + summary.score + '점 (' + (saved.entry.retry ? '같은 조건 재도전' : '새 조건 첫 시도') + ')',
        '정상 승인 ' + summary.metrics.passOk + '/' + summary.metrics.normalCount +
          ' · 오류 반려 ' + summary.metrics.rejectOk + '/' + summary.metrics.errorCount +
          ' · 누락 ' + summary.metrics.miss + ' · 오탐 ' + summary.metrics.falseAlarm +
          ' · 증빙미열람 ' + summary.metrics.unverified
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
        onRetrySame: () => ctx.navigate(dataset.id, ctx.seed),
        onNewSeed: () => ctx.navigate(dataset.id, core.randomSeed())
      }));

      container.replaceChildren(wrap);
    }

    renderIntro();
  }

  root.LabSlipView = { mount };
})(typeof globalThis !== 'undefined' ? globalThis : this);
