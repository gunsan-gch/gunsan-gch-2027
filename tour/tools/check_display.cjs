/* Run with node tour/tools/check_display.cjs. Uses the source game catalogues and no network. */
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');

class Node {
  constructor(tag) {
    this.tag = tag;
    this.children = [];
    this.controls = new Map();
    this.listeners = {};
    this.classList = { add() {}, remove() {}, toggle() {} };
    this.dataset = {};
    this.style = { setProperty(k, v) { this[k] = v; } };
  }
  append(...nodes) { this.children.push(...nodes); }
  before(value) { this.previous = value; }
  get childElementCount() { return this.children.length; }
  get firstElementChild() { return this.children[0]; }
  setAttribute(k, v) { this[k] = v; }
  removeAttribute(k) { delete this[k]; }
  querySelector(k) {
    if (!this.controls.has(k)) this.controls.set(k, new Node(k));
    return this.controls.get(k);
  }
  querySelectorAll() { return this.children; }
  replaceChildren(...nodes) { this.children = nodes; }
  addEventListener(k, fn) { this.listeners[k] = fn; }
  click() { if (!this.disabled) this.listeners.click(); }
  focus() {}
  all() { return [this, ...this.children.flatMap(c => c.all())]; }
  text() { return this.all().map(n => n.textContent).filter(Boolean).join(' '); }
}

const document = new Node('document');
document.createElement = tag => new Node(tag);
document.createTextNode = text => Object.assign(new Node('text'), { textContent: text });
const games = {}, stamps = {}, store = new Map();
let denied = false, time = 0, clockStarts = 0;
const context = vm.createContext({
  window: { TOUR_GAMES: games, tourGame: { stamps: () => stamps } },
  document, matchMedia: () => ({ matches: false }),
  requestAnimationFrame: () => 1, cancelAnimationFrame() {}, clearTimeout() {},
  setTimeout(fn, delay) { if (delay === 15000) clockStarts++; return 1; },
  performance: { now: () => time },
  localStorage: {
    getItem(key) { if (denied) throw Error(); return store.get(key) ?? null; },
    setItem(key, value) { if (denied) throw Error(); store.set(key, value); },
    removeItem(key) { if (denied) throw Error(); store.delete(key); }
  }
});
for (const file of ['game-ai','game-art','game-cafe','game-bakery','game-goods','game-press','festival-display']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', file + '.js'), 'utf8'), context, { filename: file });
}
const { render, keep, keepGoods, reset } = context.window.TourFestivalDisplay;
for (const dept of ['erp','marketing','fintech','cafe','unknown']) assert.equal(render(dept, {}), null);
assert.equal(games.ai.maxPoints, 6300);
assert.equal(games.cafe.maxPoints, 1500);
assert.equal(games.bakery.maxPoints, 3000);
assert.equal(games.press.maxPoints, 2400);

const actions = document.querySelector('#game-body .game-result-actions');
function run(id, dept) {
  const body = new Node('main'), rounds = [];
  games[id].dept = dept;
  const stop = games[id].start(body, {
    direct: true, announce() {}, reducedMotion: true,
    done(summary) {
      stamps[id] = { stars: summary.stars };
      document.listeners['tour:game-result']({ detail: { id } });
      rounds.push(summary);
    }
  });
  return { get: selector => body.querySelector('.' + id + '-' + selector), rounds, stop };
}

// Direct entry waits for the brief, then lets the player pick a real line, with or without the paint mission.
const ai = run('ai','marketing');
assert.equal(clockStarts, 0);
const chosen = [];
ai.get('read').click();
for (let i = 0; i < 3; i++) {
  assert.equal(clockStarts, i + 1);
  const choice = ai.get('choices').children[0];
  chosen.push(choice.textContent.slice(3));
  choice.click();
  ai.get('next').click();
}
assert.equal(ai.rounds.length, 1);
assert.ok(chosen.some(line => actions.previous.text().includes(line)));
ai.stop();
const art = run('art','marketing');
for (let i = 0; i < 3; i++) {
  art.get('paints').children[i].click();
  art.get('done').click();
}
assert.equal(art.rounds.length, 1);
const poster = actions.previous.children[0];
assert.ok(chosen.some(line => poster.text().includes(line)));
assert.equal(poster.style['--paint0'], 'rgb(255,0,0)');
assert.equal(poster.style['--paint1'], 'rgb(255,255,0)');
assert.equal(poster.style['--paint2'], 'rgb(40,110,200)');

