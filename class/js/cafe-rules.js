/* =========================================================================
   ☕ 3일 카페 사장님 도전 — 순수 규칙·손익 계산 엔진 (DOM 없음 · 브라우저/Node 공용)
   - 한계재료, 2일 FIFO 유통기한 폐기, 설비 한도(30잔), 기말 원두 반값 처분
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
    let bottleneck = null;
    for (const [ingId, need] of Object.entries(menu.recipe)) {
      const avail = totalStockQty(stock[ingId]);
      const possible = Math.floor(avail / need);
      if (possible < minCups) {
        minCups = possible;
        bottleneck = ingId;
      }
    }
    return { possible: minCups, bottleneck };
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
        if (capCheck.possible <= prevCap) limitingReasons.push(capCheck.bottleneck);
        else limitingReasons.push('capacity');
      }

      revenue += canSell * menu.price;
      for (const [ingId, need] of Object.entries(menu.recipe)) {
        const usedQty = canSell * need;
        consumeFromStock(stock, ingId, usedQty, ingredients[ingId]);
        cogs += usedQty * unitCostOf(ingredients[ingId]);
      }
    }

    // 유통기한 경과 폐기 (마지막 날에는 남은 딸기우유 전량 폐기)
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

    // 마지막 날 남은 원두 반값 처분 손실
    let endStockLoss = 0;
    let endStockBookValue = 0;
    if (isFinalDay) {
      for (const [ingId, ing] of Object.entries(ingredients)) {
        if (ing.life != null) continue;
        const leftQty = totalStockQty(stock[ingId]);
        const bookVal = leftQty * unitCostOf(ing);
        endStockBookValue += bookVal;
        endStockLoss += bookVal * (1 - config.endValue);
      }
    }

    const totalWasteLoss = Math.round(wasteCost + wasteFee);
    const roundedCogs = Math.round(cogs);
    const roundedEndLoss = Math.round(endStockLoss);
    const profit = Math.round(revenue - roundedCogs - totalWasteLoss - config.fixedCost - roundedEndLoss);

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
      endStockLoss: roundedEndLoss,
      profit,
      limiting: limitingReasons.length ? limitingReasons[0] : 'none'
    };
  }

  function rankForScore(score, profit) {
    if (profit <= 0) return '💸 아차! 적자가 났어요 — 다시 도전해 볼까요?';
    if (score >= 90) return '🏆 전설의 카페 사장님!';
    if (score >= 75) return '⭐ 대박 가게 사장님!';
    if (score >= 50) return '☕ 센스 있는 초보 사장님!';
    return '🌱 감을 잡았어요! 한 판 더 해 볼까요?';
  }

  function summarizeRun(config, scenario, dayLogs) {
    let totalRevenue = 0;
    let totalPurchase = 0;
    let totalCogs = 0;
    let totalWaste = 0;
    let totalFixed = 0;
    let totalEndLoss = 0;
    let totalProfit = 0;
    let totalMissedProfit = 0;

    const lossCandidates = [];
    dayLogs.forEach((log, idx) => {
      const dayNo = idx + 1;
      totalRevenue += log.revenue;
      totalPurchase += log.purchaseCost;
      totalCogs += log.cogs;
      totalWaste += log.wasteLoss;
      totalFixed += log.fixedCost;
      totalEndLoss += log.endStockLoss;
      totalProfit += log.profit;
      totalMissedProfit += log.missedSalesProfit;

      if (log.wasteLoss > 0) {
        lossCandidates.push({
          impact: log.wasteLoss,
          title: dayNo + '일차에 딸기우유 ' + (log.wastedUnits.milk || 0) + '잔분을 버렸어요!',
          detail: '유통기한이 지나 ' + log.wasteLoss.toLocaleString('ko-KR') + '원을 날렸어요. 비 오는 날·마지막 날에는 우유를 조금 덜 사 보세요.'
        });
      }
      if (log.missedSalesProfit > 0) {
        const limName = log.limiting === 'capacity'
          ? '하루 최대 30잔 한도'
          : (config.ingredients[log.limiting] ? config.ingredients[log.limiting].name : '재료');
        lossCandidates.push({
          impact: log.missedSalesProfit,
          title: dayNo + '일차에 ' + limName + '가 모자라서 손님이 돌아갔어요!',
          detail: '더 팔 수 있었는데 약 ' + log.missedSalesProfit.toLocaleString('ko-KR') + '원의 이익 기회를 놓쳤어요.'
        });
      }
      if (log.endStockLoss > 0) {
        lossCandidates.push({
          impact: log.endStockLoss,
          title: '3일차 끝나고 원두가 너무 많이 남았어요!',
          detail: '남은 원두를 반값에 처분하느라 ' + log.endStockLoss.toLocaleString('ko-KR') + '원 손해를 봤어요.'
        });
      }
    });

    lossCandidates.sort((a, b) => b.impact - a.impact);
    const misses = lossCandidates.slice(0, 2).map(({ title, detail }) => ({ title, detail }));
    const score = scenario.idealProfit > 0
      ? Math.max(0, Math.min(100, Math.round((totalProfit / scenario.idealProfit) * 100)))
      : 0;

    return {
      score,
      rank: rankForScore(score, totalProfit),
      idealProfit: scenario.idealProfit,
      totalRevenue,
      totalPurchase,
      totalCogs,
      totalWaste,
      totalFixed,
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
    rankForScore,
    summarizeRun
  };
});
