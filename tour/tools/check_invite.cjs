// node tour/tools/check_invite.cjs — 초대장, 개막 단계, 2D/3D 전환의 브라우저 없는 회귀 검사
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = name => fs.readFileSync(path.resolve(__dirname, '..', name), 'utf8');
const html = read('index.html');
const festival = read('js/festival-story.js');
const cover = read('js/ai-cover.js');

// 초대장·엔딩·체험 선택·대화·매점이 동일한 버전의 아름 선배를 표시합니다.
{
  const portrait = 'img/npcs/portraits/yuna.png';
  const urls = [...html.matchAll(/src="(img\/npcs\/portraits\/yuna\.png[^"]*)"/g)].map(m => m[1]);
  assert.equal(urls.length, 3);
  assert.equal(new Set(urls).size, 1);
  for (const script of ['js/tour-addons.js', 'js/game-cashier.js']) {
    assert.ok(read(script).includes(urls[0]), script);
  }
  for (const [file, width, height] of [[portrait, 224, 224], ['img/npcs/sheets/yuna.png', 3*32, 4*40]]) {
    const png = fs.readFileSync(path.resolve(__dirname, '..', file));
    assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [width, height], file);
  }
}

class Element {
  constructor(tag = '') {
    this.tag = tag;
    this.children = []; this.dataset = {}; this.open = false;
    this.style = { setProperty(k,v) { this[k] = v; } };
    this.listeners = {};
    const classes = new Set();
    this.classList = {
      add: c => classes.add(c), remove: c => classes.delete(c), contains: c => classes.has(c),
      toggle: (c,on) => on ? classes.add(c) : classes.delete(c)
    };
  }
  setAttribute(key,value) { this[key] = value; }
  focus() { this.focused = true; }
  scrollIntoView() {}
  append(...nodes) { for (const n of nodes) { n.parent = this; this.children.push(n); } }
  prepend(n) { this.children.unshift(n); n.parent = this; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(n => n !== this); }
  replaceChildren(...nodes) { this.children = []; this.append(...nodes); }
  querySelector(q) {
    for (const child of this.children) {
      if (q === child.tag || child.className?.split(' ').includes(q.slice(1)) || child.classList.contains(q.slice(1))) return child;
      const nested = child.querySelector(q);
      if (nested) return nested;
    }
    return null;
  }
  set innerHTML(s) { if (s.includes('strong')) this.append(new Element('strong'), new Element('span')); }
  addEventListener(name, fn, options) { (this.listeners[name] ||= []).push({ fn, once: !!options?.once }); }
  fire(name, detail) {
    const listeners = this.listeners[name] || [];
    this.listeners[name] = listeners.filter(x => !x.once);
    for (const { fn } of listeners) fn({ detail });
  }
  click() { this.fire('click'); }
  showModal() { this.open = true; }
  close() { this.open = false; this.fire('close'); }
}
function child(host, klass, tag = 'div') {
  const node = new Element(tag); node.className = klass; host.append(node); return node;
}
function environment(search = '', hash = '') {
  const lookup = {};
  const document = new Element();
  const storage = new Map();
  const localStorage = {
    getItem: k => storage.get(k) || null, setItem: (k,v) => storage.set(k,v), removeItem: k => storage.delete(k)
  };
  const events = [], plays = [], timers = new Set();
  const progress = { preview: false, opened: false, completed: false, badges: 0 };
  const stamps = {};
  const window = {
    TOUR_GAMES: { closing: {} },
    tourTrack: (name, data) => events.push({name, data}),
    tourGame: { enter: (...args) => plays.push(args), festivalProgress: () => progress, stamps: () => stamps }
  };
  for (const id of ['ai-cover', 'story-invite', 'story-ending', 'game']) lookup[id] = new Element('dialog');
  for (const root of [lookup['story-invite'], lookup['story-ending']]) child(root, '', 'h2');
  for (const k of ['invite-booths','invite-close','invite-go','invite-later','invite-quick','game-body']) {
    assert.ok(html.includes(k), 'Missing ' + k);
    child(lookup['story-invite'], k);
  }
  for (const k of ['ending-booths','ending-close','ending-more','ending-dept','ending-pick','ending-thanks']) child(lookup['story-ending'], k);
  const inner = child(lookup['ai-cover'], 'cover-inner');
  const stage = child(inner, 'cover-stage');
  child(inner, 'cover-start'); child(inner, 'cover-cheese');
  for (const k of ['cover-reset','cover-hint','cover-poster']) child(stage, k);
  const counter = child(stage, 'cover-cats'); counter.hidden = true; child(counter, '', 'b');
  document.body = new Element(); document.getElementById = id => lookup[id];
  document.createElement = tag => new Element(tag);
  document.querySelector = () => Object.values(lookup).find(el => el.open);
  const ctx = {
    document, window, localStorage, sessionStorage: localStorage, URLSearchParams, location: { search, hash },
    Image: class extends Element { constructor(){ super('img'); } },
    matchMedia: () => ({matches:true}), setTimeout: fn => { timers.add(fn); return fn; }, clearTimeout: fn => timers.delete(fn)
  };
  function flush() { for (const timer of timers) timer(); timers.clear(); }
  return { ctx, stage, inner, counter, window, document, lookup, storage, plays, events, progress, stamps, flush };
}

