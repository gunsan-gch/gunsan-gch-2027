// node tour/tools/check_phishing.cjs — 가상 시계로 문자 판정, 단서, 보상 및 종료 검사
'use strict';
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const {runInNewContext} = require('node:vm');
const source = readFileSync(join(__dirname, '../js/game-phishing.js'), 'utf8');

function session(order, rushChance = 0, buddy = false) {
  let now = 0;
  const timers = new Map(), frames = new Set(), results = [], controls = new Map();
  const document = new EventTarget();
  class Element extends EventTarget {
    children = [];
    dataset = {};
    classList = {remove() {}, toggle() {}};
    style = {setProperty() {}, removeProperty() {}};
    append(...nodes) { this.children.push(...nodes); }
    replaceChildren(...nodes) { this.children = nodes; }
    setAttribute() {}
    setPointerCapture() {}
    focus() { document.activeElement = this; }
    contains(node) { return !!node; }
    click() { this.dispatchEvent(new Event('click')); }
    querySelector(key) {
      if (!controls.has(key)) controls.set(key, new Element());
      return controls.get(key);
    }
  }
  document.createElement = () => new Element();
  const window = {};
  runInNewContext(source, {
    window, document, performance: {now: () => now},
    setTimeout: (fn, ms) => { timers.set(fn, ms); return fn; },
    clearTimeout: fn => timers.delete(fn),
    requestAnimationFrame: fn => { frames.add(fn); return fn; },
    cancelAnimationFrame: fn => frames.delete(fn)
  });
  const game = window.TOUR_GAMES.phishing;
  game.pickOrder = order;
  game.rushChance = rushChance;
  const root = new Element(), get = name => root.querySelector('.phishing-' + name);
  const stop = game.start(root, {buddy, announce() {}, done: result => results.push(result), reducedMotion: true});
  const key = (key, repeat = false) => {
    const event = Object.assign(new Event('keydown', {cancelable:true}), {key, repeat});
    document.dispatchEvent(event);
    return event.defaultPrevented;
  };
  const swipe = (dx, dy = 0, horizontal = true) => {
    for (const type of ['pointerdown', 'pointermove', 'pointerup']) {
      const point = type === 'pointerdown' ? [100,100] : [100+dx,100+dy];
      get('bubble').dispatchEvent(Object.assign(new Event(type), {
        button:0, pointerId:1, isPrimary:true, clientX:point[0], clientY:point[1]
      }));
      if (type === 'pointermove') {
        const touch = Object.assign(new Event('touchmove', {cancelable:true}), {
          touches: [{clientX:point[0], clientY:point[1]}]
        });
        get('bubble').dispatchEvent(touch);
        assert.equal(touch.defaultPrevented, horizontal);
      }
    }
  };
  assert.equal(timers.size + frames.size, 0);
  get('start').click();
  return {get, key, swipe, game, results, timers, frames, stop, advance: ms => { now += ms; }};
}

const order = ['mom-dinner', 'teacher-kit', 'mom-gift', 'parcel-link',
  'ticket-fee', 'friend-code', 'used-payment', 'class-time'];
for (let correct = 0; correct <= order.length; correct++) {
  const buddy = correct === 4;
  const {game, get, key, timers, frames, results, stop} = session(order,0,buddy);
  for (const [index, id] of order.entries()) {
    const message = game.messages.find(m => m.id === id);
    if (index === 2) {
      assert.equal(timers.size + frames.size, 0);
      assert.equal(get('open').hidden, false);
      get('open').click();
    }
    assert.deepEqual([...timers.values()], [(index === 2 ? 4000 : 8000) + (buddy ? 2000 : 0)]);
    const answer = index < correct ? message.scam : !message.scam;
    assert.equal(key('1', true), false);
    assert(key(answer ? 'ArrowRight' : 'ArrowLeft'));
    assert.equal(timers.size + frames.size, 0);
    if (index < correct && message.scam) {
      const clue = message.parts.findIndex(part => part.clue);
      assert.equal(get('clues').hidden, false);
      assert(key(String(clue + 1)));
      assert.equal(get('feedback').textContent, message.parts[clue].why);
      assert(!key('1'));
    } else {
      assert(get('feedback').textContent.includes(message.explain));
    }
    if (index === 1) game.rushChance = 1;
    get('next').click();
  }
  assert.equal(results.length, 1);
  assert.equal(results[0].stars, correct >= 7 ? 3 : correct >= 5 ? 2 : 1);
  assert.equal(results[0].hints, 0);
  if (correct === 0) assert.equal(results[0].points, 0);
  if (correct === 8) {
    assert.equal(results[0].points, 70000);
    assert.equal(game.maxPoints, 70000);
  }
  stop();
}

{
  const {get, timers, advance, results, swipe} = session(['mom-dinner','friend-code','class-time']);
  swipe(52);
  swipe(88, 100, false);
  assert.equal(timers.size, 1);
  swipe(-77);
  get('next').click();
  swipe(77);
  const [wrong, , proof] = get('clues').children;
  wrong.click();
  proof.click(); // 이미 판정한 단서에는 두 번째 보상이 없어야 한다.
  assert.equal(get('wallet').textContent, '34,000원');
  assert.equal(get('combo').textContent, '2콤보');
  assert(get('bubble').children.some(item => item.children[0].className === 'phi-proof'));
  get('next').click();
  advance(8000);
  get('real').click(); // 타이머 콜백보다 먼저 도착해도 마감 후 응답은 시간 초과
  assert.equal(get('combo').textContent, '0콤보');
  get('next').click();
  assert.equal(results[0].points, 34000);
}

{
  const {get, key, timers, frames, results, stop} = session(['friend-code','mom-dinner'], 1);
  get('open').click();
  const [timeout] = timers.keys();
  timeout();
  assert.equal(get('wallet').textContent, '22,000원');
  get('next').click();
  assert.deepEqual([...timers.values()], [8000]);
  stop();
  assert.equal(timers.size + frames.size, 0);
  assert(!key('1'));
  assert.equal(results.length, 0);
}
console.log('PASS 피싱 탐정 8통 · 별 경계 · 만점 · 단서 중복 · 4/8초 · 키보드/밀기 · 중도 종료');
