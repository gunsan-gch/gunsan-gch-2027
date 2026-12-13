// node tour/tools/check_bakery.cjs — 가상 시계로 실제 게임의 3단계 입력과 채점 검사
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../js/game-bakery.js'), 'utf8');

class Element extends EventTarget {
  classes = new Set();
  classList = {
    add: key => this.classes.add(key),
    remove: (...keys) => keys.forEach(key => this.classes.delete(key)),
    toggle: (key,value) => value ? this.classes.add(key) : this.classes.delete(key)
  };
  style = { setProperty(key,value) { this[key] = value; } };
  children = [];
  dataset = {};
  focus() {}
  closest() { return null; }
  setAttribute(key,value) { this[key] = value; }
  append(...args) { this.children.push(...args); }
  emit(name, values) {
    const event = Object.assign(new Event(name,{cancelable:true}),values);
    this.dispatchEvent(event); return event;
  }
}

function open({ random = .5, hidden = false, reducedMotion = false } = {}) {
  const frames = new Map(), timers = new Map(), nodes = new Map();
  const results = [], display = [], notes = [];
  let serial = 0, now = 0;
  const $ = key => {
    if (!nodes.has(key)) nodes.set(key,new Element());
    return nodes.get(key);
  };
  const body = new Element(), button = $('.bakery-button');
  body.querySelector = $;
  const env = {
    window: { TourFestivalDisplay: {keep: (...args) => display.push(args)} },
    document: { createElement: () => new Element() },
    performance: {now: () => now},
    Math: Object.assign(Object.create(Math), {random: () => random}),
    requestAnimationFrame: fn => { frames.set(++serial,fn); return serial; },
    cancelAnimationFrame: id => frames.delete(id),
    setTimeout: (fn,ms) => { timers.set(++serial,{fn,ms}); return serial; },
    clearTimeout: id => timers.delete(id)
  };
  vm.runInNewContext(source,env);
  const game = env.window.TOUR_GAMES.bakery;
  assert.equal(game.maxPoints,3000); assert.equal(game.hiddenChance,.2);
  game.hiddenChance = Number(hidden);
  const close = game.start(body,{reducedMotion, cue:(...args)=>notes.push(args), done:r=>results.push(r)});
  const advance = ms => {
    now += ms;
    assert.ok(frames.size<=1);
    const queued = [...frames.values()]; frames.clear();
    queued.forEach(fn=>fn(now));
  };
  const phase = () => $('.bakery-game').dataset.phase;
  const press = (key,extra={}) => body.emit('keydown',{key,...extra});
  const click = () => button.emit('click',{detail:0});
  const tap = () => {
    const previous = phase();
    const down = button.emit('pointerdown',{button:0,isPrimary:true});
    if (previous === 'stopped') assert.equal(phase(),'stopped','손을 뗀 뒤에만 화면 교체');
    else assert.ok(down.defaultPrevented);
    // 터치 탭에 따라오는 detail=0 클릭이 별도 동작이 되면 안 됩니다.
    button.emit('click',{detail:0,pointerType:'touch'});
  };
  const idle = () => assert.equal(frames.size + timers.size,0);
  const pose = () => {
    const style = $('.bakery-bread').style;
    return 16*style['--row'] + style['--column'];
  };
  return {$,results,display,notes,button,close,frames,timers,advance,phase,press,click,tap,idle,pose};
}

