// node tour/tools/check_stack.cjs — 점수·이동·착지·실제 입력 수명 주기, 추가 의존성 없음
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const file = require.resolve('../js/game-stack.js');
const {SERVINGS, maxPoints, stars, order, target, glide, aim, land} = require(file);

assert.equal(SERVINGS,12);
assert.equal(maxPoints,3780);
assert.deepEqual([1,5,6,9,10,12].map(stars), [1,1,2,2,3,3]);
for(let x=40;x<=176;x++) assert(aim(order(),x).hit, 'the first tap always lands');
assert.equal(target(order(true)).center, target(order()).center + 3);
for (let interval=300;interval<=900;interval+=10) {
  const regular=order();
  for (let k=0;k<SERVINGS;k++) land(regular,aim(regular,glide(regular,interval)));
  assert(stars(regular.layers.length)<3, 'fixed timing should not earn three stars at '+interval);
}
const centered = order();
for(let i=0;i<SERVINGS;i++) {
  const {x,y,center,reach}=target(centered);
  assert(y>=72 && center<reach);
  for(const sign of [-1,1]) {
    assert.equal(aim(centered,x+sign*center).combo,i+1);
    assert.equal(aim(centered,x+sign*(center+.01)).combo,0);
    assert(aim(centered,x+sign*reach).hit);
    assert(!aim(centered,x+sign*(reach+.01)).hit);
  }
  const shot=aim(centered,x);
  assert.equal(shot.special,(i+1)%3===0);
  if(shot.special) assert.equal(shot.topping,2);
  land(centered,shot);land(centered,shot);
  assert.equal(centered.used,i+1,'duplicate landing ignored');
}
assert.equal(centered.points,maxPoints);
assert.equal(centered.longest,12);
assert.equal(centered.perfects,12);
assert.equal(aim(centered,108),null);

const mixed=order();
for(const x of [108,108,50,108,128,118])land(mixed,aim(mixed,x));
assert.deepEqual([mixed.combo,mixed.longest,mixed.perfects,mixed.layers.length,mixed.points],[1,2,4,5,920]);
for(const hz of [24,30,60,90,120,144]) {
  const s=order();
  for(let i=0;i<SERVINGS;i++) {
    const {x,center}=target(s);
    let t=0;
    for(;t<1300 && Math.abs(glide(s,t)-x)>center;t+=1000/hz) {}
    assert(t<1300,'each first pass is reachable');
    land(s,aim(s,glide(s,t)));
  }
  assert.equal(s.points,maxPoints);
}
let seed=47;
for(let n=0;n<1500;n++) {
  const s=order();
  while(s.used<SERVINGS) {
    seed = seed * 16807 % 2147483647;
    const x=glide(s,seed%30000);
    assert(x>=40 && x<=176);
    land(s,aim(s,x));
    const p=target(s);
    assert(p.x>=87 && p.x<=129 && p.y>=61);
    assert(s.longest>=s.combo && s.perfects>=s.longest);
  }
  assert(s.layers.length>=1 && s.layers.length<=12);
  assert(Number.isInteger(s.points) && s.points>=100 && s.points<=maxPoints);
}
for(const [art,w,h] of [['cafe',216,232],['toppings',80,200],['cheese',224,56]]) {
  const img=fs.readFileSync(require.resolve('../img/games/stack/'+art+'.png'));
  assert.deepEqual([img.readUInt32BE(16),img.readUInt32BE(20)],[w,h]);
}

// Run the registered start/cleanup with low-level input events, hidden tabs and missing images.
function open(reducedMotion,broken) {
  const results=[], frames=new Map();
  let frame=0, now=0;
  const ctx={setTransform(){},drawImage(){},fillRect(){},save(){},restore(){},rotate(){},translate(){}};
  class Element extends EventTarget {
    constructor(){super();this.dataset={};}
    getContext(){return ctx;}
    focus(){}setAttribute(){}prepend(){}
  }
  const container=new Element(), nodes={};
  container.querySelector=key=>nodes[key] ||= new Element();
  const document=new Element();
  document.createElement=()=>new Element();
  const env={window:{},document,AbortController,
    Image:class{complete=true; naturalWidth=broken?0:80;},
    requestAnimationFrame(fn){frames.set(++frame,fn);return frame;},
    cancelAnimationFrame(id){frames.delete(id);}
  };
  vm.runInNewContext(fs.readFileSync(file,'utf8'),env);
  const game=env.window.TOUR_GAMES.stack;
  assert.equal(game.maxPoints,maxPoints);
  const close=game.start(container,{bestScore:null,reducedMotion,announce(){},done:r=>results.push(r)});
  const step=ms=>{
    const end=now+ms;
    while(now<end) {
      now=Math.min(now+10,end);
      assert(frames.size<=1);
      const jobs=[...frames.values()];frames.clear();
      jobs.forEach(fn=>fn(now));
    }
  };
  const send=(type,data={})=>nodes['.stack-drop'].dispatchEvent(Object.assign(new Event(type),data));
  const press=()=>send('pointerdown',{isPrimary:true,button:0});
  const hide=hidden=>{document.hidden=hidden;document.dispatchEvent(new Event('visibilitychange'));};
  return {step,close,frames,send,press,hide,results,nodes};
}
for(const calm of [true,false]) {
  const a=open(calm,true);
  a.send('pointerdown',{isPrimary:false,button:0});
  a.send('pointerdown',{isPrimary:true,button:2});
  a.send('keydown',{key:' ',repeat:true});
  a.step(500);a.hide(true);a.press();a.step(1000);
  assert.equal(a.frames.size,0);
  a.hide(false);a.press();a.press();a.send('click',{detail:1});a.step(600);
  assert.equal(a.nodes['.stack-left'].textContent,11);
  a.close();a.hide(true);a.hide(false);a.press();a.step(1500);
  assert.equal(a.frames.size,0);
  assert.equal(a.results.length,0);

  const b=open(calm,false);
  for(let i=0;i<12;i++){
    if(i%3===0)b.press();
    if(i%3===1)b.send('keydown',{key:i%2?' ':'Enter'});
    if(i%3===2)b.send('click',{detail:0});
    b.send('keydown',{key:' ',repeat:true});
    b.step(600);
    assert.equal(b.nodes['.stack-left'].textContent,11-i);
  }
  b.step(1500);b.press();b.step(1500);
  assert.equal(b.frames.size,0);assert.equal(b.results.length,1);
  assert.equal(b.results[0].stars,stars(b.nodes['.stack-height'].textContent));
  assert.equal(b.results[0].points,Number(b.nodes['.stack-score'].textContent.replace(/,/g,'')));
  b.close();
}
console.log('Stack: 1,500 rounds, 24–144 Hz, max points, keyboard, pointer, reduced motion, tab freeze and cleanup passed.');
