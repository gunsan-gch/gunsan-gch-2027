#!/usr/bin/env node
/* =========================================================================
   C09 축소판 자동 검증기 — class/tools/check_lab.cjs
   1) 정책·격리 검증 (noindex, GA4/네이버 미탑재, 쿠키런 미사용, 애드블록 금칙어, 투어 키 미접촉, 자산 경로 존재)
   2) C07/C08 코어 검증 (시드 결정성, 5회 상한, 재도전 판별, 저장소 차단 폴백)
   3) C03 전표 데이터 무결성 + 편법 전략 패배 검증 (50시드)
   4) C02 카페 원가 교과 검산 + 회계 등식 + 편법 전략 패배 검증 (50시드 × 1일/5일)
   ========================================================================= */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const CLASS_DIR = path.join(ROOT, 'class');

const LabCore = require(path.join(CLASS_DIR, 'js', 'lab-core.js'));
global.LabCore = LabCore;
require(path.join(CLASS_DIR, 'data', 'slips-erp.js'));
require(path.join(CLASS_DIR, 'data', 'cafe.js'));
const SlipRules = require(path.join(CLASS_DIR, 'js', 'slip-rules.js'));
const CafeRules = require(path.join(CLASS_DIR, 'js', 'cafe-rules.js'));

/* ---------- 1. 정책·격리·정적 위생 검사 ---------- */
(function checkStaticHygiene() {
  const html = fs.readFileSync(path.join(CLASS_DIR, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(CLASS_DIR, 'css', 'lab.css'), 'utf8');

  assert(/noindex/i.test(html), 'class/index.html must include noindex');
  assert(!/googletagmanager|gtag|wcslog|naver/i.test(html), 'class/index.html must not load GA4 or Naver analytics');
  assert(!/CookieRun|assets\/css\/style\.css/i.test(html + '\n' + css), 'class/ must not load CookieRun font or root style.css');
  assert(/EliceDXNeolli-Medium\.otf/.test(css) && /EliceDXNeolli-Bold\.otf/.test(css), 'lab.css must declare Elice DX Neolli');

  // 애드블록 금칙어 검사 (HTML class/id, CSS 셀렉터)
  const forbidden = /(?:^|[-_\s."'#])(ad|ads|banner|share|follow|social|sponsor|popup)(?:$|[-_\s."',:{\[])/i;
  const htmlTokens = [...html.matchAll(/(?:class|id)="([^"]+)"/g)].map(m => m[1]);
  for (const tok of htmlTokens) {
    assert(!forbidden.test(tok), 'Forbidden ad-block token in HTML class/id: ' + tok);
  }
  const cssClasses = [...css.matchAll(/\.([a-zA-Z0-9_-]+)/g)].map(m => m[1]);
  for (const cls of cssClasses) {
    assert(!forbidden.test(cls), 'Forbidden ad-block token in CSS class: .' + cls);
  }

  // JS 파일의 실제 코드가 gch-tour- 키를 건드리지 않는지 검사 (주석 제외)
  const jsFiles = fs.readdirSync(path.join(CLASS_DIR, 'js')).filter(f => f.endsWith('.js'));
  for (const f of jsFiles) {
    const src = fs.readFileSync(path.join(CLASS_DIR, 'js', f), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '');
    assert(!/gch-tour-/.test(src), f + ' must not touch gch-tour-* storage keys');
  }

  // 참조 상대 경로 존재 여부 확인
  const mustExist = [
    'assets/fonts/EliceDXNeolli-Medium.otf',
    'assets/fonts/EliceDXNeolli-Bold.otf',
    'assets/img/brand/school-crest.webp',
    'assets/img/brand/favicon.png',
    'tour/js/campus.js',
    'tour/img/games/cafe/shot.png',
    'tour/img/games/cafe/milk.png',
    'tour/img/games/cafe/cup-ice.png',
    'tour/img/games/cafe/drink-americano.png',
    'tour/img/games/cafe/drink-iced-latte.png'
  ];
  for (const rel of mustExist) {
    assert(fs.existsSync(path.join(ROOT, rel)), 'Missing referenced asset: ' + rel);
  }
  console.log('OK [1/5] Static hygiene, no-analytics, font license, ad-block tokens, asset paths');
})();

/* ---------- 2. LabCore (C07 시드 + C08 이력) 검사 ---------- */
(function checkCore() {
  assert.deepEqual(LabCore.normalizeSeed('20301'), { seed: '20301', adjusted: false });
  assert.equal(LabCore.normalizeSeed('0').adjusted, true);
  assert.equal(LabCore.normalizeSeed('-5').adjusted, true);
  assert.equal(LabCore.normalizeSeed('abc').adjusted, true);
  assert.equal(LabCore.normalizeSeed('123456789').adjusted, true);

  // 결정성 확인
  const r1 = LabCore.createRng('slip-erp', 1, '20301');
  const r2 = LabCore.createRng('slip-erp', 1, '20301');
  const r3 = LabCore.createRng('slip-erp', 1, '20302');
  const seq1 = Array.from({ length: 15 }, () => r1.int(1, 1000));
  const seq2 = Array.from({ length: 15 }, () => r2.int(1, 1000));
  const seq3 = Array.from({ length: 15 }, () => r3.int(1, 1000));
  assert.deepEqual(seq1, seq2, 'Same seed must produce identical RNG sequence');
  assert.notDeepEqual(seq1, seq3, 'Different seed must diverge');

  // 5회 제한 + 재도전 판별 + 투어 키 미접촉 확인
  const kv = new Map();
  const mockStorage = {
    getItem: k => (kv.has(k) ? kv.get(k) : null),
    setItem: (k, v) => {
      assert.equal(k, 'gch-lab-history-v1', 'Must only write gch-lab-history-v1');
      kv.set(k, String(v));
    },
    removeItem: k => kv.delete(k)
  };
  for (let i = 1; i <= 7; i++) {
    const res = LabCore.recordRun('slip-erp', { seed: String(20300 + i), ver: 1, score: 50 + i }, mockStorage);
    assert.equal(res.entry.retry, false);
  }
  assert.equal(LabCore.getHistory('slip-erp', mockStorage).length, 5, 'Must keep at most 5 runs');
  const retryRes = LabCore.recordRun('slip-erp', { seed: '20307', ver: 1, score: 90 }, mockStorage);
  assert.equal(retryRes.entry.retry, true, 'Repeated seed must be tagged retry=true');

  // 음수 원화 포맷 확인
  assert.equal(LabCore.won(-42500), '−42,500원');
  assert.equal(LabCore.won(42500), '42,500원');
  console.log('OK [2/5] LabCore PRNG determinism, seed validation, 5-run history isolation');
})();

/* ---------- 3. C03 전표 검수 데이터 무결성 + 편법 차단 (50시드) ---------- */
(function checkSlips() {
  const ds = global.LAB_SLIPS['slip-erp'];
  assert(ds && Array.isArray(ds.items), 'slip-erp dataset missing');

  const normals = ds.items.filter(i => i.verdict === 'pass');
  const errors = ds.items.filter(i => i.verdict === 'reject');
  assert(normals.length >= 14, 'Need at least 14 normal slips, got ' + normals.length);
  assert(errors.length >= 10, 'Need at least 10 error slips, got ' + errors.length);

  const ids = new Set();
  const slipNos = new Set();
  for (const it of ds.items) {
    assert(!ids.has(it.id), 'Duplicate item id: ' + it.id);
    assert(!slipNos.has(it.slipNo), 'Duplicate slipNo: ' + it.slipNo);
    ids.add(it.id);
    slipNos.add(it.slipNo);

    const dSum = SlipRules.sumLines(it.debit);
    const cSum = SlipRules.sumLines(it.credit);
    assert(dSum > 0 && cSum > 0, 'Amounts must be positive: ' + it.id);
    assert(Array.isArray(it.evidence) && it.evidence.length > 0, 'Evidence missing: ' + it.id);
    assert(it.concept && it.why, 'Concept and explanation required: ' + it.id);

    if (it.verdict === 'pass') {
      assert.equal(dSum, cSum, 'Normal slip must balance: ' + it.id);
      assert.equal(it.reason, null, 'Normal slip must have null reason: ' + it.id);
    } else {
      assert.equal(it.verdict, 'reject');
      assert(Object.prototype.hasOwnProperty.call(ds.reasons, it.reason), 'Unknown reason code: ' + it.reason);
      if (it.reason === 'balance') {
        assert.notEqual(dSum, cSum, 'Balance error slip must actually be unbalanced: ' + it.id);
      } else {
        assert.equal(dSum, cSum, 'Non-balance error slip should balance so reason is unambiguous: ' + it.id);
      }
      if (it.requiresFix) {
        assert.notEqual(it.fixAnswer, it.fixInit, 'Fix answer must differ from init: ' + it.id);
        assert.equal((it.fixAnswer - it.fixInit) % it.fixStep, 0, 'Fix must be reachable by step: ' + it.id);
        assert(it.fixAnswer >= it.fixMin && it.fixAnswer <= it.fixMax, 'Fix answer out of bounds: ' + it.id);
      }
    }
  }

  // 시드 재현성 + 50시드 편법 전략 검사
  const sA = SlipRules.buildSession(ds, '20301');
  const sB = SlipRules.buildSession(ds, '20301');
  assert.deepEqual(sA.items.map(i => i.id), sB.items.map(i => i.id), 'Slip session must be deterministic');

  const avg = arr => arr.reduce((a, b) => a + b, 0) / arr.length;
  const scores = { perfect: [], allPass: [], allRejectAmount: [], blindPerfect: [], wrongReason: [] };

  for (let seed = 20301; seed < 20351; seed++) {
    const sess = SlipRules.buildSession(ds, String(seed));
    assert.equal(sess.items.length, ds.count);
    assert(sess.errorCount >= ds.errors[0] && sess.errorCount <= ds.errors[1]);

    const reasonFreq = {};
    for (const it of sess.items) {
      if (it.verdict === 'reject') {
        reasonFreq[it.reason] = (reasonFreq[it.reason] || 0) + 1;
        assert(reasonFreq[it.reason] <= ds.maxSameReason, 'Exceeded maxSameReason');
      }
    }

    const perfDec = sess.items.map(it => ({
      verdict: it.verdict,
      reason: it.reason,
      fixValue: it.requiresFix ? it.fixAnswer : null,
      viewedEvidence: true
    }));
    const allPassDec = sess.items.map(() => ({ verdict: 'pass', reason: null, fixValue: null, viewedEvidence: true }));
    const allRejDec = sess.items.map(() => ({ verdict: 'reject', reason: 'amount', fixValue: null, viewedEvidence: true }));
    const blindPerfDec = sess.items.map(it => ({
      verdict: it.verdict,
      reason: it.reason,
      fixValue: it.requiresFix ? it.fixAnswer : null,
      viewedEvidence: false
    }));
    const wrongReasDec = sess.items.map(it => ({
      verdict: it.verdict,
      reason: it.verdict === 'reject' ? (it.reason === 'amount' ? 'account' : 'amount') : null,
      fixValue: null,
      viewedEvidence: true
    }));

    scores.perfect.push(SlipRules.summarizeSession(ds, sess.items, perfDec).score);
    scores.allPass.push(SlipRules.summarizeSession(ds, sess.items, allPassDec).score);
    scores.allRejectAmount.push(SlipRules.summarizeSession(ds, sess.items, allRejDec).score);
    scores.blindPerfect.push(SlipRules.summarizeSession(ds, sess.items, blindPerfDec).score);
    scores.wrongReason.push(SlipRules.summarizeSession(ds, sess.items, wrongReasDec).score);
  }

  assert.equal(avg(scores.perfect), 100, 'Perfect play must always score 100');
  assert(avg(scores.allPass) <= 20, 'All-pass exploit scored too high: ' + avg(scores.allPass));
  assert(avg(scores.allRejectAmount) <= 15, 'All-reject exploit scored too high: ' + avg(scores.allRejectAmount));
  assert(avg(scores.blindPerfect) <= 20, 'Blind guessing without opening evidence scored too high: ' + avg(scores.blindPerfect));
  assert(avg(scores.perfect) - avg(scores.wrongReason) >= 30, 'Wrong reason gap too narrow');

  console.log(
    `OK [3/5] C03 ERP slips (24 items, 50 seeds) — perfect:${avg(scores.perfect).toFixed(1)}, allPass:${avg(scores.allPass).toFixed(1)}, allReject:${avg(scores.allRejectAmount).toFixed(1)}, blind:${avg(scores.blindPerfect).toFixed(1)}, wrongReason:${avg(scores.wrongReason).toFixed(1)}`
  );
})();

/* ---------- 4. C02 카페 원가 검산 + 회계 등식 + 편법 차단 (50시드) ---------- */
(function checkCafe() {
  const cfg5 = global.LAB_CAFE['cafe-5days'];
  const cfg1 = global.LAB_CAFE['cafe-1day'];

  // 4-1. 교과 검산: 한계재료가 우유 → 원두로 이동하는 예시 (40,500원 → 42,500원)
  const testConfig = Object.assign({}, cfg1, {
    endValue: 1, // 재고 평가손실 제외하고 순수 당일 한계재료 손익 검산
    ingredients: {
      bean: Object.assign({}, cfg1.ingredients.bean, { pack: 900, packCost: 22500 }),
      milk: Object.assign({}, cfg1.ingredients.milk, { pack: 1000, packCost: 3000, wasteFeePerUnit: 0 }),
      cup: Object.assign({}, cfg1.ingredients.cup, { pack: 60, packCost: 6000 })
    }
  });
  const empty = CafeRules.createEmptyStock(testConfig.ingredients);
  const resMilk4 = CafeRules.simulateDay(empty, { bean: 1, milk: 4, cup: 1 }, ['latte', 'americano'], { americano: 30, latte: 25 }, testConfig, true);
  assert.deepEqual(resMilk4.sold, { latte: 20, americano: 30 });
  assert.equal(resMilk4.revenue, 170000);
  assert.equal(resMilk4.cogs, 39500);
  assert.equal(resMilk4.profit, 40500);
  assert.equal(resMilk4.limiting, 'milk');

  const resMilk5 = CafeRules.simulateDay(empty, { bean: 1, milk: 5, cup: 1 }, ['latte', 'americano'], { americano: 30, latte: 25 }, testConfig, true);
  assert.deepEqual(resMilk5.sold, { latte: 25, americano: 25 });
  assert.equal(resMilk5.revenue, 175000);
  assert.equal(resMilk5.cogs, 42500);
  assert.equal(resMilk5.profit, 42500);
  assert.equal(resMilk5.limiting, 'bean');

  // 4-2. 1일 입문 & 5일 심화 각각 50시드 결정성·회계등식·편법 차단 검증
  function runPolicy(cfg, seed, policyFn) {
    const scen = CafeRules.buildScenario(cfg, seed);
    let st = CafeRules.createEmptyStock(cfg.ingredients);
    const logs = [];
    for (let i = 0; i < cfg.days; i++) {
      const d = scen.days[i];
      const isLast = i === cfg.days - 1;
      const ord = policyFn(st, d, i, cfg);
      const res = CafeRules.simulateDay(st, ord, ['latte', 'americano'], d.demand, cfg, isLast);
      st = res.stockAfter;
      logs.push(res);
    }
    const sum = CafeRules.summarizeRun(cfg, scen, logs);
    // 회계 등식 검증: 총이익 === 총매출 − 총매입 + 기말비부패성재고×endValue − 폐기처리비 − 총고정비
    const totalDisposal = logs.reduce((s, l) => s + l.wasteFee, 0);
    const endBook = logs[logs.length - 1].endStockBookValue;
    const cashCheck = Math.round(sum.totalRevenue - sum.totalPurchase + endBook * cfg.endValue - totalDisposal - sum.totalFixed);
    assert(Math.abs(sum.totalProfit - cashCheck) <= 2, 'Accounting identity mismatch: ' + sum.totalProfit + ' vs ' + cashCheck);
    return sum;
  }

  function smartPolicy(st, dayData, idx, cfg) {
    const expA = Math.round((dayData.forecast.americano[0] + dayData.forecast.americano[1]) / 2);
    const expL = Math.round((dayData.forecast.latte[0] + dayData.forecast.latte[1]) / 2);
    const needBean = (expA + expL) * 18;
    const needMilk = expL * 200;
    const needCup = expA + expL;
    const haveBean = CafeRules.totalStockQty(st.bean);
    const haveMilk = CafeRules.totalStockQty(st.milk);
    const haveCup = CafeRules.totalStockQty(st.cup);
    const order = {
      bean: Math.min(cfg.ingredients.bean.maxOrder, Math.max(0, Math.ceil((needBean - haveBean) / cfg.ingredients.bean.pack))),
      milk: Math.min(cfg.ingredients.milk.maxOrder, Math.max(0, Math.ceil((needMilk - haveMilk) / cfg.ingredients.milk.pack))),
      cup: Math.min(cfg.ingredients.cup.maxOrder, Math.max(0, Math.ceil((needCup - haveCup) / cfg.ingredients.cup.pack)))
    };
    return order;
  }

  function maxPolicy(_st, _d, _i, cfg) {
    // 예산 한도(120,000원) 안에서 가능한 최대로 무지성 발주 (bean 4=50k + milk 10=30k + cup 4=20k = 100k <= 120k)
    return {
      bean: cfg.ingredients.bean.maxOrder,
      milk: cfg.ingredients.milk.maxOrder,
      cup: cfg.ingredients.cup.maxOrder
    };
  }

  const zeroPolicy = () => ({ bean: 0, milk: 0, cup: 0 });
  const milkOnlyPolicy = (_st, _d, _i, cfg) => ({ bean: 0, milk: cfg.ingredients.milk.maxOrder, cup: 0 });

  const avg = arr => arr.reduce((a, b) => a + b, 0) / arr.length;

  for (const cfg of [cfg1, cfg5]) {
    const scA = CafeRules.buildScenario(cfg, '20301');
    const scB = CafeRules.buildScenario(cfg, '20301');
    assert.deepEqual(scA.days.map(d => d.demand), scB.days.map(d => d.demand), 'Cafe scenario must be deterministic');

    const smartS = [], maxS = [], zeroS = [], milkOnlyS = [];
    for (let seed = 20301; seed < 20351; seed++) {
      smartS.push(runPolicy(cfg, String(seed), smartPolicy).score);
      maxS.push(runPolicy(cfg, String(seed), maxPolicy).score);
      zeroS.push(runPolicy(cfg, String(seed), zeroPolicy).score);
      milkOnlyS.push(runPolicy(cfg, String(seed), milkOnlyPolicy).score);
    }

    assert(avg(smartS) >= 75, cfg.id + ' smart policy too low: ' + avg(smartS));
    assert(avg(zeroS) === 0, cfg.id + ' zero policy must score 0');
    assert(avg(milkOnlyS) === 0, cfg.id + ' milk-only policy must score 0');
    assert(avg(smartS) - avg(maxS) >= 35, cfg.id + ' max-order dominance gap too small: smart=' + avg(smartS) + ', max=' + avg(maxS));

    console.log(
      `OK [4/5] C02 ${cfg.id} (50 seeds) — smart:${avg(smartS).toFixed(1)}, maxOrder:${avg(maxS).toFixed(1)}, zero:${avg(zeroS).toFixed(1)}`
    );
  }
})();

/* ---------- 5. 전체 DOM 인터랙션 E2E + 저장 차단 폴백 검사 (외부 의존성 0) ---------- */
(function checkDomE2E() {
  const vm = require('vm');

  function makeDom(urlStr, blockStorage) {
    class MockEl {
      constructor(tag) {
        this.tagName = String(tag).toUpperCase();
        this.children = [];
        this.parentNode = null;
        this.attributes = Object.create(null);
        this.style = {};
        this.listeners = Object.create(null);
        this.className = '';
        this.id = '';
        this.type = '';
        this.name = '';
        this.value = '';
        this.checked = false;
        this.disabled = false;
        this.hidden = false;
        this.readOnly = false;
        this.open = false;
        this.src = '';
        this.href = '';
        this._text = '';
        this.classList = {
          add: (...cls) => {
            const set = new Set(this.className.split(/\s+/).filter(Boolean));
            cls.forEach(c => set.add(c));
            this.className = [...set].join(' ');
          },
          contains: c => this.className.split(/\s+/).includes(c)
        };
      }
      get textContent() {
        if (this.children.length === 0) return this._text;
        return this._text + this.children.map(c => c.textContent).join('');
      }
      set textContent(v) {
        this._text = String(v == null ? '' : v);
        this.children = [];
      }
      append(...nodes) {
        for (const n of nodes) {
          if (n == null) continue;
          const child = typeof n === 'string' ? Object.assign(new MockEl('#text'), { _text: n }) : n;
          child.parentNode = this;
          this.children.push(child);
        }
      }
      replaceChildren(...nodes) {
        this.children = [];
        this._text = '';
        this.append(...nodes);
      }
      setAttribute(k, v) {
        this.attributes[k] = String(v);
        if (k === 'id') this.id = String(v);
        if (k === 'class') this.className = String(v);
      }
      getAttribute(k) { return this.attributes[k] ?? null; }
      addEventListener(ev, fn) {
        (this.listeners[ev] = this.listeners[ev] || []).push(fn);
      }
      dispatch(ev) {
        for (const fn of (this.listeners[ev] || [])) fn({ target: this, currentTarget: this });
      }
      click() {
        if (this.disabled) return;
        if (this.tagName === 'INPUT' && this.type === 'radio') {
          this.checked = true;
          this.dispatch('change');
        }
        this.dispatch('click');
      }
      focus() {}
      select() {}
      scrollIntoView() {}
      walk(fn) {
        fn(this);
        for (const c of this.children) c.walk(fn);
      }
      querySelectorAll(sel) {
        const out = [];
        const match = el => {
          if (sel.startsWith('.')) return el.className.split(/\s+/).includes(sel.slice(1));
          if (sel.startsWith('#')) return el.id === sel.slice(1);
          return el.tagName === sel.toUpperCase();
        };
        this.walk(el => { if (el !== this && match(el)) out.push(el); });
        return out;
      }
      querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
    }

    const rootEl = new MockEl('div'); rootEl.id = 'lab-root';
    const mainEl = new MockEl('main'); mainEl.id = 'lab-main'; mainEl.append(rootEl);
    const homeBtn = new MockEl('button'); homeBtn.id = 'lab-home-btn'; homeBtn.hidden = true;
    const liveEl = new MockEl('div'); liveEl.id = 'lab-live';
    const byId = { 'lab-root': rootEl, 'lab-main': mainEl, 'lab-home-btn': homeBtn, 'lab-live': liveEl };

    const kv = new Map();
    const storage = {
      getItem(k) {
        if (blockStorage) throw new Error('SecurityError');
        return kv.has(k) ? kv.get(k) : null;
      },
      setItem(k, v) {
        if (blockStorage) throw new Error('SecurityError');
        assert(!/^gch-tour-/.test(k), 'Unexpected write to tour key: ' + k);
        kv.set(k, String(v));
      },
      removeItem(k) {
        if (blockStorage) throw new Error('SecurityError');
        kv.delete(k);
      }
    };

    const loc = new URL(urlStr);
    const ctx = {
      console,
      URL,
      URLSearchParams,
      Date,
      Math,
      JSON,
      Number,
      String,
      Array,
      Object,
      Set,
      Map,
      RegExp,
      Boolean,
      setTimeout: fn => { fn(); return 1; },
      clearTimeout: () => {},
      localStorage: storage,
      navigator: { clipboard: null },
      location: {
        get href() { return loc.href; },
        get search() { return loc.search; }
      },
      history: {
        replaceState(_s, _t, nextHref) {
          const u = new URL(nextHref, loc.href);
          loc.href = u.href;
        }
      },
      document: {
        createElement: tag => new MockEl(tag),
        createTextNode: txt => Object.assign(new MockEl('#text'), { _text: String(txt) }),
        getElementById: id => byId[id] || null
      }
    };
    ctx.window = ctx;
    ctx.globalThis = ctx;

    const loadOrder = [
      path.join(ROOT, 'tour', 'js', 'campus.js'),
      path.join(CLASS_DIR, 'js', 'lab-core.js'),
      path.join(CLASS_DIR, 'data', 'slips-erp.js'),
      path.join(CLASS_DIR, 'js', 'slip-rules.js'),
      path.join(CLASS_DIR, 'js', 'slip-view.js'),
      path.join(CLASS_DIR, 'data', 'cafe.js'),
      path.join(CLASS_DIR, 'js', 'cafe-rules.js'),
      path.join(CLASS_DIR, 'js', 'cafe-view.js'),
      path.join(CLASS_DIR, 'js', 'lab-app.js')
    ];
    vm.createContext(ctx);
    for (const file of loadOrder) {
      vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
    }
    return { ctx, rootEl, homeBtn, kv, loc };
  }

  // 5-1. 허브 화면 + 교사 링크 생성기 + C03 10건 완주(2단계 정정 + 성찰 + 재도전 리마인더)
  const hub = makeDom('file:///C:/school/class/index.html', false);
  assert.equal(hub.homeBtn.hidden, true, 'Hub should hide back button');
  assert(hub.rootEl.textContent.includes('ERP 전표 검수대'), 'Hub should show ERP task');
  assert(hub.rootEl.textContent.includes('카페 원가·재고 경영 (5일 심화)'), 'Hub should show Cafe 5-day task');

  const slipEnv = makeDom('file:///C:/school/class/index.html?task=slip-erp&seed=20301', false);
  assert.equal(slipEnv.homeBtn.hidden, false);
  const startSlipBtn = slipEnv.rootEl.querySelectorAll('button').find(b => b.textContent.includes('전표 검수 시작하기'));
  assert(startSlipBtn, 'Slip start button missing');
  startSlipBtn.click();

  const expectedItems = SlipRules.buildSession(global.LAB_SLIPS['slip-erp'], '20301').items;
  let sawFixStep = false;
  for (let i = 0; i < expectedItems.length; i++) {
    const it = expectedItems[i];
    const evTabs = slipEnv.rootEl.querySelectorAll('.ev-tab');
    assert(evTabs.length > 0, 'Evidence tabs missing');
    evTabs[0].click();

    const passBtn = slipEnv.rootEl.querySelectorAll('button').find(b => b.textContent.includes('정상 승인'));
    const rejBtn = slipEnv.rootEl.querySelectorAll('button').find(b => b.textContent.includes('오류 반려'));
    const submitBtn = slipEnv.rootEl.querySelectorAll('button').find(b => b.textContent.trim() === '판정 확정');

    if (it.verdict === 'pass') {
      passBtn.click();
    } else {
      rejBtn.click();
      const radios = slipEnv.rootEl.querySelectorAll('input').filter(r => r.type === 'radio');
      const targetRadio = radios.find(r => r.value === it.reason);
      assert(targetRadio, 'Reason radio missing: ' + it.reason);
      targetRadio.click();
    }
    assert.equal(submitBtn.disabled, false);
    submitBtn.click();

    // 2단계 정정창이 뜨면 정확한 값으로 조정 후 확정
    const fixConfirm = slipEnv.rootEl.querySelectorAll('button').find(b => b.textContent.includes('정정 금액 확정'));
    if (fixConfirm) {
      sawFixStep = true;
      const diffSteps = (it.fixAnswer - it.fixInit) / it.fixStep;
      const stepBtn = slipEnv.rootEl.querySelectorAll('button').find(b => b.textContent === (diffSteps > 0 ? '+' : '−'));
      for (let s = 0; s < Math.abs(diffSteps); s++) stepBtn.click();
      fixConfirm.click();
    }

    const nextBtn = slipEnv.rootEl.querySelectorAll('button').find(b =>
      b.textContent.includes('다음 전표') || b.textContent.includes('최종 성찰')
    );
    assert(nextBtn && !nextBtn.hidden, 'Next button should be visible after finalizing slip ' + i);
    nextBtn.click();
  }
  assert(slipEnv.rootEl.textContent.includes('결과: 100점'), 'Perfect E2E slip run must show 100점');
  assert(slipEnv.kv.has('gch-lab-history-v1'), 'Must persist gch-lab-history-v1');
  assert(sawFixStep, 'Seed 20301 or slip E2E should exercise 2-step amount fix');

  // 다음 판 다짐 선택 → 같은 조건 다시 → 인트로 리마인더 노출 확인
  const goalRadio = slipEnv.rootEl.querySelectorAll('input').find(r => r.type === 'radio');
  assert(goalRadio, 'Next-run commitment radio missing');
  goalRadio.click();
  const retrySameBtn = slipEnv.rootEl.querySelectorAll('button').find(b => b.textContent === '같은 조건 다시');
  retrySameBtn.click();
  assert(slipEnv.rootEl.textContent.includes('지난번에 정한 이번 판 목표'), 'Reminder banner should appear on retry intro');

  // 5-2. C02 카페 5일 심화 E2E + 저장소 차단(SecurityError) 폴백 검사
  const cafeBlocked = makeDom('file:///C:/school/class/index.html?task=cafe-5days&seed=20301', true);
  const startCafeBtn = cafeBlocked.rootEl.querySelectorAll('button').find(b => b.textContent.includes('5일 매장 운영 시작하기'));
  assert(startCafeBtn, 'Cafe 5-day start button missing');
  startCafeBtn.click();

  for (let day = 0; day < 5; day++) {
    // 원두 +2, 우유 +5, 컵 +1 클릭
    const plusBtns = cafeBlocked.rootEl.querySelectorAll('button').filter(b => b.textContent === '+');
    assert.equal(plusBtns.length, 3, 'Three ingredient steppers expected');
    for (let k = 0; k < 2; k++) plusBtns[0].click();
    for (let k = 0; k < 5; k++) plusBtns[1].click();
    plusBtns[2].click();

    const toStrat = cafeBlocked.rootEl.querySelectorAll('button').find(b => b.textContent.includes('판매 우선순위'));
    toStrat.click();
    const settleBtn = cafeBlocked.rootEl.querySelectorAll('button').find(b => b.textContent.includes('영업 시작 및 정산'));
    settleBtn.click();
    const nextDayBtn = cafeBlocked.rootEl.querySelectorAll('button').find(b =>
      b.textContent.includes('일차 영업 시작') || b.textContent.includes('최종 경영 성적표')
    );
    assert(nextDayBtn, 'Next day or final result button missing on day ' + (day + 1));
    nextDayBtn.click();
  }
  assert(cafeBlocked.rootEl.textContent.includes('최종 영업이익:'), 'Final P&L summary missing');
  assert(cafeBlocked.rootEl.textContent.includes('이 창에서만 기록을 유지해요'), 'Blocked storage notice must appear');
  assert.equal(cafeBlocked.kv.size, 0, 'Blocked storage must not throw or write external keys');

  console.log('OK [5/5] Full DOM interactive E2E (Hub, C03 10-slip + 2-step fix + reminder, C02 5-day + blocked storage)');
})();

console.log('\nPASS: All class/ learning lab checks passed.');
