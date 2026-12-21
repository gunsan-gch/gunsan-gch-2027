/* =========================================================================
   ☕ 3일 카페 사장님 도전 — 중3 눈높이 초간단 2화면 UI
   - 긴 설명 없이 바로 1일차 장사 준비 시작!
   - 화면 1 [장사 준비]: 날씨 예보 + 원두/딸기우유 −5/−1/+1/+5 + 가게 문 열기!
   - 화면 2 [영업 마감]: 손님 반응 말풍선 + 손익 계산 + 다음 날!
   ========================================================================= */
(function (root) {
  'use strict';

  function mount(container, ctx) {
    const core = root.LabCore;
    const rules = root.LabCafeRules;
    const config = root.LAB_CAFE && root.LAB_CAFE['cafe-boss'];
    if (!config) {
      container.replaceChildren(core.el('p', 'lab-notice lab-notice-err', '카페 게임 자료를 찾을 수 없어요.'));
      return;
    }

    const scenario = rules.buildScenario(config, ctx.seed);
    const marginOf = id => rules.menuMargin(config.menus[id], config.ingredients);
    const beanResale = rules.unitCostOf(config.ingredients.bean) * config.endValue;
    const milkFee = config.ingredients.milk.wasteFeePerUnit;
    let stock = rules.createEmptyStock(config.ingredients);
    let dayIdx = 0;
    const dayLogs = [];

    function profitLabel(profit) {
      if (profit === 0) return '손익분기점';
      return profit < 0 ? '적자' : '흑자';
    }

    function renderPrep() {
      const dayData = scenario.days[dayIdx];
      const isFinalDay = dayIdx === config.days - 1;
      const orderPacks = { bean: 0, milk: 0 };
      let firstMenu = 'latte';

      const wrap = core.el('div');

      if (dayIdx === 0 && ctx.seedAdjusted) {
        wrap.append(core.el('p', 'lab-notice', '번호 형식이 맞지 않아 새 판(#' + ctx.seed + ')으로 열었어요!'));
      }
      if (dayIdx === 0) {
        const reminder = core.getLastReminder(config.id);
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
        core.el('span', 'lab-tag ' + (isFinalDay ? 'lab-tag-pink' : ''), dayData.day + ' / ' + config.days + '일차'),
        core.el('h1', '', config.title)
      );
      const cumProfit = dayLogs.reduce((s, l) => s + l.profit, 0);
      const statBox = core.el('div', 'task-bar-stats');
      const tag = cumProfit < 0 ? 'lab-tag-err' : cumProfit > 0 ? 'lab-tag-ok' : '';
      statBox.append(core.el('span', 'lab-tag ' + tag, '누적 손익 ' + core.won(cumProfit)));
      bar.append(titleBox, statBox);
      wrap.append(bar);

      // 픽셀 카페 카운터 + 손님 말풍선
      const stage = core.el('div', 'scene-stage is-cafe');
      const av = core.el('div', 'scene-avatar');
      const avImg = document.createElement('img');
      avImg.src = dayData.forecast.customer;
      avImg.alt = '';
      avImg.width = 48;
      avImg.height = 48;
      av.append(avImg);
      const sp = core.el('div', 'scene-speech');
      sp.append(
        core.el('small', '', dayData.forecast.text),
        core.el('p', '', dayData.forecast.speech)
      );
      stage.append(av, sp);
      wrap.append(stage);

      // 예상 손님 카드 2장
      const fcGrid = core.el('div', 'cafe-forecast-grid');
      Object.entries(config.menus).forEach(([mId, m]) => {
        const rng = dayData.forecast[mId];
        const recipe = Object.entries(m.recipe).map(([id, n]) => config.ingredients[id].name + ' ' + n + '잔분').join(' + ');
        const card = core.el('div', 'cafe-drink-card');
        const img = document.createElement('img');
        img.src = m.icon;
        img.alt = '';
        img.width = 40;
        img.height = 40;
        const txt = core.el('div');
        txt.append(
          core.el('strong', '', m.name + ' (' + core.won(m.price) + ')'),
          core.el('span', 'big-range', '예상 ' + rng[0] + ' ~ ' + rng[1] + '명'),
          core.el('small', '', recipe + ' · 재료비를 빼면 한 잔에 ' + core.won(marginOf(mId)))
        );
        card.append(img, txt);
        fcGrid.append(card);
      });
      wrap.append(fcGrid);

      // 재료 장보기 카드
      const shopCard = core.el('section', 'lab-card');
      shopCard.append(core.el('h2', '', '🛒 오늘 살 재료 고르기'));

      if (dayIdx === 0) {
        const margin = marginOf('americano');
        const cups = config.fixedCost / margin;
        let hint = '음료를 팔지 않아도 하루 고정비는 나가요.';
        if (Number.isInteger(cups) && cups > 0 && cups <= config.capacity) {
          hint += ' 아메리카노만 팔고 재료 손실이 없으면 ' + cups + '잔 × ' + core.won(margin) +
            ' = ' + core.won(config.fixedCost) + '으로 고정비를 딱 채워요. 이때가 손익분기점이에요.';
        }
        shopCard.append(core.el('p', 'ev-muted', hint));
      }

      // 어제 남은 딸기우유 경고
      const expiringMilk = Array.isArray(stock.milk)
        ? stock.milk.filter(b => b.age + 1 >= config.ingredients.milk.life).reduce((s, b) => s + b.qty, 0)
        : 0;
      if (isFinalDay) {
        shopCard.append(core.el('p', 'lab-notice', '마지막 날이에요! 영업이 끝나면 남은 딸기우유는 모두 버리고 원두는 되팔아요.'));
      } else if (expiringMilk > 0) {
        shopCard.append(core.el('p', 'lab-notice', '어제 남은 딸기우유 ' + expiringMilk + '잔분은 오늘까지 쓸 수 있어요!'));
      }

      const budgetBar = core.el('div', 'cafe-budget-bar');
      const rowsHost = core.el('div');

      function calcSpent() {
        return Object.entries(config.ingredients).reduce((s, [id, ing]) => s + orderPacks[id] * ing.packCost, 0);
      }

      function syncBudget() {
        const spent = calcSpent();
        budgetBar.replaceChildren(
          core.el('span', '', '오늘 장보기 ' + core.won(spent)),
          core.el('span', '', '하루 고정비 ' + core.won(config.fixedCost))
        );
      }

      Object.entries(config.ingredients).forEach(([ingId, ing]) => {
        const row = core.el('div', 'order-row');
        const info = core.el('div', 'order-info');
        const img = document.createElement('img');
        img.src = ing.icon;
        img.alt = '';
        img.width = 38;
        img.height = 38;
        const txt = core.el('div');
        const stockSmall = core.el('small', '', '');
        const note = ingId === 'bean'
          ? '마지막 날 남은 원두는 1잔분에 ' + core.won(beanResale) + '씩 팔아요.'
          : '버리면 1잔분마다 우유 값에 처리비 ' + core.won(milkFee) + '이 더 들어요.';
        txt.append(
          core.el('strong', '', ing.name + ' (1잔분 ' + core.won(ing.packCost) + ')'),
          stockSmall,
          core.el('small', '', (isFinalDay ? '' : ing.note + ' ') + note)
        );
        info.append(img, txt);

        const ctrl = core.el('div', 'stepper-ctrl');
        const m5 = core.el('button', 'is-fast', '−5');
        const m1 = core.el('button', '', '−1');
        const out = core.el('output', '', '0개');
        const p1 = core.el('button', '', '+1');
        const p5 = core.el('button', 'is-fast', '+5');
        m5.setAttribute('aria-label', ing.name + ' 5개 줄이기');
        m1.setAttribute('aria-label', ing.name + ' 1개 줄이기');
        p1.setAttribute('aria-label', ing.name + ' 1개 늘리기');
        p5.setAttribute('aria-label', ing.name + ' 5개 늘리기');

        function changeBy(delta) {
          const cur = orderPacks[ingId];
          let next = Math.max(0, Math.min(ing.maxOrder, cur + delta));
          while (next > cur && (calcSpent() + (next - cur) * ing.packCost) > config.dailyBudgetCap) {
            next -= 1;
          }
          orderPacks[ingId] = next;
          syncAll();
        }

        m5.addEventListener('click', () => changeBy(-5));
        m1.addEventListener('click', () => changeBy(-1));
        p1.addEventListener('click', () => changeBy(1));
        p5.addEventListener('click', () => changeBy(5));

        row._sync = () => {
          const p = orderPacks[ingId];
          const have = rules.totalStockQty(stock[ingId]);
          const leftBudget = config.dailyBudgetCap - calcSpent();
          out.textContent = p + '개';
          stockSmall.textContent = '기존 ' + have + '개 + 새 구매 ' + p + '개 = 총 ' + (have + p) + '잔분';
          m5.disabled = p <= 0;
          m1.disabled = p <= 0;
          p1.disabled = p >= ing.maxOrder || leftBudget < ing.packCost;
          p5.disabled = p >= ing.maxOrder || leftBudget < ing.packCost;
        };

        ctrl.append(m5, m1, out, p1, p5);
        row.append(info, ctrl);
        rowsHost.append(row);
      });

      function syncAll() {
        rowsHost.querySelectorAll('.order-row').forEach(r => r._sync && r._sync());
        syncBudget();
      }

      // 판매 우선순위 한 줄 선택
      const priField = core.el('fieldset', 'reason-grid');
      priField.append(core.el('legend', '', '원두가 모자라면 어느 메뉴부터 팔까요?'));
      [
        ['latte', '🍓'], ['americano', '☕']
      ].forEach(([val, icon]) => {
        const text = icon + ' ' + config.menus[val].name + ' 먼저 (' + core.won(marginOf(val)) + ')';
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

      const openBtn = core.el('button', 'lab-btn lab-btn-ok lab-btn-full', '🔔 ' + dayData.day + '일차 가게 문 열기!');
      openBtn.addEventListener('click', () => {
        const pri = firstMenu === 'latte' ? ['latte', 'americano'] : ['americano', 'latte'];
        const res = rules.simulateDay(stock, orderPacks, pri, dayData.demand, config, isFinalDay);
        res.day = dayData.day;
        res.demand = dayData.demand;
        res.customer = dayData.forecast.customer;
        stock = res.stockAfter;
        dayLogs.push(res);
        renderDayResult(res, isFinalDay);
      });

      shopCard.append(budgetBar, rowsHost, priField, openBtn);
      wrap.append(shopCard);
      container.replaceChildren(wrap);
      syncAll();
    }

    // 일별 영수증과 최종 성적표에 같은 항목과 부호를 쓴다.
    function appendStatement(card, period, amounts) {
      const pl = core.el('div', 'pl-list');
      function row(label, amount, cls = '') {
        const line = core.el('div', 'pl-row ' + cls);
        line.append(core.el('span', '', label), core.el('strong', '', core.won(amount)));
        pl.append(line);
      }
      row('음료 매출', amounts.revenue);
      row('판매한 음료의 재료비', -amounts.cogs);
      row(period + ' 고정비', -amounts.fixedCost);
      if (amounts.wasteCost) row('버린 딸기우유 값', -amounts.wasteCost, 'is-neg');
      if (amounts.wasteFee) row('우유 폐기 처리비', -amounts.wasteFee, 'is-neg');
      if (amounts.endStockLoss) row('원두 처분 손실', -amounts.endStockLoss, 'is-neg');
      const profit = amounts.profit;
      const tone = profit < 0 ? ' is-neg' : profit > 0 ? ' is-pos' : '';
      row(period + ' 손익 · ' + profitLabel(profit), profit, 'is-total' + tone);
      card.append(pl);
      if (amounts.endStockBookValue > 0) {
        card.append(core.el('p', 'ev-muted', '남은 원두는 ' + core.won(amounts.endStockBookValue) +
          '에 사서 ' + core.won(amounts.endStockProceeds) + '에 팔았어요. 차액만 손실로 빼요.'));
      }
    }

    function renderDayResult(res, isFinalDay) {
      const wrap = core.el('div');

      const bar = core.el('div', 'task-bar');
      const titleBox = core.el('div', 'task-bar-title');
      titleBox.append(
        core.el('span', 'lab-tag', res.day + '일차 마감!'),
        core.el('h1', '', res.day + '일차 장사 결과')
      );
      bar.append(titleBox);
      wrap.append(bar);

      // 상황별 즉각 피드백 말풍선
      const missedTotal = (res.missed.americano || 0) + (res.missed.latte || 0);
      const wastedMilk = res.wastedUnits.milk || 0;
      let reaction = '손님이 주문한 음료를 모두 팔았어요!';
      if (missedTotal > 0) {
        reaction = rules.missedReason(config, res) + ' 손님 ' + missedTotal + '명이 돌아갔어요.';
      }
      if (wastedMilk > 0) {
        reaction += (isFinalDay ? ' 영업이 끝나서' : ' 사용 기한이 지나서') + ' 딸기우유 ' + wastedMilk + '잔분을 버렸어요.';
      } else if (res.profit === 0) {
        reaction += ' 매출과 비용이 같아서 이익도 손해도 없어요.';
      }

      const stage = core.el('div', 'scene-stage is-cafe');
      const av = core.el('div', 'scene-avatar');
      const avImg = document.createElement('img');
      avImg.src = res.customer;
      avImg.alt = '';
      avImg.width = 48;
      avImg.height = 48;
      av.append(avImg);
      const sp = core.el('div', 'scene-speech');
      sp.append(core.el('small', '', res.day + '일차 손님 반응'), core.el('p', '', reaction));
      stage.append(av, sp);
      wrap.append(stage);

      const card = core.el('section', 'lab-card');
      const kpis = core.el('div', 'cafe-kpi-grid');
      Object.entries(config.menus).forEach(([mId, m]) => {
        const box = core.el('div', 'cafe-kpi ' + (res.missed[mId] ? 'is-neg' : 'is-pos'));
        box.append(
          core.el('small', '', m.name + ' (손님 ' + res.demand[mId] + '명)'),
          core.el('strong', '', res.sold[mId] + '잔 판매')
        );
        if (res.missed[mId]) box.append(core.el('small', '', '못 판 음료 ' + res.missed[mId] + '잔'));
        kpis.append(box);
      });
      card.append(kpis);

      appendStatement(card, '오늘', res);
      if (!isFinalDay) {
        const carry = Object.entries(config.ingredients).reduce((sum, [id, ing]) =>
          sum + rules.totalStockQty(res.stockAfter[id]) * rules.unitCostOf(ing), 0);
        if (carry > 0) {
          card.append(core.el('p', 'ev-muted', '남은 재료 ' + core.won(carry) +
            '어치는 내일로 넘겨요. 이 재고는 쓰거나 버릴 때 비용으로 계산해요.'));
        }
      }

      const nextBtn = core.el(
        'button',
        'lab-btn lab-btn-primary lab-btn-full',
        isFinalDay ? '🏆 3일 최종 성적표 보기 →' : (res.day + 1) + '일차 장사 준비하기 →'
      );
      nextBtn.style.marginTop = '14px';
      nextBtn.addEventListener('click', () => {
        if (isFinalDay) renderFinalResult();
        else {
          dayIdx += 1;
          renderPrep();
        }
      });
      card.append(nextBtn);
      wrap.append(card);
      container.replaceChildren(wrap);
      nextBtn.focus({ preventScroll: true });
      core.announce(res.day + '일차 마감! ' + profitLabel(res.profit) + ', 손익은 ' + core.won(res.profit) + '입니다.');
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
      const result = '3일 손익 ' + core.won(summary.totalProfit);
      const scoreNote = summary.idealProfit > 0
        ? '이번 판은 ' + summary.score + '점이에요. 최고 이익 ' + core.won(summary.idealProfit) + '을 내면 100점이에요. ' +
          (summary.totalProfit > 0 ? '이익에 비례해 반올림하고 최소 1점을 줘요.' : '손익이 0원 이하면 0점이에요.')
        : '이번 판은 최고 손익이 0원 이하여서 점수를 0점으로 표시해요.';
      card.append(
        core.el('span', 'result-rank', summary.rank),
        core.el('h1', '', result),
        core.el('p', 'ev-muted', scoreNote)
      );
      appendStatement(card, '3일', {
        revenue: summary.totalRevenue, cogs: summary.totalCogs, fixedCost: summary.totalFixed,
        wasteCost: summary.totalWasteCost, wasteFee: summary.totalWasteFee,
        endStockBookValue: summary.totalEndBookValue, endStockProceeds: summary.totalEndProceeds,
        endStockLoss: summary.totalEndLoss, profit: summary.totalProfit
      });
      wrap.append(card);

      const copySummary = [
        '[군산여상 미리 해 보기 · 3일 카페 사장님 도전]',
        summary.rank + ' · ' + summary.score + '점 (판 #' + ctx.seed + ')',
        result + ' (' + profitLabel(summary.totalProfit) + ')'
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
        deptHook: config.deptHook,
        onRetrySame: () => ctx.navigate(config.id, ctx.seed),
        onNewSeed: () => ctx.navigate(config.id, core.randomSeed())
      }));

      container.replaceChildren(wrap);
      core.announce('3일 카페 사장님 도전 완료! ' + profitLabel(summary.totalProfit) + ', ' + result + ', ' + summary.score + '점입니다.');
    }

    renderPrep();
  }

  root.LabCafeView = { mount };
})(typeof globalThis !== 'undefined' ? globalThis : this);