keepGoods([3,4], [1,2,1]);
keepGoods([3], [3]);
const goods = render('marketing', {goods: {}}).text();
assert.match(goods, /아크릴 키링/);
assert.match(goods, /쿠션/);
assert.equal(goods.match(/납품/g).length, 3);
assert.equal(goods.match(/에코백/g).length, 1);
assert.doesNotMatch(render('marketing', {ai: {}}).text(), /굿즈/);

const cafe = run('cafe','cafe');
const recipes = {
  '아이스 아메리카노': [0,2,4,3], '따뜻한 카페라떼': [1,3,6], '아이스 바닐라라떼': [0,7,2,5,3],
  '따뜻한 아메리카노': [1,4,3], '아이스 카페라떼': [0,2,5,3], '딸기라떼': [0,2,8,5], '따뜻한 바닐라라떼': [1,7,3,6]
};
const drinks = [];
time += 60000;
for (let i = 0; i < 3; i++) {
  const drink = Object.keys(recipes).find(name => cafe.get('order').textContent.includes(name));
  drinks.push(drink);
  for (const index of recipes[drink]) cafe.get('tray').children[index].click();
  cafe.get('serve').click();
  cafe.get('serve').click();
}
assert.equal(cafe.rounds[0].points, 1500);
assert.equal(new Set(drinks).size, 3);
assert.ok(drinks.every(drink => actions.previous.text().includes(drink)));
cafe.stop();
keep('bakery', 'bread-perfect');
assert.match(render('cafe', {cafe:{}, bakery:{}}).text(), /오늘의 세트/);
keep('bakery', 'bread-raw');
assert.doesNotMatch(render('cafe', {cafe:{}, bakery:{}}).text(), /오늘의 세트/);
keep('cashier', 3200);
keep('logistics', 'ABA');
const ledger = render('erp', {cashier:{}, logistics:{}});
assert.match(ledger.text(), /3,200원/);
assert.match(ledger.text(), /음료 1개 A부스 컵 1개 B부스 빵 1개 A부스/);
keep('closing', 40);
assert.match(render('fintech', {closing:{}}).text(), /40만 원/);
assert.doesNotMatch(render('fintech', {phishing:{}}).text(), /40만 원/);

for (const dept of ['erp','marketing','cafe','fintech']) {
  const board = render(dept, {ai:{},art:{},goods:{},cafe:{},bakery:{},phishing:{},reconcile:{},cashier:{},logistics:{}});
  for (const img of board.all().filter(n => n.tag === 'img')) assert.ok(fs.existsSync(path.join(root, img.src.split('?')[0])), img.src);
}
document.listeners['tour:stamps-reset']();
assert.equal(store.size, 0);
assert.doesNotMatch(render('cafe', {cafe:{}}).text(), /아메리카노|라떼/);
keep('cafe', ['../other',99,{}]);
keep('art', [[1,2,3],[123,45,67],[1,255,'url(bad)']]);
keep('ai', [0, 'constructor']);
assert.doesNotMatch(render('marketing', {ai:{},art:{}}).text(), /url\(|constructor/);
assert.doesNotMatch(render('cafe', {cafe:{}}).text(), /other/);
reset();
denied = true;
keep('closing', 17);
assert.match(render('fintech', {closing:{}}).text(), /17만 원/);
reset();
assert.doesNotMatch(render('fintech', {closing:{}}).text(), /17만 원/);
console.log('부스 4곳 진열대·광고 문구와 직접 섞은 색·음료와 빵·굿즈·도장 연동·저장 예외·초기화 검사 통과');
