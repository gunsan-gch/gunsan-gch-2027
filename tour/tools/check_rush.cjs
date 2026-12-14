// node tour/tools/check_rush.cjs — 같은 코스 재현, 발판 타이밍, 점수와 게임 창 수명 검사.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const file = name => path.resolve(__dirname, '..', name);
const source = fs.readFileSync(file('js/game-rush.js'),'utf8');
const {jump,create,advance,stars,LAST,STEP,chooseCourse,maxPoints,courses}=require('../js/game-rush.js');
assert.equal(maxPoints,1260);
assert.equal(courses,3);
for (const assist of [false,true]) {
  const run=create(0,assist);
  run.fish=[{x:35,y:23,state:'ahead'}];
  advance(run,()=>{});
  assert.equal(run.caught, assist ? 1 : 0);
}
assert.equal(LAST*STEP,25);
assert.deepEqual([0,99,100,399,400,799,800,1260].map(stars),[0,0,1,1,2,2,3,3]);

function play(course, timing) {
  const run=create(course);
  const taps=timing(run);
  while(run.ticks<LAST){
    if(run.ticks*STEP>=taps[0]) { taps.shift(); jump(run); }
    advance(run,()=>{});
  }
  assert.equal(jump(run),false);
  advance(run,()=>assert.fail('Already finished'));
  assert.equal(run.ticks,LAST);
  assert(run.points>=0 && run.points<=maxPoints);
  return run;
}
function perfect(ahead,gap) {
  return run => [0,...run.obstacles.flatMap(o=>o.high ? [o.t-ahead,o.t-ahead+gap] : [o.t-ahead])];
}
for(let n=0;n<courses;n++){
  assert.deepEqual(create(n), create(n));
  const idle=play(n,()=>[0]);
  assert.equal(idle.points,30);
  assert.equal(idle.cleared,0);
  assert.equal(stars(idle.points),0);
  for(const ahead of [.30,.33,.4,.45,.55]) {
    for(const gap of [.14,.21]){
      const run=play(n,perfect(ahead,gap));
      assert.equal(run.caught,51);
      assert.equal(run.peak,51);
      assert.equal(run.cleared,16);
      assert.equal(run.points,maxPoints,'A perfect score must be reachable on every course');
    }
  }
  const singles=play(n,r=>[0,...r.obstacles.map(o=>o.t-.4)]);
  assert.equal(singles.cleared,16,'Every obstacle can be cleared with one tap');
  assert(singles.points<maxPoints);
  assert(singles.peak<51);
  for(const interval of [.1,.2,.3,.5,.75,1]){
    const spam=play(n,()=>Array.from({length:250},(_,i)=>i*interval));
    assert(spam.points<maxPoints);
  }
}
const first=create(0);
assert(jump(first));assert(jump(first));assert(!jump(first));
while(first.y>24 || first.vy>0) advance(first,()=>{});
assert(!jump(first)); // A third tap just before landing is buffered, not a third jump.
while(first.jumps===2) advance(first,()=>{});
assert.equal(first.jumps,1);
assert.equal(first.buffered,0);
let previous=chooseCourse();
for(let i=0;i<30;i++) {
  const next=chooseCourse();
  assert.notEqual(next,previous);
  previous=next;
}

for(const [name,w,h] of [['sprites',1020,90],['sky',704,160],['field',352,76],['campus',1440,160]]) {
  const png=fs.readFileSync(file('img/games/rush/'+name+'.png'));
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[w,h]);
}

