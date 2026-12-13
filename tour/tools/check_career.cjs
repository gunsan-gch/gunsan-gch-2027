// node tour/tools/check_career.cjs — all 3- and 7-question paths, with no DOM dependency.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

class Element {
  constructor(tag, cls = '') {
    this.tag = tag;
    this.className = cls;
    this.children = [];
    this.style = {};
    this.classList = { add: c => { this.className += ' ' + c; }, toggle() {} };
    this.dataset = {};
  }
  set innerHTML(html) {
    // The static shell only needs lookup by class, not full HTML parsing.
    for (const [, tag, cls, more] of html.matchAll(/<(\w+)[^>]*? class="([^"]+)"([^>]*)>/g)) {
      const e = new Element(tag, cls);
      e.dataset.mode = more.match(/data-mode="([^"]+)"/)?.[1];
      e.hidden = more.includes('hidden');
      this.append(e);
    }
  }
  get firstElementChild() { return this.children[0]; }
  append(...children) { this.children.push(...children); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(k, v) { this[k] = v; }
  focus() {}
  remove() { this.removed = true; }
  addEventListener(k, fn) { this[k + 'Handler'] = fn; }
  click() { assert(!this.hidden && !this.disabled && !this.removed); this.clickHandler({ type: 'click' }); }
  querySelectorAll(sel) { return this.children.filter(e => !e.removed && e.className.split(' ').includes(sel.slice(1))); }
  querySelector(sel) { return this.querySelectorAll(sel)[0]; }
}

const code = fs.readFileSync(path.join(__dirname, '../js/game-career.js'), 'utf8');
const events = [];
const store = new Map();
const ctx = {
  window: {}, document: { createElement: tag => new Element(tag) },
  localStorage: { getItem: k => store.get(k), setItem: (k, v) => store.set(k, v) },
  tourTrack: (id, data) => events.push({ id, ...data })
};
vm.runInNewContext(code, ctx);
const game = ctx.window.TOUR_GAMES.career;
const depts = ['erp', 'marketing', 'fintech', 'cafe'];
const key = 'gch-tour-story-pick';
const bases = [4, 4, 4, 4, 4, 3, 5];
const choicesByQuestion = new Map();
const art = new Set();

function checkPicture(img, id) {
  assert.equal(img.src, 'img/games/career/' + id + '.png');
  assert.equal(img.alt, '');
  if (art.has(id)) return;
  const png = fs.readFileSync(path.join(__dirname, '..', img.src));
  assert.equal(png.toString('ascii', 1, 4), 'PNG');
  assert.equal(png.readUInt32BE(16), img.width);
  assert.equal(png.readUInt32BE(20), img.height);
  art.add(id);
}

function run(mode, n, { blocked = false, viaMenu = false, directSource = 'invite_quick' } = {}) {
  events.length = 0;
  store.clear();
  store.set(key, 'prior');
  const root = new Element('main');
  let result, played;
  const direct = mode === 'quick' && !viaMenu;
  const end = game.start(root, {
    source: direct ? directSource : 'map',
    done: v => { assert(!result); result = v; },
    playDept: dept => { played = dept; }
  });
  const find = cls => root.querySelector('.career-' + cls);
  if (!direct) root.querySelectorAll('.career-start').find(b => b.dataset.mode === mode).click();
  assert(!find('intro'));
  const quick = mode === 'quick';
  const counts = Object.fromEntries(depts.map(d => [d, 0]));
  let cursor = n;
  const questionIds = quick ? ['q1', 'q2', 'q5'] : bases.map((_, i) => 'q' + (i + 1));
  for (const [i, id] of questionIds.entries()) {
    const buttons = find('choices').children;
    assert.equal(buttons.length, bases[i]);
    assert(find('next').hidden);
    const chosen = buttons[cursor % bases[i]];
    chosen.click();
    cursor = Math.floor(cursor / bases[i]);
    const pick = events.at(-1);
    assert.equal(pick.id, 'tour_career_pick');
    assert.equal(pick.question_id, id);
    assert.equal(pick.mode, mode);
    assert.equal(pick.quiz_version, 'v2');
    checkPicture(chosen.querySelector('.career-drawing').firstElementChild, pick.choice_id);
    assert.equal(chosen['aria-pressed'], 'true');
    assert.equal(buttons.filter(b => b['aria-pressed'] === 'true').length, 1);
    if (!choicesByQuestion.has(id)) choicesByQuestion.set(id, new Map());
    choicesByQuestion.get(id).set(pick.choice_id, pick.dept);
    if (i < 5) {
      assert(Object.hasOwn(counts, pick.dept));
      counts[pick.dept]++;
    } else {
      assert.equal(pick.dept, 'none');
      assert.match(find('question').children[0].textContent, /안내용/);
    }
    assert(buttons.every(b => b.disabled));
    find('next').click();
  }
  const leaders = depts.filter(d => counts[d] === Math.max(...Object.values(counts)));
  const dept = leaders[n % leaders.length];
  if (leaders.length > 1) {
    assert(!result);
    assert.equal(store.get(key), 'prior');
    assert.equal(events.length, questionIds.length);
    const cards = find('choices').children;
    assert.deepEqual(cards.map(c => path.basename(c.firstElementChild.src, '.png')), leaders);
    cards.forEach((card, i) => checkPicture(card.firstElementChild, leaders[i]));
    cards[n % leaders.length].click();
    cards[(n + 1) % leaders.length].click(); // a second click must not submit twice
  }
  if (!blocked) assert.equal(store.get(key), dept);
  assert.equal(result.stars, 3);
  assert.equal(game.cta.href, '../index.html#' + dept);
  assert.equal(events.length, questionIds.length + 1);
  assert.equal(events.at(-1).id, 'tour_career_result');
  assert.equal(events.at(-1).dept, dept);
  assert.equal(events.at(-1).leader_count, leaders.length);
  assert.equal(result.extra.dataset.dept, dept);
  const bars = result.extra.querySelector('.career-bars').children;
  assert.deepEqual(bars.map(b => parseInt(b.children[2].textContent, 10)), Object.values(counts));
  end();
  result.extra.querySelector('.career-play').click();
  assert.equal(played, dept);
  return leaders.length === 1 ? dept : 'tie';
}

for (const [mode, total, wins, ties] of [['quick', 64, 10, 24], ['full', 15360, 2490, 5400]]) {
  const results = { erp: 0, marketing: 0, fintech: 0, cafe: 0, tie: 0 };
  for (let n = 0; n < total; n++) results[run(mode, n)]++;
  assert.deepEqual(Object.values(results), [wins, wins, wins, wins, ties]);
  console.log('Career', mode, total, results);
}
for (const [id, choices] of choicesByQuestion) {
  if (id === 'q6' || id === 'q7') continue;
  assert.deepEqual([...choices.values()].sort(), [...depts].sort());
}
assert.equal(art.size, 28 + depts.length);
assert.equal(run('quick', 0, { directSource: 'link_quick' }), 'erp');
ctx.localStorage = { getItem() { throw Error('blocked'); }, setItem() { throw Error('blocked'); } };
run('quick', 0, { blocked: true, viaMenu: true });
run('full', 0, { blocked: true });
console.log('Career: ties, saved picks, blocked storage, replays and direct game buttons passed.');
