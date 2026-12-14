// node tour/tools/check_cashier.cjs — 액면가, 영수증, 점수와 시간 검증. 별도 패키지 없음.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../js/game-cashier.js'), 'utf8');
const num = node => Number(node.textContent.replace(/\D/g, ''));
const won = n => n.toLocaleString('ko-KR') + '원';

function open(seed, brokenChance = 1, buddy = false) {
  const timers = new Map(), frames = new Map(), nodes = new Map(), results = [], sales = [];
  let serial = 0, now = 0;
  class Element extends EventTarget {
    children = [];
    dataset = {};
    style = { setProperty() {} };
    classes = new Set();
    classList = {
      add: key => this.classes.add(key), remove: key => this.classes.delete(key),
      toggle: (key, value) => value ? this.classes.add(key) : this.classes.delete(key)
    };
    setAttribute() {}
    append(...args) { this.children.push(...args); }
    replaceChildren(...args) { this.children = args; }
    contains(node) { return !!node; }
    focus() { document.activeElement = this; }
    click() { if (!this.disabled) { this.focus(); this.dispatchEvent(new Event('click')); } }
  }
  const document = new Element(), root = new Element();
  const $ = key => {
    if (!nodes.has(key)) nodes.set(key, new Element());
    return nodes.get(key);
  };
  root.querySelector = $;
  document.createElement = () => new Element();
  const env = {
    window: { TourFestivalDisplay: { keep: (...args) => sales.push(args) } }, document,
    performance: { now: () => now },
    requestAnimationFrame: fn => { frames.set(++serial, fn); return serial; },
    cancelAnimationFrame: id => frames.delete(id),
    setTimeout: (fn, ms) => { timers.set(++serial, { fn, at: now + ms }); return serial; },
    clearTimeout: id => timers.delete(id)
  };
  vm.runInNewContext(source, env);
  const game = env.window.TOUR_GAMES.cashier;
  game.seed = seed; game.brokenChance = brokenChance;
  const close = game.start(root, { buddy, reducedMotion: true, announce() {}, done: result => results.push(result) });
  const keys = str => {
    for (const ch of str) {
      const key = ch === '+' ? 'Enter' : ch === '-' ? 'Backspace' : ch;
      document.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }), { key }));
    }
  };
  const hide = value => { document.hidden = value; document.dispatchEvent(new Event('visibilitychange')); };
  const wait = ms => { now += ms; };
  const left = () => Math.max(0, ...[...timers.values()].map(t => t.at - now));
  const idle = () => assert.equal(timers.size + frames.size, 0);
  const start = () => {
    $('.cashier-start').click();
    assert.equal(left(), buddy ? 70000 : 60000);
    assert.equal(frames.size, 1);
  };
  const finish = () => {
    const queued = [...frames.values()];
    wait(left());
    for (const task of [...timers.values()]) task.fn();
    for (const fn of queued) fn(now); // 타이머와 마지막 화면 갱신이 겹쳐도 결과는 한 번
    idle();
  };
  return { $, keys, close, start, hide, wait, left, idle, finish, results, sales };
}

{
  const g = open('첫 판'), { $, keys } = g;
  g.wait(180000); g.idle();
  g.start(); keys('4+');
  assert.equal(num($('.cashier-change')), 0);
  g.wait(2000); g.hide(true); g.idle();
  g.wait(75000); keys('2+');
  $('.till-resume').click(); g.idle();
  g.hide(false); $('.till-resume').click();
  assert.equal(g.left(), 58000);
  assert.equal(num($('.cashier-count')), 0);
  g.finish();
  assert.deepEqual(g.results, []); assert.deepEqual(g.sales, []);
  g.start(); keys('3+');
  assert.match($('.till-help').textContent, /400원 부족/);
  assert.equal(g.left(), 57000);
  keys('++'); assert.equal(g.left(), 57000, '수정 전 중복 벌점 방지');
  keys('3333+');
  assert.equal(num($('.cashier-count')), 1);
  keys('33+23+');
  assert.equal(g.left(), 58000);
  assert.equal(num($('.till-score')), 330);
  assert.equal($('.till-burst').hidden, false);
  g.close(); g.idle();
  $('.cashier-start').click(); keys('3+'); g.hide(true); g.idle();
  assert.equal(g.results.length, 0);
}

function play(seed, count, slips = 0, brokenChance = 1) {
  const g = open(seed, brokenChance), { $, keys } = g;
  g.start();
  for (let i = 0; i < slips; i++) keys('1+-');
  let sales = 0, received = 0, tips = 0;
  const orders = [];
  for (let i = 0; i < count; i++) {
    const prices = [...$('.till-items').children].map(row => num(row.children[2]));
    const total = prices.reduce((a,b) => a + b, 0), paid = num($('.cashier-paid'));
    orders.push([paid, ...prices]);
    assert.equal(num($('.cashier-count')), i);
    assert.equal($('.cashier-money').children[3].hidden, i < 6);
    if (i < 6) { assert.equal(prices.length, i < 3 ? 1 : 2); assert.ok(paid <= 5000); }
    else assert.ok([2, 3].includes(prices.length));
    assert.equal(paid, [1000, 2000, 3000, 5000, 10000].find(v => v > total));
    if (i < 3) assert.equal(paid - total, [500, 200, 600][i]);
    const broken = $('.cashier-total').textContent === '직접 계산';
    if (i < 3 || !brokenChance) assert.equal(broken, false);
    else if (brokenChance === 1) assert.equal(broken, true);
    if (!broken) assert.equal(num($('.cashier-total')), total);
    let left = paid - total;
    for (const [value,key] of [[5000,'4'], [1000,'1'], [500,'2'], [100,'3']]) {
      while (left >= value) { keys(key); left -= value; }
    }
    assert.equal(num($('.cashier-change')), paid - total);
    keys('+');
    assert.equal(g.left(), 60000 - slips * 3000 + Math.max(0, i - 1) * 1000);
    sales += total; received += paid;
    if (broken) tips += 500;
  }
  g.finish();
  assert.equal(g.results.length, 1);
  const { extra, points, stars } = g.results[0];
  assert.equal(points, Math.max(0, count * 120 - slips * 30));
  assert.equal(stars, Math.max(1, (count >= 10 ? 3 : count >= 6 ? 2 : 1) - (slips >= 4 ? 1 : 0)));
  assert.deepEqual(g.sales, [['cashier', sales]]);
  assert.equal(extra.children[1].textContent, `받은 돈 ${won(received)} − 거스름돈 ${won(received - sales)} = 매출 ${won(sales)}`);
  assert.ok(extra.children[2].textContent.includes('팁 ' + won(tips)));
  g.close(); g.idle();
  return orders;
}
for (const served of [1, 5, 6, 9, 10, 12]) {
  for (const slips of [0, 3, 4]) play(served, served, slips, slips === 3 ? 0 : 1);
}
const sequence = play('장부', 40, 0, .2);
assert.deepEqual(sequence, play('장부', 40, 0, .2));
assert.ok(sequence.some(([paid]) => paid === 10000));
assert.ok(sequence.some(order => order.length === 4));
for (const [art,w,h] of [['counter',352,200], ['snacks',240,24], ['money',176,30]]) {
  const data = fs.readFileSync(require.resolve('../img/games/cashier/' + art + '.png'));
  assert.deepEqual([data.readUInt32BE(16), data.readUInt32BE(20)], [w,h]);
}
console.log('PASS cashier: orders, keyboard, pause, retry, scoring, sales/tips, timer cleanup and pixel sheets.');

{
  const withHodu = open(1, 0, true);
  withHodu.start();
  withHodu.finish();
  withHodu.close();
}