// 실제 게임 등록, 그림을 읽는 도중의 입력과 종료, 키보드, 배경 탭, 결과 화면.
function session(course,reducedMotion) {
  const nodes={}, pending=[], frames=new Map(), cues=[], results=[], views=new Set();
  let now=1,id=0,started=0;
  class Node extends EventTarget {
    style={};
    classList={toggle(){}};
    children=[];
    textContent='';
    setAttribute(name,value){this[name]=value;}
    append(...args){this.children.push(...args);}
    focus(){}
    getContext(){
      return {canvas:this,save(){},restore(){},translate(){},fillRect(){},strokeText(){},fillText(){},
        drawImage(img,x,y){if(img.src.endsWith('campus.png') && arguments.length===3)views.add(x);}
      };
    }
  }
  const window=new Node(), document=new Node(), container=new Node();
  document.createElement=()=>new Node();
  container.querySelector=selector=>nodes[selector] ||= new Node();
  vm.runInNewContext(source,{window,document,AbortController,matchMedia:()=>({matches:false}),
    Image:class {constructor(){pending.push(this);}},
    requestAnimationFrame(fn){frames.set(++id,fn);return id;},
    cancelAnimationFrame(token){frames.delete(token);}
  });
  const game=window.TOUR_GAMES.rush;
  assert.equal(game.courses,courses);
  assert.equal(game.maxPoints,maxPoints);
  const close=game.start(container,{
    course,reducedMotion,bestScore:870,engage(){started++;},announce(){},
    cue(name){cues.push({name,now});},done(result){results.push(result);close();}
  });
  async function load(error=false){
    assert.equal(pending.length,4);
    pending.splice(0).forEach((img,i)=>error && !i ? img.onerror() : img.onload());
    await new Promise(resolve=>setImmediate(resolve));
  }
  const send=(node,type,data={})=>node.dispatchEvent(Object.assign(new Event(type),data));
  function step(ms){
    now+=ms;
    assert(frames.size<=1);
    const calls=[...frames.values()];frames.clear();
    calls.forEach(fn=>fn(now));
  }
  const key=(code,repeat=false)=>send(document,'keydown',{code,repeat});
  const hide=value=>{document.hidden=value;send(document,'visibilitychange');};
  return {nodes,cues,views,results,frames,close,load,send,step,key,hide,
    get now(){return now;},get started(){return started;}};
}

async function exercise() {
  const a=session(0,true);
  a.key('Space'); a.close(); await a.load();
  assert.equal(a.started,0,'Loading may finish after a dialog closes');
  const b=session(2,false);
  await b.load(true);
  assert.match(b.nodes['.rush-jump'].textContent,/다시/);
  b.key('Space'); await b.load();
  assert.match(b.nodes['.rush-best'].textContent,/870/);
  b.key('Space',true);
  b.send(b.nodes.canvas,'pointerdown',{button:2});
  b.send(b.nodes.canvas,'pointerdown',{button:0,isPrimary:false});
  assert.equal(b.started,0);
  b.send(b.nodes.canvas,'pointerdown',{button:0});
  b.step(16);
  b.hide(true);b.key('Space');b.step(1200);
  assert.equal(b.frames.size,0);
  b.hide(false);b.key('Space');
  assert.equal(b.frames.size,1);
  b.key('KeyP');assert.equal(b.frames.size,0);
  b.key('KeyP');assert.equal(b.frames.size,1);
  b.close();b.key('Space');b.step(90);
  assert.equal(b.frames.size,0);assert.equal(b.results.length,0);

  // 신호음을 듣고 170ms 뒤에 반응하고 높은 줄이면 160ms 뒤 한 번 더 뛴다.
  for(const [course,hz,calm,idle] of [[0,24,false,false],[1,60,true,false],[2,120,false,false],[2,30,true,true]]) {
    const s=session(course,calm);
    s.key('Space');
    await s.load();
    const taps=[];
    let seen=0;
    while(s.now<26500) {
      if(taps[0]<=s.now){s.key('Space'); taps.shift();}
      s.step(1000/hz);
      while(seen<s.cues.length) {
        const {name,now}=s.cues[seen++];
        if(!idle && ['roll','ribbon'].includes(name)) taps.push(now+170);
        if(!idle && name==='ribbon') taps.push(now+330);
      }
    }
    assert.equal(s.started,1);assert.equal(s.frames.size,0);assert.equal(s.results.length,1);
    const [result]=s.results;
    assert.deepEqual([result.course,result.stars,result.points],[course,idle?0:3,idle?30:maxPoints]);
    assert.equal(s.cues.filter(c=>c.name==='ribbon').length,4);
    assert.equal(s.cues.filter(c=>c.name==='roll').length,12);
    assert.equal(s.cues.filter(c=>c.name==='bump').length,idle?16:0);
    assert.equal(s.cues.at(-1).name,'clear');
    if(calm)assert.equal(s.views.size,3);else assert(s.views.size>100);
    assert.equal(result.extra.className,'rush-summary');
    const [photo,detail]=result.extra.children;
    assert.equal(photo.width,352);assert.equal(photo.height,80);
    assert.match(detail.children[0].textContent,idle?/3\/51/:/51\/51/);
    assert.match(detail.children[2].textContent,idle?/0\/16/:/16\/16/);
  }
}
exercise().then(()=>console.log('rush OK · 3 courses, scoring, timing, controls, reduced motion and replay'))
  .catch(error=>{console.error(error);process.exitCode=1;});