function play(errors, loaf, {random,hidden,reducedMotion} = {}) {
  const g = open({random,hidden,reducedMotion});
  const targets = random === 0 ? [4000,6000,8500] : random > .95 ? [6000,8000,11500] : [5000,7000,10000];
  let total = 0, stars = 0;
  g.advance(60000); g.idle();
  for(const [i,delta] of errors.entries()) {
    assert.equal(g.phase(),'ready');
    const target = targets[i];
    assert.equal(parseFloat(g.$('.bakery-target').textContent)*1000,target);
    const act = [g.tap,()=>g.press(' '),()=>g.press('Enter')][i];
    act();
    assert.equal(g.phase(),'running');
    assert.equal([...g.timers.values()][0].ms,target*2);
    g.advance(target*.2);
    const early = g.pose();
    g.advance(target*.31);
    assert.notEqual(g.pose(),early,'반죽 모양이 단계 안에서도 달라짐');
    const remaining = target*.49+delta;
    if(hidden){
      g.advance(target*.11);
      assert.equal(g.$('.bakery-time').textContent,'쉿!');
      assert.ok(g.$('.bakery-clock').classes.has('is-covered'));
      const index = g.pose(), notes = g.notes.length;
      g.advance(remaining-target*.11);
      assert.equal(g.pose(),index); assert.equal(g.notes.length,notes);
    }else g.advance(remaining);
    act(); g.idle();
    assert.equal(g.phase(),'stopped');
    assert.ok(!g.$('.bakery-clock').classes.has('is-covered'));
    const error = Math.abs(delta), earned = error<=50?3:error<=200?2:1;
    total += Math.max(0,Math.round(1000-error/2)); stars += earned;
    assert.equal(g.$('.oven-score').textContent,total.toLocaleString('ko-KR')+'점');
    assert.equal(g.$('.bakery-progress').children[i]['aria-label'],(i+1)+'단계 '+['반죽','발효','굽기'][i]+' 별 '+earned+'개');
    assert.equal(g.display.length,0);
    if (i===2) g.tap(); else g.click();
  }
  assert.deepEqual(g.display,[['bakery','bread-'+loaf]]);
  assert.match(g.$('.oven-order img').src,new RegExp('bread-'+loaf+'[.]png[?]v='));
  assert.equal(g.phase(),'finished');
  g.click(); g.tap(); g.idle();
  assert.equal(g.results.length,1);
  assert.equal(g.results[0].stars,Math.round(stars/3));
  assert.equal(g.results[0].points,total);
  assert.equal(g.results[0].extra.children[1].children.length,3);
  g.close();
}
play([0,0,0],'perfect');
play([50,-50,50],'perfect',{hidden:true,reducedMotion:true});
play([-50.001,51,200],'good',{random:.99999});
play([201,-201,500],'okay',{random:0,reducedMotion:true});
play([500,-500,-500.001],'raw',{hidden:true});
play([0,0,500.001],'burnt');
play([2400,2100,3500],'burnt');

{
  const g = open();
  g.button.emit('pointerdown',{button:0,isPrimary:false});
  g.button.emit('pointerdown',{button:1,isPrimary:true});
  g.press('Enter',{repeat:true}); g.press(' ',{isComposing:true}); g.press(' ',{altKey:true});
  assert.equal(g.phase(),'ready');
  assert.ok(g.press(' ').defaultPrevented); g.press(' ',{repeat:true});
  assert.equal(g.phase(),'running');
  const timeout = [...g.timers.values()][0];
  g.advance(10001); timeout.fn(); // 자동 정지와 예약된 화면 갱신이 겹침
  assert.equal(g.phase(),'stopped'); assert.equal(g.$('.bakery-time').textContent,'10.00초');
  g.idle(); g.tap(); g.tap();
  assert.equal(g.phase(),'running');
  const stale = [...g.timers.values()][0];
  g.close(); g.idle(); stale.fn(); g.click();
  assert.equal(g.button.emit('pointerdown',{button:0,isPrimary:true}).defaultPrevented,false);
  assert.equal(g.press('Enter').defaultPrevented,false); g.idle();
  assert.equal(g.results.length,0);assert.equal(g.display.length,0);
}
for (const [name,w,h] of [['kitchen',208,504],['steps',72,24],['dough-frames',1792,672],
    ...['raw','okay','good','perfect','burnt'].map(id=>['bread-'+id,128,128])]) {
  const png = fs.readFileSync(require.resolve('../img/games/bakery/'+name+'.png'));
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[w,h]);
}
console.log('PASS bakery: 3 stages, timing boundaries, input, hidden clock, display art, cleanup and scoring.');
