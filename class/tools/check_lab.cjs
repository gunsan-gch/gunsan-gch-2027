#!/usr/bin/env node
/* =========================================================================
   군산여상 경영·금융 미니게임(class/) 자동 검증기 — class/tools/check_lab.cjs
   1) 정책·격리 검증 (noindex, GA4/네이버 미탑재, 쿠키런 미사용, 애드블록 금칙어, 투어 키 미접촉, 자산 존재)
   2) LabCore 시드 결정성·5판 상한·재도전 태그 검증
   3) 수상한 영수증 잡아라!(18장, 50시드) 무결성 + 편법 차단 검증
   4) 3일 카페 사장님 도전(50시드) 교과 검산 + 회계 등식 + 편법 차단 검증
   5) 가상 DOM E2E (허브·영수증 6장 완주+정정+리마인더·카페 3일 완주+저장 차단 폴백)
   ========================================================================= */
'use strict';

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..', '..');
const CLASS_DIR = path.join(ROOT, 'class');

const LabCore = require(path.join(CLASS_DIR, 'js', 'lab-core.js'));
global.LabCore = LabCore;
require(path.join(CLASS_DIR, 'data', 'slips-erp.js'));
require(path.join(CLASS_DIR, 'data', 'cafe.js'));
const SlipRules = require(path.join(CLASS_DIR, 'js', 'slip-rules.js'));
const CafeRules = require(path.join(CLASS_DIR, 'js', 'cafe-rules.js'));

