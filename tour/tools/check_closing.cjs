// Run the registered game with a deterministic random stream and no real storage.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

class Node {
  children = [];
  style = {};
  className = '';
  text = '';
  attrs = {};
  get textContent() { return this.text + this.children.map(child => child.textContent).join(''); }
  set textContent(text) { this.text = String(text); this.children = []; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(key, value) { this.attrs[key] = value; }
  focus() {}
  scrollIntoView() {}
  all(name) {
    return this.children.flatMap(child => child.className.split(' ').includes('closing-' + name) ? [child] : child.all(name));
  }
  get(name) { return this.all(name)[0]; }
  click() { assert(!this.disabled && !this.hidden); this.onclick(); }
}
let seed = 20261212;
const math = Object.create(Math);
math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);
const context = { window: { TOUR_GAMES: {} }, document: { createElement: () => new Node() }, Math: math };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/game-closing.js'), 'utf8'), context);
const game = context.window.TOUR_GAMES.closing;
assert.equal(game.maxPoints, 900);
assert.equal(game.maxStars, 3);
const number = node => parseInt(node.textContent, 10);
const cash = n => n + '만 원';
const body = new Node();
const coverage = new Set(), batches = new Set(), outcomes = new Set();
let previousAM;

function play(attempt, stopEarly = false) {
  const results = [];
  const kept = [];
  if (attempt % 2) context.window.TourFestivalDisplay = { keep: (...entry) => kept.push(entry) };
  else delete context.window.TourFestivalDisplay;
  const dispose = game.start(body, { done: result => results.push(result) });
  const [am, pm] = body.all('amount').map(number);
  assert.notEqual(am, previousAM);
  previousAM = am;
  const difference = pm - am, rate = difference * 100 / am, total = am + pm;
  assert(rate > 0 && rate <= 50 && rate % 5 === 0);
  let refund;
  const mistakes = attempt % 4;
  for (let i = 0; i < 3; i++) {
    const [a, b] = body.all('amount').map(number);
    if (i < 2) assert.deepEqual([a, b], [am, pm]);
    else {
      assert.equal(a, total);
      assert(b >= 2 && b <= 7);
      refund = b;
    }
    const targets = [[am, pm], [difference, rate], [total, refund, total - refund]][i];
    const fields = body.all('field');
    const invalid = fields.map((f, k) => number(f.get('number')) !== targets[k] ? k : -1).filter(k => k >= 0);
    assert.equal(invalid.length, 1, 'one wrong number in the draft');
    const bad = invalid[0];
    const right = targets[bad];
    const step = i === 1 && bad === 1 ? 5 : 1;
    const submit = body.get('confirm'), next = body.get('next');
    // Hidden or stale actions cannot advance a page or mint a stamp.
    assert(next.hidden && body.get('controls').hidden);
    submit.onclick(); next.onclick();
    assert.equal(body.get('next'), next);
    if (i < mistakes && attempt % 8 < 4) fields[(bad + 1) % fields.length].click();
    fields[bad].click();
    assert(!body.get('controls').hidden && fields.every(field => field.disabled));
    const start = number(body.get('value'));
    assert.equal(start, number(fields[bad].get('number')));
    if (i < mistakes && attempt % 8 >= 4) {
      submit.click(); submit.click();
      assert(body.get('note').textContent.includes('정답'));
      assert(next.hidden);
    }
    const ticks = (right - start) / step;
    assert(Number.isInteger(ticks) && Math.abs(ticks) >= 1 && Math.abs(ticks) <= 7);
    coverage.add([i, bad, Math.sign(ticks)].join('/'));
    for (let n = 0; n < Math.abs(ticks); n++) body.get(ticks > 0 ? 'plus' : 'minus').click();
    assert.equal(number(body.get('value')), right);
    submit.click(); submit.onclick();
    assert(body.get('controls').hidden && !next.hidden);
    assert.equal(number(fields[bad].get('number')), right);
    assert.equal(results.length, 0, 'no stamp before the third page is submitted');
    assert.equal(kept.length, 0);
    if (stopEarly && i === attempt) {
      dispose(); next.onclick();
      assert.equal(kept.length, 0);
      assert.equal(results.length, 0);
      return;
    }
    next.click(); next.onclick();
    assert.equal(results.length, i === 2 ? 1 : 0, 'no skips or duplicate reports');
  }
  const { stars, points, extra } = results[0];
  if (attempt % 2) assert.deepEqual(kept, [['closing', total - refund]]);
  assert.equal(stars, 3 - mistakes);
  assert.equal(points, game.maxPoints - mistakes * 150);
  const summary = extra.all('amount').map(el => el.textContent);
  assert.deepEqual(summary, [cash(am), cash(pm), cash(difference) + ' (' + rate + '%)', cash(total), '−' + cash(refund), cash(total - refund)]);
  outcomes.add(stars);
  batches.add([am, pm, refund].join('/'));
  dispose();
}
for (let i = 0; i < 3; i++) play(i, true);
for (let i = 0; i < 1200; i++) play(i);
assert.equal(coverage.size, 9);
assert.equal(outcomes.size, 4);
assert.equal(batches.size, 132, 'all 22 possible morning/afternoon pairs × 6 refunds');
assert(batches.has('20/25/4'), 'report example can be played');
console.log('Closing: 1,200 plays, 3,600 corrections, ' + batches.size + ' ledgers, 0–3 stars, replays and early exits passed.');
