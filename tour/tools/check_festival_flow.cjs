// node tour/tools/check_festival_flow.cjs — 실제 게임 등록·창 전환·보상 이관 검사. 사용자 저장소는 건드리지 않습니다.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const html = read('index.html');
class Element {
  constructor(tag = 'div') {
    this.tag = tag; this.dataset = {}; this.style = {setProperty(k,v){this[k]=v;}};
    this.children = []; this.listeners = {}; this.text = ''; this.className = '';
    this.classList = { add: c => { this.className += ' ' + c; },
      remove: c => { this.className = this.className.split(' ').filter(v=>v!==c).join(' '); },
      contains: c => this.className.split(' ').includes(c),
      toggle: (c,v) => this.classList[v?'add':'remove'](c) };
  }
  get textContent(){return this.text+this.children.map(e=>e.textContent).join('');}
  set textContent(t){this.text=String(t);this.children=[];}
  get firstElementChild(){return this.children[0];}
  get lastElementChild(){return this.children.at(-1);}
  get childElementCount(){return this.children.length;}
  getContext(){return {};}
  setAttribute(k,v){this[k]=v;}
  removeAttribute(k){delete this[k];}
  append(...nodes){for(let n of nodes){if(typeof n==='string')n=Object.assign(new Element('text'),{text:n}); n.parent=this;this.children.push(n);}}
  prepend(n){n.parent=this;this.children.unshift(n);}
  replaceChildren(...nodes){this.text='';this.children=[];this.append(...nodes);}
  after(n){n.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this)+1,0,n);}
  before(n){n.parent=this.parent;this.parent.children.splice(this.parent.children.indexOf(this),0,n);}
  remove(){this.parent.children=this.parent.children.filter(n=>n!==this);}
  matches(q){return q===this.tag || (q.startsWith('.') && this.classList.contains(q.slice(1))) || (q.startsWith('#') && this.id===q.slice(1));}
  querySelectorAll(q){return this.children.flatMap(n=>[...(n.matches(q)?[n]:[]),...n.querySelectorAll(q)]);}
  querySelector(q){return this.querySelectorAll(q)[0]||null;}
  addEventListener(e,fn,options){(this.listeners[e]??=[]).push({fn,once:!!options?.once});}
  dispatchEvent(e){const list=this.listeners[e.type]||[];this.listeners[e.type]=list.filter(v=>!v.once);for(const {fn} of list)fn(e);}
  click(){assert(!this.disabled&&!this.hidden);this.dispatchEvent({type:'click',target:this,currentTarget:this});this.onclick?.();}
  focus(){} scrollIntoView(){}
  showModal(){assert(!this.open);this.open=true;}
  close(){if(this.open){this.open=false;this.dispatchEvent({type:'close'});}}
}
function setup(saved={},cats=[],locked=false,prior=null) {
  const storage=new Map([['gch-tour-stamps',JSON.stringify(saved)],['gch-tour-cats',JSON.stringify(cats)]]);
  if (prior !== null) storage.set('gch-tour-rewards-before-closing-v1',prior);
  const document=new Element(), lookup={}, events=[], floors=[];
  for(const [,id] of html.matchAll(/\sid="([^"]+)"/g))lookup[id]=Object.assign(new Element(),{id});
  const game=lookup.game, body=lookup['game-body'];
  lookup.stamps.append(lookup['stamps-summary'],lookup['stamps-list']);
  for(const id of ['game-body','game-close','game-story','game-room','game-title','game-status','game-sound'])game.append(lookup[id]);
  for(const id of ['story-invite','story-ending','ai-cover','daily-open'])delete lookup[id];
  document.body=new Element();document.body.append(game);document.append(document.body);
  document.readyState='loading';
  document.getElementById=id=>lookup[id];
  document.createElement=tag=>new Element(tag);
  document.createTextNode=t=>Object.assign(new Element('text'),{text:t});
  document.querySelector=q=>q.split(' ').reduce((node,s)=>node?.querySelectorAll(s)[0],document);
  const ctx=vm.createContext({document,location:{search:'',hash:''},URLSearchParams,
    console:{error(e){throw e;}},setTimeout(){},clearTimeout(){},matchMedia:()=>({matches:true}),
    Image:class extends Element{constructor(){super('img');}},CustomEvent:class{constructor(type,arg){this.type=type;this.detail=arg?.detail;}},
    tourTrack:(key,data)=>events.push({key,...data}),tourAddonHost:{atRoom:(id,anchor)=>floors.push([id,anchor])},
    localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(locked)throw Error('locked');storage.set(k,v);},removeItem:k=>storage.delete(k)}
  });
  ctx.window=ctx;
  for(const [,file] of html.matchAll(/src="(js\/[\w-]+\.js)\?/g)){
    if(!/^js\/(?:campus|star-progress|games|game-.*|.*-engine|tour-data|title-card|festival-story|festival-display|daily)\.js$/.test(file))continue;
    vm.runInContext(read(file),ctx,{filename:file});
  }
  document.dispatchEvent({type:'DOMContentLoaded'});
  return {ctx,api:ctx.tourGame,doc:document,game,body,events,lookup,floors,storage};
}
const env=setup(), {api,body,game,events,lookup,ctx}=env, ids=Array.from(api.progress().games,g=>g.id);
assert.equal(ids.length,26);
assert.equal(api.progress().maxStars,78);
assert.equal(new Set(ids).size,26);
assert.equal(ids.includes('gym'),false);
const story=api.festivalProgress();
assert.deepEqual(Array.from([...story.main,...story.extras],m=>m.id).sort(),[...ids].sort());
for(const id of ids){
  for(const p of ['covers/'+id+'.webp','stamps/'+id+'.png'])assert(fs.existsSync(path.join(__dirname,'../img/games',p)),p);
  assert.equal(ctx.TOUR_GAMES[id].maxStars,3,id);
}
const stampIds=chosen=>Object.fromEntries(chosen.map(id=>[id,{stars:3,at:'2026-12-01'}]));
const cats=['cheese','danpung','kkamang','eunbyeol','bora','hodu','nabi'];
const old=ids.filter(id=>!['closing','rush','stack'].includes(id));
for(const [count,found,title] of [[23,cats,'master'],[23,[],'loop'],[22,[],'star']]){
  const data=stampIds(old.slice(0,count)), first=setup(data,found);
  const p=first.api.progress(),card=first.ctx.TourTitleCard.info();
  assert.equal(p.count,count);assert.equal(p.stars,count*3);assert.equal(card.title.id,title);
  assert.equal(card.unlocked,count===23);assert.equal(first.api.stamps().closing,undefined);
  assert.equal(first.storage.get('gch-tour-stamps'),JSON.stringify(data));
  first.api.openBoard();assert.equal(first.lookup['stamps-reward'].hidden,count!==23);
  first.lookup['stamps-reset-confirm'].click();
  assert.equal(first.api.progress().count,0);assert.equal(first.api.progress().legacyComplete,false);
}
// 24종 시절 이미 해금한 칭호는 남기고, 새 게임 도장은 직접 플레이해야 합니다.
for (const [prior,found,title] of [['none',cats,'master'],['none',[],'loop'],['master',[],'master']]) {
  const data=stampIds([...old,'closing']);
  const previous=setup(data,found,false,prior);
  const progress=previous.api.progress();
  assert.equal(progress.count,24);
  assert.equal(progress.stars,72);
  assert.equal(previous.ctx.TourTitleCard.info().title.id,title);
  assert.equal(previous.storage.get('gch-tour-stamps'),JSON.stringify(data));
  previous.lookup['stamps-reset-confirm'].click();
  assert.equal(previous.api.progress().legacyComplete,false);
}
assert.equal(setup(stampIds(old),cats,false,'none').api.progress().legacyComplete,false);
env.storage.set('gch-tour-stamps',JSON.stringify(stampIds(old)));
assert.equal(api.progress().legacyComplete,false,'no early unlock after a fresh start');
env.storage.delete('gch-tour-stamps');
for(let badges=0;badges<=4;badges++)for(const placed of [false,true]){
  const keys=story.booths.slice(0,badges).flatMap(b=>b.main.map(m=>m.id));
  if(placed)keys.push('booths');
  const f=api.festivalProgress(stampIds(keys));
  assert.equal(f.badges,badges);assert.equal(f.opened,placed&&badges>=2);
  assert.equal(f.completed,placed&&badges===4);assert.equal(f.preview,placed);
}
api.openBoard();assert.equal(lookup['stamps-list'].querySelectorAll('.stamp-item').length,26);
lookup.stamps.close();
assert(api.practice('closing',null,'intro'));assert(body.querySelector('.game-cover-start'));
assert.equal(events.filter(e=>e.key==='tour_game_play').length,0);
body.querySelector('.game-cover-start').click();
assert.equal(events.filter(e=>e.key==='tour_game_play').length,0);
assert.equal(env.floors[0][0],'4');
const select=k=>body.querySelector('.closing-'+k);
const number=n=>parseInt(n.textContent,10);
for(let round=0;round<3;round++){
  const [a,b]=body.querySelectorAll('.closing-amount').map(number);
  const want=[[a,b],[b-a,Math.round((b-a)*100/a)],[a,b,a-b]][round];
  const values=body.querySelectorAll('.closing-number').map(number);
  const i=values.findIndex((v,k)=>v!==want[k]);
  assert(i>=0);
  body.dispatchEvent({type:'click',target:{closest:()=>true}});
  body.querySelectorAll('.closing-field')[i].click();
  let delta=(want[i]-values[i])/(round===1&&i===1?5:1);
  assert(Number.isInteger(delta));
  for(let j=0;j<Math.abs(delta);j++)select(delta<0?'minus':'plus').click();
  select('confirm').click();
  assert(!api.stamps().closing);
  select('next').click();
}
assert.equal(api.stamps().closing.bestScore,900);
assert.equal(api.progress().stars,3);
assert(body.querySelector('.festival-fintech'));
assert.equal(events.filter(e=>e.key==='tour_game_play'&&e.game_id==='closing'&&e.entry_source==='intro').length,1);
assert.equal(events.filter(e=>e.key==='tour_game_complete').length,1);
game.close();
let picked, options;
ctx.TOUR_GAMES.career.start=(container,api)=>{options=api;api.done({stars:3});};
ctx.TOUR_GAMES.phishing.start=(container,api)=>{picked=api;};
assert(api.enter('career','invite_quick'));assert.equal(options.source,'invite_quick');
options.playDept('fintech');assert.equal(picked.source,'career');assert.equal(picked.direct,true);
game.close();
assert.equal(api.enter('missing'),false);
assert.equal(setup({},[],true).api.progress().count,0);
console.log('PASS: 26 registered games, covers, board, legacy titles, explicit reset, 10 opening states, 900-point submission, source tracking, department handoff.');

