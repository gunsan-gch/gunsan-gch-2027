/* =========================================================================
   C02 카페 원가·재고 경영 — 화면 렌더러 (1일 입문 & 5일 심화 공용)
   - 하루 4단계 스텝퍼: ① 예보·재고 → ② 재료 발주 → ③ 판매 우선순위·한계재료 예측 → ④ 일일 손익 정산
   - 기존 투어 픽셀 그림(../tour/img/games/cafe/) 재사용, 음수 영업이익 그대로 표시
   ========================================================================= */
(function (root) {
  'use strict';

  function mount(container, ctx) {
    const core = root.LabCore;
    const rules = root.LabCafeRules;
    const config = root.LAB_CAFE && root.LAB_CAFE[ctx.taskId];
    if (!config) {
      container.replaceChildren(core.el('p', 'lab-notice lab-notice-err', '카페 경영 자료를 찾을 수 없습니다.'));
      return;
    }

    const scenario = rules.buildScenario(config, ctx.seed);
    let stock = rules.createEmptyStock(config.ingredients);
    let dayIdx = 0;
    const dayLogs = [];

    function renderIntro() {
      const wrap = core.el('div');
      if (ctx.seedAdjusted) {
        wrap.append(core.el('p', 'lab-notice', '입력된 과제 번호 형식이 맞지 않아 새 과제 번호(' + ctx.seed + ')로 시작합니다.'));
      }
      const reminder = core.getLastReminder(config.id);
      if (reminder) {
        const rem = core.el('div', 'lab-reminder');
        rem.append(core.el('strong', '', '지난번에 정한 이번 판 목표'), core.el('span', '', reminder));
        wrap.append(rem);
      }

      const card = core.el('section', 'lab-card');
      card.append(
        core.el('span', 'lab-tag', config.dept),
        core.el('h1', '', config.title),
        core.el('p', '', config.subtitle)
      );

      // 메뉴별 원가·공헌이익 표
      const menuRow = core.el('div', 'cafe-menu-row');
      Object.values(config.menus).forEach(menu => {
        const unitC = rules.menuUnitCost(menu, config.ingredients);
        const margin = rules.menuMargin(menu, config.ingredients);
        const pill = core.el('div', 'cafe-menu-pill');
        const img = document.createElement('img');
        img.src = menu.icon;
        img.alt = '';
        img.width = 34;
        img.height = 34;
        const txt = core.el('div');
        const recText = Object.entries(menu.recipe).map(([k, q]) => {
          const ing = config.ingredients[k];
          return ing.name + ' ' + q + ing.unit;
        }).join(' · ');
        txt.append(
          core.el('strong', '', menu.name + ' ' + core.won(menu.price)),
          core.el('div', 'ev-muted', recText),
          core.el('div', '', '재료원가 ' + core.won(unitC) + ' · 공헌이익 ' + core.won(margin))
        );
        pill.append(img, txt);
        menuRow.append(pill);
      });
      card.append(menuRow);

      const ul = core.el('ul');
      [
        '운영 기간: 총 ' + config.days + '일 · 하루 설비 한도 ' + config.capacity + '잔 · 일일 고정비(임대료·인건비) ' + core.won(config.fixedCost),
        '일일 발주 예산 한도: ' + core.won(config.dailyBudgetCap) + ' (단가·고정비는 수업용 가정값입니다).',
        '우유는 유통기한이 2일이며, 유통기한이 지나거나 마지막 날 마감 후 남은 우유는 전량 폐기(폐기 처리비 포함)됩니다.',
        '원두와 컵은 마지막 날 남은 재고 원가의 ' + Math.round(config.endValue * 100) + '%만 기말 가치로 인정됩니다.'
      ].forEach(line => ul.append(core.el('li', '', line)));
      card.append(ul);

      card.append(core.el('p', 'ev-muted', '과제 번호: ' + ctx.seed + ' · 자료 ' + config.ver + '판'));
      const startBtn = core.el('button', 'lab-btn lab-btn-primary', config.days + '일 매장 운영 시작하기 →');
      startBtn.addEventListener('click', () => {
        dayIdx = 0;
        stock = rules.createEmptyStock(config.ingredients);
        dayLogs.length = 0;
        renderDayWork();
      });
      card.append(startBtn);
      wrap.append(card);
      container.replaceChildren(wrap);
      startBtn.focus({ preventScroll: true });
    }

    function renderDayWork() {
      const dayData = scenario.days[dayIdx];
      const isFinalDay = dayIdx === config.days - 1;
      const orderPacks = { bean: 0, milk: 0, cup: 0 };
      let firstMenu = 'latte';
      let guessLimiting = 'none';
      let stepPhase = 1; // 1: 발주+예보, 2: 우선순위+예측, 3: 정산

      const wrap = core.el('div');

      const bar = core.el('div', 'task-bar');
      const titleBox = core.el('div', 'task-bar-title');
      titleBox.append(
        core.el('span', 'lab-tag', dayData.day + ' / ' + config.days + '일차'),
        core.el('h1', '', config.title)
      );
      const cumProfit = dayLogs.reduce((s, l) => s + l.profit, 0);
      const statBox = core.el('div', 'task-bar-stats');
      statBox.append(
        core.el('span', 'lab-tag', '과제 #' + ctx.seed),
        core.el('span', 'lab-tag ' + (cumProfit < 0 ? 'lab-tag-err' : 'lab-tag-ok'), '누적 영업이익 ' + core.won(cumProfit))
      );
      bar.append(titleBox, statBox);
      wrap.append(bar);

      const stepsOl = core.el('ol', 'cafe-steps');
      const stepLabels = ['① 예보·재고', '② 재료 발주', '③ 판매·예측', '④ 일일 정산'];
      const stepNodes = stepLabels.map(t => {
        const li = core.el('li', '', t);
        stepsOl.append(li);
        return li;
      });
      wrap.append(stepsOl);

      function syncStepBar(activeIdx) {
        stepNodes.forEach((li, i) => {
          li.className = i < activeIdx ? 'is-done' : (i === activeIdx ? 'is-cur' : '');
        });
      }

      const grid = core.el('div', 'cafe-grid');
      const leftCard = core.el('section', 'lab-card');
      const rightHost = core.el('div');

      // 좌측: 오늘 예보 + 현재 재고
      leftCard.append(
        core.el('span', 'lab-tag', dayData.day + '일차 예보' + (isFinalDay ? ' · 마지막 날' : '')),
        core.el('h2', '', dayData.forecast.text)
      );

      const fcList = core.el('div', 'cafe-kpi-grid');
      Object.entries(config.menus).forEach(([mId, m]) => {
        const rng = dayData.forecast[mId];
        const box = core.el('div', 'cafe-kpi');
        box.append(
          core.el('small', '', m.name + ' 예상 수요'),
          core.el('strong', '', rng[0] + ' ~ ' + rng[1] + '잔')
        );
        fcList.append(box);
      });
      leftCard.append(fcList);

      leftCard.append(core.el('h3', '', '영업 전 보유 재고'));
      const invGrid = core.el('div', 'cafe-kpi-grid');
      Object.entries(config.ingredients).forEach(([ingId, ing]) => {
        const qty = rules.totalStockQty(stock[ingId]);
        const box = core.el('div', 'cafe-kpi');
        let extra = '';
        if (ing.life != null && Array.isArray(stock[ingId])) {
          const expiringToday = stock[ingId].filter(b => b.age + 1 >= ing.life).reduce((s, b) => s + b.qty, 0);
          if (expiringToday > 0) extra = ' (오늘 마감 폐기 예정 ' + expiringToday.toLocaleString('ko-KR') + ing.unit + ')';
        }
        box.append(
          core.el('small', '', ing.name + extra),
          core.el('strong', '', qty.toLocaleString('ko-KR') + ing.unit)
        );
        invGrid.append(box);
      });
      leftCard.append(invGrid);

      if (isFinalDay) {
        leftCard.append(core.el('p', 'lab-notice', '오늘은 마지막 날입니다. 마감 후 남은 우유는 전량 폐기되고, 원두·컵은 원가의 ' + Math.round(config.endValue * 100) + '%만 인정됩니다.'));
      }

      // 우측 1단계: 발주 화면
      function renderOrderCard() {
        syncStepBar(1);
        const card = core.el('section', 'lab-card');
        card.append(
          core.el('h2', '', '② 오늘 재료 발주'),
          core.el('p', 'ev-muted', '예상 수요와 레시피(원두 18g · 라떼 우유 200ml · 컵 1개)를 계산해 필요한 팩 수만 발주하세요.')
        );

        const budgetBar = core.el('p', 'lab-notice lab-notice-ok', '');
        const rowsHost = core.el('div');

        function calcOrderTotal() {
          return Object.entries(config.ingredients).reduce((s, [id, ing]) => s + orderPacks[id] * ing.packCost, 0);
        }

        function syncBudget() {
          const spent = calcOrderTotal();
          const left = config.dailyBudgetCap - spent;
          budgetBar.textContent = '오늘 발주 금액: ' + core.won(spent) + ' / 한도 ' + core.won(config.dailyBudgetCap) + ' (남은 한도 ' + core.won(left) + ')';
          budgetBar.className = 'lab-notice ' + (left < 0 ? 'lab-notice-err' : 'lab-notice-ok');
          nextPhaseBtn.disabled = left < 0;
        }

        Object.entries(config.ingredients).forEach(([ingId, ing]) => {
          const row = core.el('div', 'order-row');
          const info = core.el('div', 'order-info');
          const img = document.createElement('img');
          img.src = ing.icon;
          img.alt = '';
          img.width = 32;
          img.height = 32;
          const labelBox = core.el('div');
          const afterSmall = core.el('small', '', '');
          labelBox.append(
            core.el('strong', '', ing.name + ' (1팩 ' + ing.pack.toLocaleString('ko-KR') + ing.unit + ' · ' + core.won(ing.packCost) + ')'),
            afterSmall
          );
          info.append(img, labelBox);

          const right = core.el('div', 'order-right');
          const ctrl = core.el('div', 'stepper-ctrl');
          const minus = core.el('button', '', '−');
          minus.setAttribute('aria-label', ing.name + ' 1팩 줄이기');
          const out = core.el('output', '', '0팩');
          const plus = core.el('button', '', '+');
          plus.setAttribute('aria-label', ing.name + ' 1팩 늘리기');
          const costSpan = core.el('span', 'order-cost', '0원');

          function syncRow() {
            const p = orderPacks[ingId];
            const totalAfter = rules.totalStockQty(stock[ingId]) + p * ing.pack;
            out.textContent = p + '팩';
            costSpan.textContent = core.won(p * ing.packCost);
            afterSmall.textContent = '발주 후 총 보유: ' + totalAfter.toLocaleString('ko-KR') + ing.unit +
              (ing.life != null ? ' · 유통기한 ' + ing.life + '일' : '');
            minus.disabled = p <= 0;
            plus.disabled = p >= ing.maxOrder || (calcOrderTotal() + ing.packCost > config.dailyBudgetCap);
            syncBudget();
          }

          minus.addEventListener('click', () => {
            if (orderPacks[ingId] > 0) {
              orderPacks[ingId] -= 1;
              syncAllRows();
            }
          });
          plus.addEventListener('click', () => {
            if (orderPacks[ingId] < ing.maxOrder && calcOrderTotal() + ing.packCost <= config.dailyBudgetCap) {
              orderPacks[ingId] += 1;
              syncAllRows();
            }
          });

          ctrl.append(minus, out, plus);
          right.append(ctrl, costSpan);
          row.append(info, right);
          row._sync = syncRow;
          rowsHost.append(row);
        });

        function syncAllRows() {
          rowsHost.querySelectorAll('.order-row').forEach(r => r._sync && r._sync());
        }

        const nextPhaseBtn = core.el('button', 'lab-btn lab-btn-primary', '발주 확인 → 판매 우선순위·예측으로');
        nextPhaseBtn.addEventListener('click', () => {
          stepPhase = 2;
          renderStrategyCard();
        });

        card.append(budgetBar, rowsHost, nextPhaseBtn);
        rightHost.replaceChildren(card);
        syncAllRows();
      }

      // 우측 2단계: 판매 우선순위 & 한계재료 예측
      function renderStrategyCard() {
        syncStepBar(2);
        const card = core.el('section', 'lab-card');
        card.append(core.el('h2', '', '③ 판매 우선순위 및 한계재료 예측'));

        const priField = core.el('fieldset', 'reason-list');
        priField.append(core.el('legend', '', '원두가 부족할 때 어느 메뉴를 먼저 판매할까요?'));
        [
          ['latte', '카페라떼 먼저 판매 (공헌이익 2,850원/잔)'],
          ['americano', '아메리카노 먼저 판매 (공헌이익 2,450원/잔)']
        ].forEach(([val, text]) => {
          const lbl = core.el('label', 'reason-opt');
          const r = document.createElement('input');
          r.type = 'radio';
          r.name = 'cafe-pri-' + dayData.day;
          r.value = val;
          r.checked = firstMenu === val;
          r.addEventListener('change', () => { firstMenu = val; });
          lbl.append(r, core.el('span', '', text));
          priField.append(lbl);
        });

        const limField = core.el('fieldset', 'reason-list');
        limField.append(core.el('legend', '', '오늘 가장 먼저 부족해질 재료(한계재료)를 예측해 보세요'));
        [
          ['none', '부족한 재료 없이 모두 판매할 수 있다'],
          ['bean', '원두가 가장 먼저 떨어진다'],
          ['milk', '우유가 가장 먼저 떨어진다'],
          ['cup', '컵·포장재가 가장 먼저 떨어진다'],
          ['capacity', '하루 설비 한도(75잔)에 걸린다']
        ].forEach(([val, text]) => {
          const lbl = core.el('label', 'reason-opt');
          const r = document.createElement('input');
          r.type = 'radio';
          r.name = 'cafe-lim-' + dayData.day;
          r.value = val;
          r.checked = guessLimiting === val;
          r.addEventListener('change', () => { guessLimiting = val; });
          lbl.append(r, core.el('span', '', text));
          limField.append(lbl);
        });

        const btnRow = core.el('div', 'reflect-actions');
        const backBtn = core.el('button', 'lab-btn lab-btn-soft', '← 발주 다시 수정');
        backBtn.addEventListener('click', () => {
          stepPhase = 1;
          renderOrderCard();
        });
        const runBtn = core.el('button', 'lab-btn lab-btn-ok', '영업 시작 및 정산 보기 →');
        runBtn.addEventListener('click', () => {
          stepPhase = 3;
          const pri = firstMenu === 'latte' ? ['latte', 'americano'] : ['americano', 'latte'];
          const res = rules.simulateDay(stock, orderPacks, pri, dayData.demand, config, isFinalDay);
          res.prediction = guessLimiting;
          res.predictionHit = guessLimiting === res.limiting;
          res.day = dayData.day;
          res.demand = dayData.demand;
          stock = res.stockAfter;
          dayLogs.push(res);
          renderSettlementCard(res);
        });
        btnRow.append(backBtn, runBtn);
        card.append(priField, limField, btnRow);
        rightHost.replaceChildren(card);
        runBtn.focus({ preventScroll: true });
      }

      // 우측 3단계: 일일 손익 정산
      function renderSettlementCard(res) {
        syncStepBar(3);
        const card = core.el('section', 'lab-card');
        card.append(core.el('h2', '', '④ ' + res.day + '일차 영업 정산'));

        const limLabelMap = {
          none: '품절 없음 (모든 주문 충족)',
          bean: '원두 부족',
          milk: '우유 부족',
          cup: '컵·포장재 부족',
          capacity: '설비 용량 한도 초과'
        };
        const predMsg = res.predictionHit
          ? '한계재료 예측 적중! (' + limLabelMap[res.limiting] + ')'
          : '실제 병목: ' + limLabelMap[res.limiting] + ' (예측: ' + limLabelMap[res.prediction] + ')';
        card.append(core.el('p', 'lab-notice ' + (res.predictionHit ? 'lab-notice-ok' : ''), predMsg));

        const kpis = core.el('div', 'cafe-kpi-grid');
        Object.entries(config.menus).forEach(([mId, m]) => {
          const box = core.el('div', 'cafe-kpi');
          box.append(
            core.el('small', '', m.name + ' (수요 ' + res.demand[mId] + '잔)'),
            core.el('strong', '', res.sold[mId] + '잔 판매' + (res.missed[mId] ? ' · 품절 ' + res.missed[mId] : ''))
          );
          kpis.append(box);
        });
        card.append(kpis);

        const pl = core.el('div', 'pl-list');
        const rows = [
          ['매출액', core.won(res.revenue), ''],
          ['(−) 사용한 원재료비', core.won(-res.cogs), ''],
          ['(−) 우유 유통기한 폐기 손실', core.won(-res.wasteLoss), res.wasteLoss > 0 ? 'is-neg' : ''],
          ['(−) 일일 고정비 (임대료·인건비)', core.won(-res.fixedCost), '']
        ];
        if (isFinalDay && res.endStockLoss > 0) {
          rows.push(['(−) 기말 과잉 재고 평가손실', core.won(-res.endStockLoss), 'is-neg']);
        }
        rows.push([
          '일일 영업이익',
          core.won(res.profit),
          'is-total ' + (res.profit >= 0 ? 'is-pos' : 'is-neg')
        ]);

        rows.forEach(([label, val, cls]) => {
          const r = core.el('div', 'pl-row ' + cls);
          r.append(core.el('span', '', label), core.el('strong', '', val));
          pl.append(r);
        });
        card.append(pl);

        if (res.missedSalesProfit > 0) {
          card.append(core.el('p', 'ev-muted', '※ 참고: 품절로 놓친 예상 공헌이익(기회손실)은 약 ' + core.won(res.missedSalesProfit) + '입니다.'));
        }

        const nextDayBtn = core.el(
          'button',
          'lab-btn lab-btn-primary',
          isFinalDay ? '최종 경영 성적표 및 성찰 보기 →' : (res.day + 1) + '일차 영업 시작하기 →'
        );
        nextDayBtn.style.marginTop = '14px';
        nextDayBtn.addEventListener('click', () => {
          if (isFinalDay) {
            renderFinalResult();
          } else {
            dayIdx += 1;
            renderDayWork();
          }
        });
        card.append(nextDayBtn);
        rightHost.replaceChildren(card);
        nextDayBtn.focus({ preventScroll: true });
        core.announce(res.day + '일차 정산 완료. 영업이익은 ' + core.won(res.profit) + '입니다.');
      }

      grid.append(leftCard, rightHost);
      wrap.append(grid);
      container.replaceChildren(wrap);
      if (stepPhase === 1) renderOrderCard();
    }

    function renderFinalResult() {
      const summary = rules.summarizeRun(config, scenario, dayLogs);
      const saved = core.recordRun(config.id, {
        seed: ctx.seed,
        ver: config.ver,
        score: summary.score,
        metrics: summary.metrics,
        misses: summary.misses
      });

      const wrap = core.el('div');
      const card = core.el('section', 'lab-card');
      card.append(
        core.el('span', 'lab-tag ' + (summary.totalProfit >= 0 ? 'lab-tag-ok' : 'lab-tag-err'), config.days + '일 영업 마감'),
        core.el('h1', '', config.title + ' 최종 영업이익: ' + core.won(summary.totalProfit)),
        core.el('p', 'ev-muted', '이론 상한 이익(' + core.won(summary.idealProfit) + ') 대비 달성률 ' + summary.score + '점 · 한계재료 예측 적중 ' + summary.predictionHits + '/' + config.days + '일')
      );

      const pl = core.el('div', 'pl-list');
      [
        ['누적 매출액', core.won(summary.totalRevenue), ''],
        ['(−) 누적 사용 원재료비', core.won(-summary.totalCogs), ''],
        ['(−) 누적 우유 폐기 손실', core.won(-summary.totalWaste), summary.totalWaste > 0 ? 'is-neg' : ''],
        ['(−) 누적 고정비', core.won(-summary.totalFixed), ''],
        ['(−) 기말 과잉 재고 평가손실', core.won(-summary.totalEndLoss), summary.totalEndLoss > 0 ? 'is-neg' : ''],
        ['최종 영업이익', core.won(summary.totalProfit), 'is-total ' + (summary.totalProfit >= 0 ? 'is-pos' : 'is-neg')]
      ].forEach(([l, v, c]) => {
        const r = core.el('div', 'pl-row ' + c);
        r.append(core.el('span', '', l), core.el('strong', '', v));
        pl.append(r);
      });
      card.append(pl);

      if (dayLogs.length > 1) {
        const tbl = core.el('table', 'slip-table');
        tbl.style.marginTop = '14px';
        const thead = document.createElement('thead');
        const htr = document.createElement('tr');
        ['일차', '판매(아/라)', '폐기손실', '영업이익'].forEach((h, i) => {
          htr.append(core.el('th', i >= 2 ? 'num' : '', h));
        });
        thead.append(htr);
        tbl.append(thead);
        const tbody = document.createElement('tbody');
        dayLogs.forEach(l => {
          const tr = document.createElement('tr');
          tr.append(
            core.el('td', '', l.day + '일차'),
            core.el('td', '', l.sold.americano + ' / ' + l.sold.latte + '잔'),
            core.el('td', 'num', core.won(l.wasteLoss)),
            core.el('td', 'num', core.won(l.profit))
          );
          tbody.append(tr);
        });
        tbl.append(tbody);
        card.append(tbl);
      }

      wrap.append(card);

      const copySummary = [
        '[군산여상 수업 실습실 결과 요약]',
        '과제: ' + config.title + ' (자료 ' + config.ver + '판 / 과제번호 ' + ctx.seed + ')',
        '달성률: ' + summary.score + '점 (' + (saved.entry.retry ? '같은 조건 재도전' : '새 조건 첫 시도') + ')',
        '최종 영업이익: ' + core.won(summary.totalProfit) + ' (이론 상한 ' + core.won(summary.idealProfit) + ')',
        '매출 ' + core.won(summary.totalRevenue) + ' · 폐기손실 ' + core.won(summary.totalWaste) + ' · 기말평가손실 ' + core.won(summary.totalEndLoss)
      ].join('\n');

      wrap.append(core.renderReflectionPanel({
        taskId: config.id,
        taskTitle: config.title,
        seed: ctx.seed,
        ver: config.ver,
        entry: saved.entry,
        history: saved.history,
        summaryText: copySummary,
        nextOptions: config.nextOptions,
        onRetrySame: () => ctx.navigate(config.id, ctx.seed),
        onNewSeed: () => ctx.navigate(config.id, core.randomSeed())
      }));

      container.replaceChildren(wrap);
      core.announce(config.title + ' 완료. 최종 영업이익은 ' + core.won(summary.totalProfit) + ', 달성률은 ' + summary.score + '점입니다.');
    }

    renderIntro();
  }

  root.LabCafeView = { mount };
})(typeof globalThis !== 'undefined' ? globalThis : this);