/* ---------- 1. 정책·격리·정적 위생 ---------- */
(function checkStaticHygiene() {
  const html = fs.readFileSync(path.join(CLASS_DIR, 'index.html'), 'utf8');
  const css = fs.readFileSync(path.join(CLASS_DIR, 'css', 'lab.css'), 'utf8');

  assert(/noindex/i.test(html), 'class/index.html must include noindex');
  assert(!/googletagmanager|gtag|wcslog|naver/i.test(html), 'class/index.html must not load GA4 or Naver analytics');
  assert(!/CookieRun|assets\/css\/style\.css/i.test(html + '\n' + css), 'class/ must not load CookieRun or root style.css');
  assert(/EliceDXNeolli-Medium\.otf/.test(css) && /EliceDXNeolli-Bold\.otf/.test(css), 'lab.css must declare Elice DX Neolli');

  const forbidden = /(?:^|[-_\s."'#])(ad|ads|banner|share|follow|social|sponsor|popup)(?:$|[-_\s."',:{\[])/i;
  for (const m of html.matchAll(/(?:class|id)="([^"]+)"/g)) {
    assert(!forbidden.test(m[1]), 'Forbidden ad-block token in HTML: ' + m[1]);
  }
  for (const m of css.matchAll(/\.([a-zA-Z0-9_-]+)/g)) {
    assert(!forbidden.test(m[1]), 'Forbidden ad-block token in CSS: .' + m[1]);
  }

  for (const f of fs.readdirSync(path.join(CLASS_DIR, 'js')).filter(x => x.endsWith('.js'))) {
    const src = fs.readFileSync(path.join(CLASS_DIR, 'js', f), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/[^\n]*/g, '');
    assert(!/gch-tour-/.test(src), f + ' must not touch gch-tour-* keys');
  }

  const mustExist = [
    'assets/fonts/EliceDXNeolli-Medium.otf',
    'assets/fonts/EliceDXNeolli-Bold.otf',
    'assets/img/brand/school-crest.webp',
    'assets/img/brand/favicon.png',
    'tour/js/campus.js',
    'tour/img/npcs/portraits/yuna.png',
    'tour/img/games/finance/detective.png',
    'tour/img/games/finance/bill-10000.png',
    'tour/img/games/ai/ai-bot.png',
    'tour/img/games/cafe/counter-bg.webp',
    'tour/img/games/cafe/customer-1.png',
    'tour/img/games/cafe/customer-2.png',
    'tour/img/games/cafe/customer-3.png',
    'tour/img/games/cafe/shot.png',
    'tour/img/games/cafe/strawberry.png',
    'tour/img/games/cafe/drink-americano.png',
    'tour/img/games/cafe/drink-strawberry-latte.png'
  ];
  for (const rel of mustExist) {
    assert(fs.existsSync(path.join(ROOT, rel)), 'Missing referenced asset: ' + rel);
  }
  console.log('OK [1/5] Static hygiene, no-analytics, font license, ad-block tokens, all pixel assets');
})();

/* ---------- 2. LabCore ---------- */
(function checkCore() {
  assert.deepEqual(LabCore.normalizeSeed('20301'), { seed: '20301', adjusted: false });
  assert.equal(LabCore.normalizeSeed('0').adjusted, true);
  assert.equal(LabCore.normalizeSeed('abc').adjusted, true);

  const r1 = LabCore.createRng('cafe-boss', 2, '20301');
  const r2 = LabCore.createRng('cafe-boss', 2, '20301');
  const r3 = LabCore.createRng('cafe-boss', 2, '20302');
  const s1 = Array.from({ length: 12 }, () => r1.int(1, 100));
  const s2 = Array.from({ length: 12 }, () => r2.int(1, 100));
  const s3 = Array.from({ length: 12 }, () => r3.int(1, 100));
  assert.deepEqual(s1, s2);
  assert.notDeepEqual(s1, s3);

  const kv = new Map();
  const mockStorage = {
    getItem: k => (kv.has(k) ? kv.get(k) : null),
    setItem: (k, v) => { assert.equal(k, 'gch-lab-history-v1'); kv.set(k, String(v)); },
    removeItem: k => kv.delete(k)
  };
  for (let i = 1; i <= 7; i++) {
    const res = LabCore.recordRun('cafe-boss', { seed: String(20300 + i), ver: 2, score: 40 + i * 5 }, mockStorage);
    assert.equal(res.entry.retry, false);
  }
  assert.equal(LabCore.getHistory('cafe-boss', mockStorage).length, 5);
  assert.equal(LabCore.recordRun('cafe-boss', { seed: '20307', ver: 2, score: 95 }, mockStorage).entry.retry, true);
  assert.equal(LabCore.won(-12000), '−12,000원');
  console.log('OK [2/5] LabCore PRNG determinism, seed validation, 5-run history isolation');
})();

/* ---------- 3. 수상한 영수증 잡아라! (18장, 50시드) ---------- */
(function checkSlips() {
  const ds = global.LAB_SLIPS['slip-erp'];
  const normals = ds.items.filter(i => i.verdict === 'pass');
  const errors = ds.items.filter(i => i.verdict === 'reject');
  assert(normals.length >= 10, 'Need >= 10 normal items');
  assert(errors.length >= 8, 'Need >= 8 suspicious items');

  const ids = new Set();
  for (const it of ds.items) {
    assert(!ids.has(it.id), 'Duplicate id: ' + it.id);
    ids.add(it.id);
    assert(it.what && it.amount > 0 && it.category && it.receiptTitle && Array.isArray(it.receiptLines) && it.receiptLines.length > 0);
    if (it.verdict === 'pass') assert.equal(it.reason, null);
    else {
      assert(Object.prototype.hasOwnProperty.call(ds.reasons, it.reason), 'Invalid reason: ' + it.reason);
      if (it.requiresFix) {
        assert.notEqual(it.fixAnswer, it.fixInit);
        assert.equal((it.fixAnswer - it.fixInit) % it.fixStep, 0);
        assert(it.fixAnswer >= it.fixMin && it.fixAnswer <= it.fixMax);
      }
    }
  }

  const sA = SlipRules.buildSession(ds, '20301');
  const sB = SlipRules.buildSession(ds, '20301');
  assert.deepEqual(sA.items.map(i => i.id), sB.items.map(i => i.id));

  const avg = arr => arr.reduce((a, b) => a + b, 0) / arr.length;
  const scores = { perfect: [], allPass: [], allReject: [], blind: [], wrongReason: [] };
  for (let seed = 20301; seed < 20351; seed++) {
    const sess = SlipRules.buildSession(ds, String(seed));
    assert.equal(sess.items.length, ds.count);
    assert(sess.errorCount >= ds.errors[0] && sess.errorCount <= ds.errors[1]);

    scores.perfect.push(SlipRules.summarizeSession(ds, sess.items, sess.items.map(it => ({
      verdict: it.verdict, reason: it.reason, fixValue: it.requiresFix ? it.fixAnswer : null, viewedEvidence: true
    }))).score);
    scores.allPass.push(SlipRules.summarizeSession(ds, sess.items, sess.items.map(() => ({
      verdict: 'pass', reason: null, fixValue: null, viewedEvidence: true
    }))).score);
    scores.allReject.push(SlipRules.summarizeSession(ds, sess.items, sess.items.map(() => ({
      verdict: 'reject', reason: 'amount', fixValue: null, viewedEvidence: true
    }))).score);
    scores.blind.push(SlipRules.summarizeSession(ds, sess.items, sess.items.map(it => ({
      verdict: it.verdict, reason: it.reason, fixValue: it.requiresFix ? it.fixAnswer : null, viewedEvidence: false
    }))).score);
    scores.wrongReason.push(SlipRules.summarizeSession(ds, sess.items, sess.items.map(it => ({
      verdict: it.verdict, reason: it.verdict === 'reject' ? (it.reason === 'amount' ? 'missing' : 'amount') : null,
      fixValue: null, viewedEvidence: true
    }))).score);
  }

  assert.equal(avg(scores.perfect), 100);
  assert(avg(scores.allPass) <= 20, 'allPass too high: ' + avg(scores.allPass));
  assert(avg(scores.allReject) <= 15, 'allReject too high: ' + avg(scores.allReject));
  assert.equal(avg(scores.blind), 0, 'blind must be 0');
  assert(avg(scores.perfect) - avg(scores.wrongReason) >= 30);

  console.log(
    `OK [3/5] Receipt Detective (18 items, 50 seeds) — perfect:${avg(scores.perfect).toFixed(1)}, allPass:${avg(scores.allPass).toFixed(1)}, allReject:${avg(scores.allReject).toFixed(1)}, blind:${avg(scores.blind).toFixed(1)}, wrongReason:${avg(scores.wrongReason).toFixed(1)}`
  );
})();

/* ---------- 4. 3일 카페 사장님 도전 (50시드) ---------- */
(function checkCafe() {
  const cfg = global.LAB_CAFE['cafe-boss'];

  // 한계재료 이동 검산: 수요 아메리카노 12, 라떼 10, 원두 18개, 월세 20,000원, 라떼 먼저 판매
  const empty = CafeRules.createEmptyStock(cfg.ingredients);
  // 딸기우유 8개 → 라떼 8잔(이익 20,000) + 아메리카노 10잔(이익 20,000) − 월세 20,000 = 20,000원 (병목: milk)
  const r1 = CafeRules.simulateDay(empty, { bean: 18, milk: 8 }, ['latte', 'americano'], { americano: 12, latte: 10 }, cfg, true);
  assert.deepEqual(r1.sold, { latte: 8, americano: 10 });
  assert.equal(r1.profit, 20000);
  assert.equal(r1.limiting, 'milk');
  // 딸기우유 10개 → 라떼 10잔(이익 25,000) + 아메리카노 8잔(이익 16,000) − 월세 20,000 = 21,000원 (병목: bean)
  const r2 = CafeRules.simulateDay(empty, { bean: 18, milk: 10 }, ['latte', 'americano'], { americano: 12, latte: 10 }, cfg, true);
  assert.deepEqual(r2.sold, { latte: 10, americano: 8 });
  assert.equal(r2.profit, 21000);
  assert.equal(r2.limiting, 'bean');

  const scA = CafeRules.buildScenario(cfg, '20301');
  const scB = CafeRules.buildScenario(cfg, '20301');
  assert.deepEqual(scA.days.map(d => d.demand), scB.days.map(d => d.demand));

  function runPolicy(seed, policyFn) {
    const scen = CafeRules.buildScenario(cfg, seed);
    let st = CafeRules.createEmptyStock(cfg.ingredients);
    const logs = [];
    for (let i = 0; i < cfg.days; i++) {
      const d = scen.days[i];
      const ord = policyFn(st, d, i);
      const res = CafeRules.simulateDay(st, ord, ['latte', 'americano'], d.demand, cfg, i === cfg.days - 1);
      st = res.stockAfter;
      logs.push(res);
    }
    const sum = CafeRules.summarizeRun(cfg, scen, logs);
    const totalDisposal = logs.reduce((s, l) => s + l.wasteFee, 0);
    const endBook = logs[logs.length - 1].endStockBookValue;
    const cashCheck = Math.round(sum.totalRevenue - sum.totalPurchase + endBook * cfg.endValue - totalDisposal - sum.totalFixed);
    assert(Math.abs(sum.totalProfit - cashCheck) <= 2, 'Accounting identity mismatch: ' + sum.totalProfit + ' vs ' + cashCheck);
    return sum;
  }

  function smartPolicy(st, dayData) {
    const expA = Math.round((dayData.forecast.americano[0] + dayData.forecast.americano[1]) / 2);
    const expL = Math.round((dayData.forecast.latte[0] + dayData.forecast.latte[1]) / 2);
    const haveB = CafeRules.totalStockQty(st.bean);
    const haveM = CafeRules.totalStockQty(st.milk);
    return {
      bean: Math.min(cfg.ingredients.bean.maxOrder, Math.max(0, expA + expL - haveB)),
      milk: Math.min(cfg.ingredients.milk.maxOrder, Math.max(0, expL - haveM))
    };
  }
  const maxPolicy = () => ({ bean: cfg.ingredients.bean.maxOrder, milk: cfg.ingredients.milk.maxOrder });
  const zeroPolicy = () => ({ bean: 0, milk: 0 });
  const beanOnlyPolicy = () => ({ bean: 20, milk: 0 });

  const avg = arr => arr.reduce((a, b) => a + b, 0) / arr.length;
  const smartS = [], maxS = [], zeroS = [], beanOnlyS = [];
  for (let seed = 20301; seed < 20351; seed++) {
    smartS.push(runPolicy(String(seed), smartPolicy).score);
    maxS.push(runPolicy(String(seed), maxPolicy).score);
    zeroS.push(runPolicy(String(seed), zeroPolicy).score);
    beanOnlyS.push(runPolicy(String(seed), beanOnlyPolicy).score);
  }
  assert(avg(smartS) >= 80, 'smart policy too low: ' + avg(smartS));
  assert(avg(maxS) <= 20, 'max policy too high: ' + avg(maxS));
  assert.equal(avg(zeroS), 0);
  assert(avg(smartS) - avg(beanOnlyS) >= 50, 'bean-only gap too small');

  console.log(
    `OK [4/5] 3-Day Cafe Boss (50 seeds) — smart:${avg(smartS).toFixed(1)}, maxOrder:${avg(maxS).toFixed(1)}, beanOnly:${avg(beanOnlyS).toFixed(1)}, zero:${avg(zeroS).toFixed(1)}`
  );
})();

/* ---------- 5. 전체 DOM E2E + URL 별칭 호환 + 저장소 차단 폴백 ---------- */
(function checkDomE2E() {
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
        return this.children.length === 0 ? this._text : this._text + this.children.map(c => c.textContent).join('');
      }
      set textContent(v) { this._text = String(v == null ? '' : v); this.children = []; }
      append(...nodes) {
        for (const n of nodes) {
          if (n == null) continue;
          const child = typeof n === 'string' ? Object.assign(new MockEl('#text'), { _text: n }) : n;
          child.parentNode = this;
          this.children.push(child);
        }
      }
      replaceChildren(...nodes) { this.children = []; this._text = ''; this.append(...nodes); }
      setAttribute(k, v) { this.attributes[k] = String(v); if (k === 'id') this.id = String(v); if (k === 'class') this.className = String(v); }
      getAttribute(k) { return this.attributes[k] ?? null; }
      addEventListener(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); }
      dispatch(ev) { for (const fn of (this.listeners[ev] || [])) fn({ target: this, currentTarget: this }); }
      click() {
        if (this.disabled) return;
        if (this.tagName === 'INPUT' && this.type === 'radio') { this.checked = true; this.dispatch('change'); }
        this.dispatch('click');
      }
      focus() {}
      select() {}
      scrollIntoView() {}
      walk(fn) { fn(this); for (const c of this.children) c.walk(fn); }
      querySelectorAll(sel) {
        const out = [];
        const match = el => sel.startsWith('.') ? el.className.split(/\s+/).includes(sel.slice(1))
          : sel.startsWith('#') ? el.id === sel.slice(1) : el.tagName === sel.toUpperCase();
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
      getItem(k) { if (blockStorage) throw new Error('SecurityError'); return kv.has(k) ? kv.get(k) : null; },
      setItem(k, v) { if (blockStorage) throw new Error('SecurityError'); assert(!/^gch-tour-/.test(k)); kv.set(k, String(v)); },
      removeItem(k) { if (blockStorage) throw new Error('SecurityError'); kv.delete(k); }
    };

    const loc = new URL(urlStr);
    const ctx = {
      console, URL, URLSearchParams, Date, Math, JSON, Number, String, Array, Object, Set, Map, RegExp, Boolean,
      setTimeout: fn => { fn(); return 1; }, clearTimeout: () => {},
      localStorage: storage, navigator: { clipboard: null },
      location: { get href() { return loc.href; }, get search() { return loc.search; } },
      history: { replaceState(_s, _t, h) { loc.href = new URL(h, loc.href).href; } },
      document: {
        createElement: tag => new MockEl(tag),
        createTextNode: txt => Object.assign(new MockEl('#text'), { _text: String(txt) }),
        getElementById: id => byId[id] || null
      }
    };
    ctx.window = ctx; ctx.globalThis = ctx;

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
    for (const file of loadOrder) vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: file });
    return { ctx, rootEl, homeBtn, kv, loc };
  }

  // 5-1. 허브 + 영수증 6장 바로 시작 완주 + 리마인더
  const hub = makeDom('file:///C:/school/class/index.html', false);
  assert(hub.rootEl.textContent.includes('3일 카페 사장님 도전'));
  assert(hub.rootEl.textContent.includes('수상한 영수증 잡아라!'));

  const slipEnv = makeDom('file:///C:/school/class/index.html?task=slip-erp&seed=20301', false);
  const expectedItems = SlipRules.buildSession(global.LAB_SLIPS['slip-erp'], '20301').items;
  for (let i = 0; i < expectedItems.length; i++) {
    const it = expectedItems[i];
    const openRec = slipEnv.rootEl.querySelector('.receipt-reveal-btn');
    assert(openRec, 'Receipt reveal button missing on card ' + i);
    openRec.click();

    const passBtn = slipEnv.rootEl.querySelectorAll('button').find(b => b.textContent.includes('이상 없음'));
    const rejBtn = slipEnv.rootEl.querySelectorAll('button').find(b => b.textContent.includes('수상해요'));
    const submitBtn = slipEnv.rootEl.querySelectorAll('button').find(b => b.textContent.includes('판정 확정'));

    if (it.verdict === 'pass') passBtn.click();
    else {
      rejBtn.click();
      const targetRadio = slipEnv.rootEl.querySelectorAll('input').find(r => r.type === 'radio' && r.value === it.reason);
      targetRadio.click();
    }
    submitBtn.click();

    const fixConfirm = slipEnv.rootEl.querySelectorAll('button').find(b => b.textContent.includes('정정 도장'));
    if (fixConfirm) {
      const diffSteps = (it.fixAnswer - it.fixInit) / it.fixStep;
      const stepBtn = slipEnv.rootEl.querySelectorAll('button').find(b => b.textContent === (diffSteps > 0 ? '+' : '−'));
      for (let s = 0; s < Math.abs(diffSteps); s++) stepBtn.click();
      fixConfirm.click();
    }

    const nextBtn = slipEnv.rootEl.querySelectorAll('button').find(b =>
      b.textContent.includes('다음 영수증') || b.textContent.includes('탐정 결과')
    );
    assert(nextBtn && !nextBtn.hidden);
    nextBtn.click();
  }
  assert(slipEnv.rootEl.textContent.includes('탐정 점수: 100점'));
  assert(slipEnv.kv.has('gch-lab-history-v1'));

  // 5-2. 기존 URL 별칭(?task=cafe-1day) + 3일 카페 완주 + 저장소 차단 폴백
  const cafeBlocked = makeDom('file:///C:/school/class/index.html?task=cafe-1day&seed=20301', true);
  assert(cafeBlocked.loc.search.includes('task=cafe-boss'), 'Old cafe-1day URL should redirect cleanly to cafe-boss');
  for (let day = 0; day < 3; day++) {
    const p5Btns = cafeBlocked.rootEl.querySelectorAll('button').filter(b => b.textContent === '+5');
    assert.equal(p5Btns.length, 2, 'Two +5 fast buttons (bean & milk)');
    for (let k = 0; k < 3; k++) p5Btns[0].click(); // bean 15
    for (let k = 0; k < 2; k++) p5Btns[1].click(); // milk 10
    const openShop = cafeBlocked.rootEl.querySelectorAll('button').find(b => b.textContent.includes('가게 문 열기'));
    openShop.click();
    const nextDay = cafeBlocked.rootEl.querySelectorAll('button').find(b =>
      b.textContent.includes('장사 준비하기') || b.textContent.includes('최종 성적표')
    );
    assert(nextDay);
    nextDay.click();
  }
  assert(cafeBlocked.rootEl.textContent.includes('3일 동안 번 순수익:'));
  assert(cafeBlocked.rootEl.textContent.includes('이 창에서만 기록을 유지해요'));
  assert.equal(cafeBlocked.kv.size, 0);

  console.log('OK [5/5] Full DOM interactive E2E (Hub, Receipt 6-card + fix, Cafe 3-day + alias + blocked storage)');
})();

console.log('\nPASS: All class/ mini-game checks passed.');
