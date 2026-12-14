/* =========================================================================
   ☕ 3일 카페 사장님 도전 — 중3 눈높이 초간단 2화면 UI
   - 긴 설명 없이 바로 1일차 장사 준비 시작!
   - 화면 1 [장사 준비]: 날씨 예보 + 원두/딸기우유 −5/−1/+1/+5 + 가게 문 열기!
   - 화면 2 [영업 마감]: 손님 반응 말풍선 + 4줄 영수증 + 다음 날!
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
    let stock = rules.createEmptyStock(config.ingredients);
    let dayIdx = 0;
    const dayLogs = [];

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
      statBox.append(
        core.el('span', 'lab-tag ' + (cumProfit < 0 ? 'lab-tag-err' : 'lab-tag-ok'), '지금까지 번 돈 ' + core.won(cumProfit))
      );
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
        const margin = rules.menuMargin(m, config.ingredients);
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
          core.el('small', '', (mId === 'americano' ? '원두 1개' : '원두 1 + 딸기우유 1') + ' · 1잔당 +' + core.won(margin))
        );
        card.append(img, txt);
        fcGrid.append(card);
      });
      wrap.append(fcGrid);

      // 재료 장보기 카드
      const shopCard = core.el('section', 'lab-card');
      shopCard.append(core.el('h2', '', '🛒 오늘 살 재료 고르기'));

      // 어제 남은 딸기우유 경고
      const expiringMilk = Array.isArray(stock.milk)
        ? stock.milk.filter(b => b.age + 1 >= config.ingredients.milk.life).reduce((s, b) => s + b.qty, 0)
        : 0;
      if (expiringMilk > 0) {
        shopCard.append(core.el('p', 'lab-notice', '어제 남은 딸기우유 ' + expiringMilk + '잔분은 오늘 안 팔면 밤에 상해서 버려요!'));
      }
      if (isFinalDay) {
        shopCard.append(core.el('p', 'lab-notice', '마지막 날이에요! 오늘 밤 남은 딸기우유는 폐기되고, 남은 원두는 반값(500원)에만 팔려요.'));
      }

      const budgetBar = core.el('div', 'cafe-budget-bar');
      const rowsHost = core.el('div');

      function calcSpent() {
        return Object.entries(config.ingredients).reduce((s, [id, ing]) => s + orderPacks[id] * ing.packCost, 0);
      }

      function syncBudget() {
        const spent = calcSpent();
        budgetBar.replaceChildren(
          core.el('span', '', '오늘 장보기: ' + core.won(spent)),
          core.el('span', '', '하루 가게 월세: ' + core.won(config.fixedCost))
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
        txt.append(
          core.el('strong', '', ing.name + ' (1잔분 ' + core.won(ing.packCost) + ')'),
          stockSmall,
          core.el('small', '', ing.note)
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
        ['latte', '🍓 딸기라떼 먼저 (+2,500원)'],
        ['americano', '☕ 아메리카노 먼저 (+2,000원)']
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

    function renderDayResult(res, isFinalDay) {
      const wrap = core.el('div');

      const bar = core.el('div', 'task-bar');
      const titleBox = core.el('div', 'task-bar-title');
      titleBox.append(
        core.el('span', 'lab-tag lab-tag-ok', res.day + '일차 마감!'),
        core.el('h1', '', res.day + '일차 장사 결과')
      );
      bar.append(titleBox);
      wrap.append(bar);

      // 상황별 즉각 피드백 말풍선
      const missedTotal = (res.missed.americano || 0) + (res.missed.latte || 0);
      const wastedMilk = res.wastedUnits.milk || 0;
      let reaction = '와! 버린 재료도 없고 손님도 다 만족했어요. 장사 센스 최고예요!';
      if (missedTotal > 0 && wastedMilk > 0) {
        reaction = '앗! 재료 하나는 모자라서 손님 ' + missedTotal + '명이 돌아가고, 딸기우유 ' + wastedMilk + '개는 남아서 버렸어요!';
      } else if (missedTotal > 0) {
        const limName = res.limiting === 'capacity'
          ? '하루 최대 30잔 한도'
          : (config.ingredients[res.limiting] ? config.ingredients[res.limiting].name : '재료');
        reaction = '아까워요! ' + limName + '가 모자라서 손님 ' + missedTotal + '명이 그냥 돌아갔어요 😢';
      } else if (wastedMilk > 0) {
        reaction = '으악! 안 팔린 딸기우유 ' + wastedMilk + '개가 상해서 ' + core.won(res.wasteLoss) + '을 날렸어요 💸';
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
          core.el('strong', '', res.sold[mId] + '잔 판매' + (res.missed[mId] ? ' · 품절 ' + res.missed[mId] : ''))
        );
        kpis.append(box);
      });
      card.append(kpis);

      const pl = core.el('div', 'pl-list');
      const rows = [
        ['손님이 낸 돈 (매출)', core.won(res.revenue), ''],
        ['(−) 쓴 재료값', core.won(-res.cogs), ''],
        ['(−) 하루 가게 월세', core.won(-res.fixedCost), '']
      ];
      if (res.wasteLoss > 0) {
        rows.splice(2, 0, ['(−) 상해서 버린 딸기우유', core.won(-res.wasteLoss), 'is-neg']);
      }
      if (isFinalDay && res.endStockLoss > 0) {
        rows.push(['(−) 남은 원두 반값 처분 손해', core.won(-res.endStockLoss), 'is-neg']);
      }
      rows.push([
        res.day + '일차 남은 순수익',
        core.won(res.profit),
        'is-total ' + (res.profit >= 0 ? 'is-pos' : 'is-neg')
      ]);

      rows.forEach(([label, val, cls]) => {
        const r = core.el('div', 'pl-row ' + cls);
        r.append(core.el('span', '', label), core.el('strong', '', val));
        pl.append(r);
      });
      card.append(pl);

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
      core.announce(res.day + '일차 마감! 순수익은 ' + core.won(res.profit) + '입니다.');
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
        core.el('span', 'result-rank', summary.rank),
        core.el('h1', '', '3일 동안 번 순수익: ' + core.won(summary.totalProfit)),
        core.el('p', 'ev-muted', '완벽하게 팔았을 때 최고 수익(' + core.won(summary.idealProfit) + ') 대비 ' + summary.score + '점이에요!')
      );

      const pl = core.el('div', 'pl-list');
      [
        ['3일 총 매출', core.won(summary.totalRevenue), ''],
        ['(−) 쓴 재료값', core.won(-summary.totalCogs), ''],
        ['(−) 버린 딸기우유 손해', core.won(-summary.totalWaste), summary.totalWaste > 0 ? 'is-neg' : ''],
        ['(−) 3일 가게 월세', core.won(-summary.totalFixed), ''],
        ['(−) 남은 원두 처분 손해', core.won(-summary.totalEndLoss), summary.totalEndLoss > 0 ? 'is-neg' : ''],
        ['최종 내 통장 순수익', core.won(summary.totalProfit), 'is-total ' + (summary.totalProfit >= 0 ? 'is-pos' : 'is-neg')]
      ].forEach(([l, v, c]) => {
        const r = core.el('div', 'pl-row ' + c);
        r.append(core.el('span', '', l), core.el('strong', '', v));
        pl.append(r);
      });
      card.append(pl);
      wrap.append(card);

      const copySummary = [
        '[군산여상 미리 해 보기 · 3일 카페 사장님 도전]',
        summary.rank + ' · ' + summary.score + '점 (판 #' + ctx.seed + ')',
        '3일 순수익: ' + core.won(summary.totalProfit) + ' (최고 목표 ' + core.won(summary.idealProfit) + ')'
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
      core.announce('3일 카페 사장님 도전 완료! 순수익은 ' + core.won(summary.totalProfit) + '입니다.');
    }

    renderPrep();
  }

  root.LabCafeView = { mount };
})(typeof globalThis !== 'undefined' ? globalThis : this);
