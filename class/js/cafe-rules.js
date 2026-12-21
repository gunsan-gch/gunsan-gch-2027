/* =========================================================================
   ☕ 3일 카페 사장님 도전 — 순수 규칙·손익 계산 엔진 (DOM 없음 · 브라우저/Node 공용)
   - 한계재료, 우유 선입선출·2일 사용, 설비 한도(30잔), 기말 원두 반값 처분
   ========================================================================= */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.LabCafeRules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  function getCore(injected) {
    if (injected) return injected;
    if (root && root.LabCore) return root.LabCore;
    if (typeof require === 'function') return require('./lab-core.js');
    throw new Error('LabCore is required');
  }

  function unitCostOf(ing) {
    return ing.packCost / ing.pack;
  }

  function menuUnitCost(menu, ingredients) {
    return Object.entries(menu.recipe).reduce((sum, [id, qty]) => sum + qty * unitCostOf(ingredients[id]), 0);
  }

  function menuMargin(menu, ingredients) {
    return menu.price - menuUnitCost(menu, ingredients);
  }

  function totalStockQty(stockItem) {
    if (Array.isArray(stockItem)) return stockItem.reduce((s, b) => s + b.qty, 0);
    return Number(stockItem || 0);
  }

  function cloneStock(stock) {
    const out = {};
    for (const [k, v] of Object.entries(stock)) {
      out[k] = Array.isArray(v) ? v.map(b => ({ qty: b.qty, age: b.age })) : Number(v || 0);
    }
    return out;
  }

  function createEmptyStock(ingredients) {
    const stock = {};
    for (const [id, ing] of Object.entries(ingredients)) {
      stock[id] = ing.life != null ? [] : 0;
    }
    return stock;
  }

  function computeIdealProfit(config, days) {
    const menuIds = Object.keys(config.menus).sort((a, b) => {
      return menuMargin(config.menus[b], config.ingredients) - menuMargin(config.menus[a], config.ingredients);
    });
    let total = 0;
    for (const d of days) {
      let remCap = config.capacity;
      let contrib = 0;
      for (const mId of menuIds) {
        const m = config.menus[mId];
        const sold = Math.min(d.demand[mId] || 0, remCap);
        remCap -= sold;
        contrib += sold * menuMargin(m, config.ingredients);
      }
      total += contrib - config.fixedCost;
    }
    return Math.round(total);
  }

  function buildScenario(config, seed, coreOverride) {
    const core = getCore(coreOverride);
    const rng = core.createRng(config.id, config.ver, seed);
    const days = [];
    for (let d = 0; d < config.days; d++) {
      const pool = config.dayPools[d % config.dayPools.length];
      const fc = rng.pick(pool);
      const demand = {};
      for (const menuId of Object.keys(config.menus)) {
        const range = fc[menuId];
        demand[menuId] = rng.int(range[0], range[1]);
      }
      days.push({ day: d + 1, forecast: fc, demand });
    }
    return {
      taskId: config.id,
      ver: config.ver,
      seed: String(seed),
      days,
      idealProfit: computeIdealProfit(config, days)
    };
  }

  function addOrderToStock(stock, orderPacks, ingredients) {
    const next = cloneStock(stock);
    let purchaseCost = 0;
    const orderedUnits = {};
    for (const [id, ing] of Object.entries(ingredients)) {
      const rawPacks = Number(orderPacks && orderPacks[id] || 0);
      const packs = Math.max(0, Math.min(ing.maxOrder, Math.floor(rawPacks)));
      const units = packs * ing.pack;
      orderedUnits[id] = units;
      purchaseCost += packs * ing.packCost;
      if (units > 0) {
        if (ing.life != null) next[id].push({ qty: units, age: 0 });
        else next[id] += units;
      }
    }
    return { stock: next, purchaseCost, orderedUnits };
  }

  function consumeFromStock(stock, ingId, qty, ing) {
    if (qty <= 0) return;
    if (ing.life != null) {
      let left = qty;
      for (const batch of stock[ingId]) {
        if (left <= 0) break;
        const take = Math.min(batch.qty, left);
        batch.qty -= take;
        left -= take;
      }
      stock[ingId] = stock[ingId].filter(b => b.qty > 0);
    } else {
      stock[ingId] = Math.max(0, stock[ingId] - qty);
    }
  }

  function maxCupsForMenu(stock, menu) {
    let minCups = Infinity;
    const bottlenecks = [];
    for (const [ingId, need] of Object.entries(menu.recipe)) {
      const avail = totalStockQty(stock[ingId]);
      const possible = Math.floor(avail / need);
      if (possible < minCups) {
        minCups = possible;
        bottlenecks.length = 0;
      }
      if (possible === minCups) bottlenecks.push(ingId);
    }
    return { possible: minCups, bottlenecks };
  }

  function simulateDay(prevStock, orderPacks, priorityOrder, demand, config, isFinalDay) {
    const ingredients = config.ingredients;
    const menus = config.menus;
    const added = addOrderToStock(prevStock, orderPacks, ingredients);
    const stock = added.stock;

    const allMenus = Object.keys(menus);
    const orderList = Array.isArray(priorityOrder) && priorityOrder.length
      ? priorityOrder.filter(id => menus[id]).concat(allMenus.filter(id => !priorityOrder.includes(id)))
      : allMenus;

    let remCap = config.capacity;
    let revenue = 0;
    let cogs = 0;
    let missedSalesProfit = 0;
    const sold = {};
    const missed = {};
    const limitingReasons = [];

    for (const mId of orderList) {
      const menu = menus[mId];
      const req = Number(demand[mId] || 0);
      const capCheck = maxCupsForMenu(stock, menu);
      const prevCap = remCap;
      const canSell = Math.min(req, capCheck.possible, prevCap);
      sold[mId] = canSell;
      missed[mId] = Math.max(0, req - canSell);
      remCap -= canSell;

      if (missed[mId] > 0) {
        missedSalesProfit += missed[mId] * menuMargin(menu, ingredients);
        if (capCheck.possible <= prevCap) limitingReasons.push(...capCheck.bottlenecks);
        else limitingReasons.push('capacity');
      }

      revenue += canSell * menu.price;
      for (const [ingId, need] of Object.entries(menu.recipe)) {
        const usedQty = canSell * need;
        consumeFromStock(stock, ingId, usedQty, ingredients[ingId]);
        cogs += usedQty * unitCostOf(ingredients[ingId]);
      }
    }

    // 사용 기한이 지난 우유는 폐기한다. 영업 종료일에는 새로 산 분량까지 모두 정리한다.
    let wasteCost = 0;
    let wasteFee = 0;
    const wastedUnits = {};
    for (const [ingId, ing] of Object.entries(ingredients)) {
      wastedUnits[ingId] = 0;
      if (ing.life == null) continue;
      const kept = [];
      for (const batch of stock[ingId]) {
        const nextAge = batch.age + 1;
        if (isFinalDay || nextAge >= ing.life) {
          wastedUnits[ingId] += batch.qty;
          wasteCost += batch.qty * unitCostOf(ing);
          wasteFee += batch.qty * (ing.wasteFeePerUnit || 0);
        } else {
          kept.push({ qty: batch.qty, age: nextAge });
        }
      }
      stock[ingId] = kept;
    }

    // 처분한 원두는 재고에서 제거한다. 손익에는 원가와 회수액의 차이만 반영한다.
    let endStockBookValue = 0;
    if (isFinalDay) {
      for (const [ingId, ing] of Object.entries(ingredients)) {
        if (ing.life != null) continue;
        endStockBookValue += totalStockQty(stock[ingId]) * unitCostOf(ing);
        stock[ingId] = 0;
      }
    }

    const totalWasteLoss = Math.round(wasteCost) + Math.round(wasteFee);
    const roundedCogs = Math.round(cogs);
    const endStockProceeds = Math.round(endStockBookValue * config.endValue);
    const endStockLoss = Math.round(endStockBookValue) - endStockProceeds;
    // 발주액은 재고 구입액이다. 쓴 재료비, 폐기 손실, 처분 손실과 중복 차감하지 않는다.
    // 못 판 음료의 예상 공헌이익도 실제 비용이 아니다.
    const profit = Math.round(revenue) - roundedCogs - totalWasteLoss - config.fixedCost - endStockLoss;

    return {
      stockAfter: stock,
      purchaseCost: Math.round(added.purchaseCost),
      orderedUnits: added.orderedUnits,
      sold,
      missed,
      missedSalesProfit: Math.round(missedSalesProfit),
      revenue: Math.round(revenue),
      cogs: roundedCogs,
      wasteCost: Math.round(wasteCost),
      wasteFee: Math.round(wasteFee),
      wasteLoss: totalWasteLoss,
      wastedUnits,
      fixedCost: config.fixedCost,
      endStockBookValue: Math.round(endStockBookValue),
      endStockProceeds,
      endStockLoss,
      profit,
      limiting: limitingReasons[0] || 'none',
      limitingReasons: [...new Set(limitingReasons)]
    };
  }

  function missedReason(config, log) {
    const reasons = log.limitingReasons || [log.limiting];
    if (reasons.includes('capacity')) return '하루 판매 한도에 도달했어요.';
    const names = Object.keys(config.ingredients).filter(id => reasons.includes(id)).map(id => config.ingredients[id].name);
    return (names.join('와 ') || '재료') + '가 모자랐어요.';
  }

  function rankForScore(score, profit) {
    if (profit < 0) return '💸 적자예요. 매출보다 비용이 더 컸어요.';
    if (profit === 0) return '⚖️ 손익분기점! 매출과 비용이 딱 같아요.';
    if (score >= 90) return '🏆 전설의 카페 사장님!';
    if (score >= 75) return '⭐ 대박 가게 사장님!';
    if (score >= 50) return '☕ 센스 있는 초보 사장님!';
    return '🌱 감을 잡았어요! 한 판 더 해 볼까요?';
  }

  function scoreForProfit(profit, idealProfit) {
    // 손익분기점과 적자는 0점이다. 작은 흑자가 반올림으로 0점이 되지 않게 한다.
    if (idealProfit <= 0 || profit <= 0) return 0;
    // 원 단위 정수에 100을 먼저 곱해 정확히 0.5점인 경계에서의 오차를 피한다.
    return Math.max(1, Math.min(100, Math.round(profit * 100 / idealProfit)));
  }

  function summarizeRun(config, scenario, dayLogs) {
    let totalRevenue = 0;
    let totalPurchase = 0;
    let totalCogs = 0;
    let totalWasteCost = 0;
    let totalWasteFee = 0;
    let totalFixed = 0;
    let totalEndBookValue = 0;
    let totalEndProceeds = 0;
    let totalEndLoss = 0;
    let totalProfit = 0;
    let totalMissedProfit = 0;

    const lossCandidates = [];
    dayLogs.forEach((log, idx) => {
      const dayNo = idx + 1;
      totalRevenue += log.revenue;
      totalPurchase += log.purchaseCost;
      totalCogs += log.cogs;
      totalWasteCost += log.wasteCost;
      totalWasteFee += log.wasteFee;
      totalFixed += log.fixedCost;
      totalEndBookValue += log.endStockBookValue;
      totalEndProceeds += log.endStockProceeds;
      totalEndLoss += log.endStockLoss;
      totalProfit += log.profit;
      totalMissedProfit += log.missedSalesProfit;

      if (log.wasteLoss > 0) {
        lossCandidates.push({
          impact: log.wasteLoss,
          title: dayNo + '일차에 ' + (dayNo === config.days ? '영업을 마쳐서' : '사용 기한이 지나서') +
            ' 딸기우유 ' + log.wastedUnits.milk + '잔분을 버렸어요.',
          detail: '우유 값 ' + log.wasteCost.toLocaleString('ko-KR') + '원에 처리비 ' +
            log.wasteFee.toLocaleString('ko-KR') + '원까지 들었어요. 다음엔 남은 우유부터 확인해 보세요.'
        });
      }
      if (log.missedSalesProfit > 0) {
        lossCandidates.push({
          impact: log.missedSalesProfit,
          title: dayNo + '일차에 ' + missedReason(config, log),
          detail: '못 판 음료의 판매가에서 재료비를 빼면 ' + log.missedSalesProfit.toLocaleString('ko-KR') +
            '원이에요. 놓친 판매 기회라서 손익에서 따로 빼지 않아요.'
        });
      }
      if (log.endStockLoss > 0) {
        lossCandidates.push({
          impact: log.endStockLoss,
          title: '마지막 날에 원두가 남았어요.',
          detail: '원두를 산 값보다 ' + log.endStockLoss.toLocaleString('ko-KR') + '원 싸게 팔았어요. 두 메뉴에 쓸 원두를 합쳐서 주문해 보세요.'
        });
      }
    });

    lossCandidates.sort((a, b) => b.impact - a.impact);
    const misses = lossCandidates.slice(0, 2).map(({ title, detail }) => ({ title, detail }));
    const totalWaste = totalWasteCost + totalWasteFee;
    const score = scoreForProfit(totalProfit, scenario.idealProfit);

    return {
      score,
      rank: rankForScore(score, totalProfit),
      idealProfit: scenario.idealProfit,
      totalRevenue,
      totalPurchase,
      totalCogs,
      totalWaste,
      totalWasteCost,
      totalWasteFee,
      totalFixed,
      totalEndBookValue,
      totalEndProceeds,
      totalEndLoss,
      totalProfit,
      totalMissedProfit,
      misses,
      metrics: {
        profit: totalProfit,
        revenue: totalRevenue,
        waste: totalWaste,
        endLoss: totalEndLoss,
        missedProfit: totalMissedProfit,
        idealProfit: scenario.idealProfit
      }
    };
  }

  return {
    unitCostOf,
    menuUnitCost,
    menuMargin,
    totalStockQty,
    createEmptyStock,
    buildScenario,
    computeIdealProfit,
    simulateDay,
    missedReason,
    rankForScore,
    summarizeRun
  };
});
