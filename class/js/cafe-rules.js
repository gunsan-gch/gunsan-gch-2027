/* =========================================================================
   C02 카페 원가·재고 경영 — 순수 규칙·손익 계산 엔진 (DOM 없음 · 브라우저/Node 공용)
   - 한계재료 계산, FIFO 유통기한 폐기, 설비 한도, 일일 발주 예산, 기말 재고 평가
   - 일일 COGS+폐기+기말평가 합계와 총 매입−기말잔존가치 회계 등식이 1원 단위까지 일치합니다.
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
    return Object.entries(menu.recipe).reduce((sum, [id, qty]) => {
      return sum + qty * unitCostOf(ingredients[id]);
    }, 0);
  }

  function menuMargin(menu, ingredients) {
    return menu.price - menuUnitCost(menu, ingredients);
  }

  function totalStockQty(stockItem) {
    if (Array.isArray(stockItem)) {
      return stockItem.reduce((s, b) => s + b.qty, 0);
    }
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

  function buildScenario(config, seed, coreOverride) {
    const core = getCore(coreOverride);
    const rng = core.createRng(config.id, config.ver, seed);
    const shuffledForecasts = rng.shuffle(config.forecasts);
    const days = [];
    for (let d = 0; d < config.days; d++) {
      const fc = shuffledForecasts[d % shuffledForecasts.length];
      const demand = {};
      for (const menuId of Object.keys(config.menus)) {
        const range = fc[menuId];
        demand[menuId] = rng.int(range[0], range[1]);
      }
      days.push({
        day: d + 1,
        forecast: fc,
        demand
      });
    }
    const idealProfit = computeIdealProfit(config, days);
    return {
      taskId: config.id,
      ver: config.ver,
      seed: String(seed),
      days,
      idealProfit
    };
  }

  function computeIdealProfit(config, days) {
    // 설비 한도 내에서 공헌이익이 높은 메뉴부터 폐기 없이 판매했을 때의 이론 상한 이익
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
    const y = menu.yield != null ? menu.yield : 1;
    return {
      possible: Math.floor(minCups * y),
      bottleneck
    };
  }

  function simulateDay(prevStock, orderPacks, priorityOrder, demand, config, isFinalDay) {
    const ingredients = config.ingredients;
    const menus = config.menus;
    const added = addOrderToStock(prevStock, orderPacks, ingredients);
    const stock = added.stock;

    // 주문 순서 결정 (기본: 공헌이익 높은 순)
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
      const canSell = Math.min(req, capCheck.possible, remCap);
      sold[mId] = canSell;
      missed[mId] = Math.max(0, req - canSell);
      remCap -= canSell;

      if (missed[mId] > 0) {
        missedSalesProfit += missed[mId] * menuMargin(menu, ingredients);
        if (capCheck.possible < req && capCheck.possible <= remCap + canSell) {
          limitingReasons.push(capCheck.bottleneck);
        } else {
          limitingReasons.push('capacity');
        }
      }

      revenue += canSell * menu.price;
      const y = menu.yield != null ? menu.yield : 1;
      const attempts = y < 1 ? Math.ceil(canSell / y) : canSell;
      for (const [ingId, need] of Object.entries(menu.recipe)) {
        const usedQty = attempts * need;
        consumeFromStock(stock, ingId, usedQty, ingredients[ingId]);
        cogs += usedQty * unitCostOf(ingredients[ingId]);
      }
    }

    // 유통기한 경과 및 폐기 처리 (마지막 날에는 유통기한 있는 재료 전량 마감 폐기)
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

    // 마지막 날 비부패성(원두·컵) 기말재고 평가손실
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

    // 가장 주요한 한계재료 판별
    const firstLimiting = limitingReasons.length ? limitingReasons[0] : 'none';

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
      limiting: firstLimiting
    };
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
    let predictionHits = 0;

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
      if (log.predictionHit) predictionHits += 1;

      if (log.wasteLoss > 0) {
        lossCandidates.push({
          impact: log.wasteLoss,
          title: dayNo + '일차 우유 유통기한 폐기',
          concept: '유통기한·과잉 발주 비용',
          detail: '남은 우유 ' + (log.wastedUnits.milk || 0).toLocaleString('ko-KR') +
            'ml가 폐기되어 ' + log.wasteLoss.toLocaleString('ko-KR') + '원의 손실이 발생했습니다.'
        });
      }
      if (log.missedSalesProfit > 0) {
        const limName = log.limiting === 'capacity'
          ? '설비 용량'
          : (config.ingredients[log.limiting] ? config.ingredients[log.limiting].name : '재료');
        lossCandidates.push({
          impact: log.missedSalesProfit,
          title: dayNo + '일차 ' + limName + ' 부족으로 품절',
          concept: '한계재료·품절 기회손실',
          detail: limName + ' 부족으로 주문을 놓쳐 약 ' + log.missedSalesProfit.toLocaleString('ko-KR') +
            '원의 공헌이익 기회를 놓쳤습니다.'
        });
      }
      if (log.endStockLoss > 0) {
        lossCandidates.push({
          impact: log.endStockLoss,
          title: '기말 과잉 재고 평가손실',
          concept: '적정 재고·기말 평가',
          detail: '마감 시 남은 원두·컵 재고가 과다해 평가손실 ' + log.endStockLoss.toLocaleString('ko-KR') + '원이 반영되었습니다.'
        });
      }
    });

    lossCandidates.sort((a, b) => b.impact - a.impact);
    const misses = lossCandidates.slice(0, 3).map(({ title, concept, detail }) => ({ title, concept, detail }));

    const score = scenario.idealProfit > 0
      ? Math.max(0, Math.min(100, Math.round((totalProfit / scenario.idealProfit) * 100)))
      : 0;

    return {
      score,
      idealProfit: scenario.idealProfit,
      totalRevenue,
      totalPurchase,
      totalCogs,
      totalWaste,
      totalFixed,
      totalEndLoss,
      totalProfit,
      totalMissedProfit,
      predictionHits,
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
    summarizeRun
  };
});