// 치즈 인사는 클릭 후에만 로드합니다. 닫기 직후 재생해도 이전 영상의 이벤트를 무시합니다.
{
  const env = environment('?view=2d');
  const { ctx, inner, stage, document, flush } = env;
  const create = document.createElement;
  const clips = [];
  document.createElement = tag => {
    const el = create(tag);
    if (tag === 'video') {
      clips.push(el);
      el.play = () => ({ catch(fn) { el.rejectPlay = fn; } });
      el.pause = () => { el.paused = true; };
    }
    return el;
  };
  vm.runInNewContext(cover, ctx);
  assert.equal(clips.length, 0);
  const button = inner.querySelector('.cover-cheese');
  button.click();
  const first = clips[0];
  assert.equal(first.playsInline, true);
  assert.ok(first.src.includes('intro.mp4?v='));
  assert.ok(first.poster.includes('intro-poster.webp?v='));
  const version = first.src.split('?v=')[1];
  assert.ok(version);
  assert.equal(first.poster.split('?v=')[1], version);
  assert.ok(button.disabled);
  document.activeElement = stage.querySelector('.cover-skip');
  document.activeElement.click();
  assert.ok(first.paused && button.focused && !button.disabled);
  button.click();
  first.rejectPlay();
  first.fire('ended');
  first.fire('error');
  assert.ok(button.disabled && stage.classList.contains('is-intro'));
  clips[1].fire('ended');
  flush();
  assert.equal(stage.querySelector('video'), null);
  assert.equal(stage.querySelector('.cover-skip'), null);
  assert.ok(!button.disabled);
  button.click();
  clips[2].fire('error');
  flush();
  assert.ok(!stage.classList.contains('is-intro'));
}

for (const [query,hash] of [['?game=cafe',''],['?room=도서실',''],['','#floor-3'],['?invite=1&game=cafe','']]) {
  const env = environment(query,hash);
  vm.runInNewContext(festival,env.ctx); vm.runInNewContext(cover,env.ctx); env.flush();
  assert.ok(!env.document.querySelector('dialog[open]'));
}

// 초대장 바로가기에는 지도가 붙인 층 해시가 남아 있어도 초대장이 열립니다.
for (const [query,hash] of [['',''],['?invite=1',''],['?invite=1','#floor-1'],['?view=2d','']]) {
  const env = environment(query,hash);
  env.storage.set('gch-tour-invite-seen', '1');
  env.storage.set('gch-tour-cover-seen', '1');
  vm.runInNewContext(festival,env.ctx); vm.runInNewContext(cover,env.ctx); env.flush();
  assert.equal(env.lookup['story-invite'].open, query === '?invite=1');
  assert.equal(env.lookup['ai-cover'].open, query === '?view=2d');
}