// 첫 화면에 지도가 자동으로 쓴 해시보다 초대장 요청이 우선입니다.
function dialogStub(){
  const dialog = new Element('dialog'), children = new Map();
  dialog.querySelector = key => {
    if(!children.has(key)) children.set(key,new Element());
    return children.get(key);
  };
  return dialog;
}
for(const hash of ['','#outdoor','#floor-1']){
  const {ctx,doc,lookup}=setup();
  ctx.location.search='?invite=1';
  ctx.tourAddonHost.initialHash=hash;
  lookup['story-invite']=dialogStub();
  vm.runInContext(read('js/festival-story.js'),ctx);
  doc.dispatchEvent({type:'DOMContentLoaded'});
  assert(lookup['story-invite'].open,hash);
}
// 오락실로 복귀하면 그 창까지 닫은 다음에 완주 장면을 한 번만 엽니다.
for(const arcade of [false,true]){
  const earned=story.booths.flatMap(b=>b.main.map(m=>m.id));
  const {ctx,doc,api,lookup,game,storage}=setup(stampIds(earned));
  const ending=lookup['story-ending']=dialogStub(), panel=new Element(), tasks=[];
  ctx.setTimeout=(fn,ms)=>{if(ms===200)tasks.push(fn);};
  const flush=()=>tasks.splice(0).forEach(fn=>fn());
  const query=doc.querySelector;
  doc.querySelector=q=>q==='dialog[open]'?[game,panel,ending].find(e=>e.open):query(q);
  vm.runInContext(read('js/festival-story.js'),ctx);
  ctx.TourArcade={open(){panel.showModal();},addChallenge(){}};
  ctx.TOUR_GAMES.booths.start=(_,a)=>a.done({stars:3,points:10});
  assert(api.practice('booths',arcade?lookup['arcade-open']:null,arcade?'arcade':'practice',true));
  lookup['game-close'].click();
  flush();
  if(arcade){assert(panel.open);assert(!ending.open);panel.close();flush();}
  assert(ending.open);
  assert.equal(storage.get('gch-tour-story-ending-seen'),'3');
  ending.close();flush();assert(!ending.open);
}
for(const blockedRead of [false,true]){
  const {ctx,api,body,game,storage,lookup}=setup({},[],true);
  if(blockedRead)ctx.localStorage.getItem=()=>{throw Error('unavailable');};
  for (const id of ['cafe','bakery']){
    ctx.TOUR_GAMES[id].start=(_,a)=>a.done({stars:3,points:1200});
    assert(api.practice(id,null,'arcade',true));
    assert(body.querySelector('.campus-notice'));
    game.close();
  }
  assert.equal(api.progress().count,2);
  assert.equal(api.festivalProgress().badges,1);
  assert.equal(storage.get('gch-tour-stamps'),'{}');
  api.openBoard();lookup['stamps-reset-confirm'].click();
  assert.equal(api.progress().count,0);
}
// 오락실과 게임의 실제 등록 목록으로 링크 생성·복원·범위 및 도감 분리를 검사합니다.
{
  const {ctx,lookup,api}=setup({},cats);
  const panel=lookup.arcade=dialogStub();
  let copied;
  ctx.navigator={clipboard:{writeText(url){copied=url;}}};
  ctx.URL=URL;
  ctx.location.href='https://example.org/tour/?extra=secret#floor-1';
  function load(search){
    ctx.location.search=search;
    vm.runInContext(read('js/arcade.js'),ctx);
    return ctx.TourArcade;
  }
  const friends=ctx.TourBuddies;
  assert.equal(friends.collected().length,7);
  const eligible='rush stack bakery stairs press bookshop logistics cafe art ai tea phishing closing reconcile paperplane booths interview melody curling'.split(' ');
  for(const id of ids){
    const arcade=load(''), g=ctx.TOUR_GAMES[id], course=id==='rush'?1:undefined;
    const box=new Element(), actions=new Element(), buddy=friends.active(id);
    arcade.addChallenge(box,actions,{id,course,buddy},g.maxPoints);
    if(!eligible.includes(id)){assert.equal(actions.children.length,0);continue;}
    assert(Number.isSafeInteger(g.maxPoints) && g.maxPoints>0,id);
    const copy=actions.querySelector('.arc-copy');assert(copy,id);copy.click();
    const url=new URL(copied);
    assert.equal(url.hash,'');assert(!url.searchParams.has('extra'));
    const challenge=load(url.search).target(id);
    assert.equal(challenge.points,g.maxPoints,id);
    assert.equal(challenge.course,course);
    assert.equal(friends.active(id,challenge)?.id,buddy?.id);
    assert.equal(friends.active(id,{buddy:null}),undefined);
    arcade.addChallenge(box,new Element(),{id,course,challenge,buddy},g.maxPoints-1);
    assert(box.textContent.includes(g.scoreUnit||'점'));
    assert(!load(url.search.replace('beat='+g.maxPoints,'beat='+(g.maxPoints+1))).target(id));
    assert(!load(url.search.replace('beat='+g.maxPoints,'beat=0')).target(id));
    url.searchParams.set('buddy','wrong');
    assert(!load(url.search).target(id));
  }
  ctx.TourStorage.setItem('gch-tour-cats','[]');
  assert.equal(friends.active('rush',load('?game=rush&beat=500&course=2&buddy=cheese').target('rush')).id,'cheese');
  assert.equal(friends.collected().length,0);
  assert.equal(api.progress().count,0);
  load('?arcade=1');
  assert(panel.open);
  assert.equal(panel.querySelector('.arc-list').querySelectorAll('li').length,7);
}
console.log('PASS: invite reloads, deferred ending, temporary progress, 19 challenge links and seven cat abilities.');

// 카페의 첫 라운드 안내는 양쪽 모두 무료이며 나비는 두 번째 주문부터 한 번 도와줍니다.
for (const buddy of [false,true]) {
  const {ctx}=setup();
  ctx.performance={now:()=>0};
  const shell=dialogStub();
  let result;
  ctx.TOUR_GAMES.cafe.start(shell,{direct:true,reducedMotion:true,buddy,announce(){},done:v=>{result=v;}});
  const get=name=>shell.querySelector('.cafe-'+name);
  for(let round=0;round<3;round++){
    if(round>0)get('hint-button').click();
    assert.equal(get('stars').textContent,(!round||buddy&&round===1)?'★★★':'★★☆');
    for(let k=0;k<10&&!get('serve').classList.contains('is-next');k++){
      get('tray').querySelector('.is-next').click();
    }
    get('serve').click();
    get('serve').click();
  }
  assert.equal(result.hints,2);
  assert.equal(result.points,buddy?1400:1300);
}
