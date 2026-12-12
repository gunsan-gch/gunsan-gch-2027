// Run with Node. All game callbacks and localStorage functions use an isolated, in-memory session.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

class Element extends EventTarget {
  children = [];
  selectors = new Map();
  classes = new Set();
  dataset = {};
  properties = new Map();
  classList = {
    add: name => this.classes.add(name),
    remove: name => this.classes.delete(name),
    toggle: (name, active) => active ? this.classes.add(name) : this.classes.delete(name)
  };
  style = {
    setProperty: (key, value) => this.properties.set(key, value),
    removeProperty: key => this.properties.delete(key)
  };
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  querySelector(selector) {
    if (!this.selectors.has(selector)) this.selectors.set(selector, new Element());
    return this.selectors.get(selector);
  }
  setAttribute() {}
  focus() {}
  emit(type, details = {}) {
    const e = Object.assign(new Event(type, { cancelable: true }), details);
    this.dispatchEvent(e);
    return e;
  }
}

function session(mobile = false) {
  const win = new Element(), document = new Element(), store = new Map();
  win.matchMedia = () => ({ matches: mobile });
  win.TOUR_GAMES = {};
  win.visualViewport = new Element();
  win.innerHeight = win.visualViewport.height = 800;
  document.createElement = () => new Element();
  document.getElementById = () => null;
  const time = { now: 0, frames: new Map(), timers: new Map(), serial: 0 };
  const context = vm.createContext({
    window: win, document,
    performance: { now: () => time.now },
    localStorage: { getItem: k => store.get(k), setItem: (k, v) => store.set(k, v) },
    requestAnimationFrame: cb => { time.frames.set(++time.serial, cb); return time.serial; },
    cancelAnimationFrame: id => time.frames.delete(id),
    setInterval: () => 1, clearInterval() {},
    setTimeout: (cb, ms) => { time.timers.set(++time.serial, { cb, ms }); return time.serial; },
    clearTimeout: id => time.timers.delete(id)
  });
  const load = name => vm.runInContext(fs.readFileSync(path.join(__dirname, '../js/' + name + '.js'), 'utf8'), context);
  return { win, store, load, time };
}

for (const mobile of [true, false]) {
  const { win, load, time } = session(mobile);
  load('game-typing');
  const body = new Element(), results = [], game = win.TOUR_GAMES.typing;
  const cleanup = game.start(body, { announce() {}, done: r => results.push(r) });
  const input = body.querySelector('.typing-input');
  const notice = body.querySelector('.typing-notice');
  const passage = () => body.querySelector('.typing-target').children.map(s => s.textContent).join('');
  const type = text => { input.value = text; input.emit('input'); };
  const enter = () => input.emit('keydown', { key: 'Enter' });
  const first = passage();
  assert(mobile ? first.length < 36 : first.length > 75);
  assert(enter().defaultPrevented);
  assert(input.emit('beforeinput', { inputType: 'insertLineBreak' }).defaultPrevented);
  type(' '.repeat(first.length)); enter();
  type(first.slice(0, 2).padEnd(first.length)); enter();
  type(first.slice(0, 2)); time.now += 1000; enter();
  assert.equal(results.length, 0);
  assert(!notice.hidden && notice.textContent.includes('연습'));
  assert(input.emit('paste').defaultPrevented);
  body.querySelector('.typing-another').emit('click');
  const second = passage();
  assert.notEqual(first, second);
  type(second.slice(0, 2));
  time.now += 12000;
  input.emit('compositionstart'); type(second); enter();
  assert.equal(results.length, 0);
  input.emit('compositionend');
  for (const task of time.timers.values()) task.cb();
  enter();
  assert.equal(results.length, 1);
  assert(results[0].points > 0);
  cleanup();
}

{
  const { win, load, store } = session();
  for (const file of ['star-progress', 'stairs-engine', 'game-stairs', 'game-tea', 'game-phishing', 'game-reconcile', 'daily']) load(file);
  const key = 'gch-tour-daily';
  for (const [id, cap] of [['phishing', 70000], ['stairs', 1400], ['tea', 900], ['reconcile', 3000]]) {
    assert.equal(win.TOUR_GAMES[id].maxPoints, cap);
    let bestScore = cap - 1;
    win.tourGame = { progress: () => ({ games: [{ id }] }), stamps: () => ({ [id]: { stars: 3, bestScore } }) };
    store.clear();
    assert.equal(win.TourDaily.current().target, cap);
    bestScore = cap;
    store.clear();
    const state = win.TourDaily.current();
    assert.equal(state.kind, 'stars'); assert.equal(state.target, 3);
    store.set(key, JSON.stringify({ ...state, kind: 'score', target: cap + 1, streak: 4 }));
    win.tourGame.progress = () => ({ games: [{ id: 'other' }] });
    const fixed = win.TourDaily.current();
    assert.equal(fixed.id, id); assert.equal(fixed.streak, 4);
    assert.equal(fixed.kind, 'stars'); assert.equal(fixed.target, 3);
    assert.equal(JSON.parse(store.get(key)).target, 3);
  }
}

{
  const { win, time, load } = session(true);
  load('game-rain');
  const body = new Element(), dialog = new Element(), vv = win.visualViewport;
  body.closest = () => dialog;
  let next;
  const cleanup = win.TOUR_GAMES.rain.start(body, { announce() {}, done: () => assert.fail('no empty stamps'), switchGame: id => next = id });
  body.querySelector('.rain-start').emit('click');
  vv.height = 325; vv.offsetTop = 42; vv.emit('resize');
  assert(dialog.classes.has('is-rain-keyboard'));
  assert.equal(dialog.properties.get('--rain-height'), '325px');
  assert.equal(dialog.properties.get('--rain-top'), '42px');
  vv.height = 800; vv.emit('resize');
  assert(!dialog.classes.has('is-rain-keyboard'));
  body.querySelector('.rain-stop').emit('click');
  assert.equal(time.timers.size, 0);
  body.children[0].children.at(-1).emit('click');
  assert.equal(next, 'rain');
  cleanup();
  vv.height = 290; vv.emit('resize');
  assert(!dialog.classes.has('is-rain-keyboard'));
  assert.equal(time.frames.size, 0); assert.equal(dialog.properties.size, 0);
}

for (const id of ['cashier', 'phishing']) {
  const { win, time, load } = session();
  load('game-' + id);
  const body = new Element();
  const cleanup = win.TOUR_GAMES[id].start(body, { direct: true, reducedMotion: true, announce() {} });
  assert(body.innerHTML.includes('img/games/covers/' + id + '.webp'));
  assert.equal(time.timers.size, 0); assert.equal(time.frames.size, 0);
  win.TOUR_GAMES[id].rushChance = 0;
  time.now += 180000;
  body.querySelector('.' + id + '-start').emit('click');
  assert.equal([...time.timers.values()][0].ms, id === 'cashier' ? 60000 : 8000);
  if (id === 'cashier') {
    const coins = body.querySelector('.cashier-money');
    coins.children[1].emit('click');
    assert(body.querySelector('.cashier-change').textContent.includes('500원'));
  }
  cleanup();
  assert.equal(time.frames.size, 0); assert.equal(time.timers.size, 0);
}

const { flight, step } = require('../js/game-paperplane.js');
for (let i = 0; i < 3; i++) {
  const state = flight(75, i);
  while (state.distance < state.posts[0].distance) {
    step(state, 0); assert.equal(state.wind, 0);
  }
}
console.log('PASS typing partial/blank/IME and mobile, daily caps/migration, virtual keyboard, direct entry, first flight.');