{
  const env = environment();
  const { ctx, window, lookup, stage, plays, events, flush, progress, stamps, document } = env;
  env.storage.set('gch-tour-cats', '["cheese","cheese","unknown"]');
  vm.runInNewContext(cover,ctx);
  vm.runInNewContext(festival,ctx);
  assert.equal(env.counter.querySelector('b').textContent, 1);
  assert.ok(stage.classList.contains('is-2d'));
  assert.doesNotMatch(stage.querySelector('.cover-hint').textContent, /끌어서|확대/);
  const spots = stage.children.filter(n => n.className === 'cover-spot');
  assert.equal(spots.length, 7);
  for (const spot of spots) {
    for (const img of spot.children.filter(n => n.tag === 'img')) {
      assert.ok(fs.existsSync(path.resolve(__dirname, '..', img.src.split('?')[0])), img.src);
    }
    for (let n = 0; n < 2; n++) {
      spot.click();
      assert.equal(stage.inert,true);
      env.inner.querySelector('.cover-card-actions').children.at(-1).click();
      assert.equal(stage.inert,false);
    }
    assert.equal(spot.querySelector('span').hidden, false);
  }
  assert.equal(env.counter.querySelector('b').textContent, 7);
  assert.equal(events.filter(e => e.name === 'tour_cover_cat').length, 6);
  assert.equal(new Set(JSON.parse(env.storage.get('gch-tour-cats'))).size, 7);
  // 작은 화면에서도 고양이 버튼의 영역 44×44끼리 겹치지 않습니다.
  for (const [view,width,height] of [['mobile',242,302], ['pc',410,213]]) {
    const xy = spots.map(n => [parseFloat(n.style['--'+view+'-x'])*width/100, parseFloat(n.style['--'+view+'-y'])*height/100]);
    for (const [i,[x,y]] of xy.entries()) for (const [u,v] of xy.slice(i+1)) {
      assert.ok(Math.abs(x-u)>=44 || Math.abs(y-v)>=44, 'overlap in '+view);
    }
  }
  const invite = lookup['story-invite'];
  assert.equal(invite.open, false); env.inner.querySelector('.cover-start').click(); flush();
  assert.equal(invite.open, true);
  assert.equal(window.TOUR_GAMES.closing.dept, 'fintech');
  const cards = invite.querySelector('.invite-booths').children.map(li=>li.children[0]);
  assert.deepEqual(cards.map(c=>c.dataset.dept),['erp','marketing','fintech','cafe']);
  const ids = ['cashier','ai','phishing','cafe'];
  for (const [index, card] of cards.entries()) {
    assert.ok(card.querySelector('img').src.includes(ids[index]+'.webp'));
    card.click(); assert.equal(invite.open,false);
    assert.deepEqual(plays.at(-1),[ids[index],'invite']); window.TourFestivalInvite.open();
  }
  assert.equal(events.filter(e => e.name === 'tour_invite_dept_view').length, 20);
  assert.equal(events.filter(e => e.name === 'tour_invite_dept_click').length, 4);
  invite.querySelector('.invite-quick').click(); assert.deepEqual(plays.at(-1), ['career', 'invite_quick']);
  window.TourFestivalInvite.open(); invite.querySelector('.invite-go').click();
  assert.deepEqual(plays.at(-1), ['paperplane', 'invite_plane']);
  window.TourFestivalInvite.open(); invite.querySelector('.invite-later').click();
  assert.equal(plays.length, 6);
  const ending = lookup['story-ending'];
  window.TourFestivalEnding.open(); assert.equal(ending.open,false);
  const complete = id => {
    stamps[id] = {stars:3};
    document.fire('tour:game-result', {id}); lookup.game.close(); flush();
  };
  progress.preview = true; complete('booths');
  assert.match(ending.querySelector('h2').textContent, /미리보기/); ending.close();
  progress.badges = 1; complete('bakery'); assert.equal(ending.open,false);
  progress.opened = true; progress.badges = 2; complete('art');
  assert.match(ending.querySelector('h2').textContent, /열렸어요/); ending.close();
  progress.badges = 3; complete('logistics'); assert.equal(ending.open,false);
  progress.completed = true; progress.badges = 4; complete('reconcile');
  assert.match(ending.querySelector('h2').textContent, /완주/); ending.close();
  complete('booths'); assert.equal(ending.open,false);
  assert.deepEqual(events.filter(e => e.name === 'tour_story_ending').map(e=>e.data.stage), ['preview','opening','complete']);
}

(async () => {
  // 모델 표시, 지연, 오류는 실제 WebGL 대신 모의 load/error 이벤트로 검사합니다.
  for (const mode of ['success','timeout','error','closed']) {
    const {ctx,stage,lookup,flush} = environment();
    ctx.WebGL2RenderingContext = class {};
    vm.runInNewContext(cover.replace(/import\('[^']+'\)/, 'Promise.resolve()'),ctx);
    await new Promise(resolve => setImmediate(resolve));
    const viewer = stage.querySelector('model-viewer');
    assert.ok(viewer); assert.doesNotMatch(stage.querySelector('.cover-hint').textContent,/끌어서/);
    if (mode === 'closed') lookup['ai-cover'].close();
    if (mode === 'error') viewer.fire('error');
    if (mode === 'timeout') flush();
    viewer.fire('load'); flush();
    if (mode === 'success') {
      assert.match(stage.querySelector('.cover-hint').textContent, /끌어서/);
      assert.ok(stage.classList.contains('is-3d'));
      viewer.fire('error');
    }
    assert.equal(stage.classList.contains('is-2d'), mode !== 'closed');
    assert.equal(stage.querySelector('model-viewer'), null);
  }
  console.log('Invitation choices, tracking, festival stages and seven-cat fallback passed (mock DOM).');
})().catch(err=>{console.error(err); process.exitCode = 1;});
