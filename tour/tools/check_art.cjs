// Run with node tour/tools/check_art.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

let focused;
class Node {
  constructor() {
    this.children = [];
    this.nodes = new Map();
    this.classList = new Set();
    this.classList.toggle = (k,on) => on ? this.classList.add(k) : this.classList.delete(k);
    this.dataset = {};
    this.style = { setProperty(k,v) { this[k] = v; } };
    this.listeners = {};
  }
  querySelector(selector) {
    if (!this.nodes.has(selector)) this.nodes.set(selector, new Node());
    return this.nodes.get(selector);
  }
  setAttribute(k, v) { this[k] = String(v); }
  append(...items) { this.children.push(...items); }
  addEventListener(event, fn) { this.listeners[event] = fn; }
  click() { if (!this.disabled) this.listeners.click(); }
  focus() { focused = this; }
}

const posters = [];
const ctx = {
  window: { TourFestivalDisplay:{ keep(id,value) {
    assert.equal(id, 'art');
    posters.push(JSON.parse(JSON.stringify(value)));
  }}},
  document: { createElement: () => new Node() }
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/game-art.js'), 'utf8'), ctx);
const game = ctx.window.TOUR_GAMES.art;
function start(buddy=false) {
  const body = new Node(), results = [], messages = [], cues = [];
  const get = id => body.querySelector('.art-'+id);
  const stop = game.start(body, { buddy, direct:true, reducedMotion:true,
    announce: message => messages.push(message), cue: name => cues.push(name), done: result => results.push(result)
  });
  const key = (key,repeat=false) => get('game').listeners.keydown({key,repeat,preventDefault(){}});
  return {get, results, messages, cues, stop, key, paints:get('paints').children};
}

// 빨강, 노랑, 파랑, 흰색 키 순서와 이전 진열대의 RGB 혼합 방식을 보존합니다.
const targets = {
  '교정 단풍잎 주황': ['12',[255,128,0]], '잔디마당 연두': ['223',[158,210,35]],
  '벚꽃 분홍': ['144',[255,145,145]], '맑은 하늘색': ['344',[162,192,231]],
  '포도 보라': ['13',[130,40,150]], '은행잎 노랑': ['1222',[255,213,0]],
  '바닷물 청록': ['233',[50,138,135]], '라일락 연보라': ['134',[165,101,180]],
  '복숭아 살구색': ['1244',[255,182,108]]
};
for (const hints of [false,true]) {
  const seen = new Set();
  for (let replay=0;replay<3;replay++) {
    const buddy = replay === 2;
    const {get, stop, paints, key, results, messages, cues} = start(buddy);
    const colors = [];
    for (let round=0;round<3;round++) {
      assert.equal(get('round').textContent, (round+1)+' / 3');
      assert.equal(get('done').disabled, true);
      assert.equal(focused, paints[0]);
      const title = get('target-name').textContent;
      const [keys,rgb] = targets[title];
      seen.add(title);
      colors.push(rgb);
      assert.equal(get('target').style.backgroundColor, 'rgb('+rgb.join(',')+')');
      if (hints) {
        get('hint').click();
        get('hint').click();
        assert.equal(get('hint').disabled,true);
        assert.match(get('advice').textContent,/방울/);
      }
      for (const digit of keys) {
        if (hints) paints[Number(digit)-1].click();
        else key(digit);
      }
      assert.equal(get('score').textContent,'100%');
      assert.equal(focused,get('done'));
      assert.equal(get('hint').disabled,true);
      assert.match(messages.at(-1),/100%/);
      assert.equal(cues.at(-1),'ribbon');
      assert.equal(get('mix').style.backgroundColor,get('target').style.backgroundColor);
      if (round === 2) assert.match(get('challenge').textContent,/왕관 치즈 완성/);
      get('done').click();
    }
    get('done').click();
    assert.equal(results.length,1);
    assert.equal(game.maxPoints,3000);
    assert.equal(results[0].points,hints ? (buddy ? 2900 : 2850) : 3000);
    assert.equal(results[0].hints,hints ? 3 : 0);
    assert.equal(results[0].stars,3);
    assert.deepEqual(posters.at(-1),colors);
    assert.equal(results[0].extra.children[1].children.length,3);
    stop();
  }
  assert.equal(seen.size,9);
}

// 물감 통 이름과 안내만으로 맞혀 봅니다.
{
  const {get, paints, results} = start();
  const names = ['빨강','노랑','파랑','흰색'];
  for (let round=0;round<3;round++) {
    for (let i=0;i<12 && get('score').textContent !== '100%';i++) {
      const advice = get('advice').textContent;
      if (advice.includes('빼 볼까요')) get('undo').click();
      else {
        const index = names.findIndex(n => advice.startsWith(n));
        paints[index < 0 ? Math.floor(i/2) : index].click();
      }
    }
    assert.equal(get('score').textContent,'100%');
    get('done').click();
  }
  assert.equal(results[0].points,3000);
}

// 8방울 제한, 되돌리기, 비우기, 누르고 있는 키, 중간 종료.
{
  const {get, stop, paints, results, key} = start();
  const count = posters.length;
  key('3',true);
  assert.equal(get('undo').disabled,true);
  for (let n=0;n<10;n++) key('4');
  assert.ok(paints.every(p => p.disabled));
  assert.equal(get('drops').textContent,'8 / 8방울');
  assert.equal(focused,get('undo'));
  key('Backspace');
  assert.ok(paints.every(p => !p.disabled));
  assert.equal(get('drops').textContent,'7 / 8방울');
  get('clear').click();
  assert.equal(get('done').disabled,true);
  assert.equal(get('undo').disabled,true);
  stop();
  key('2');
  get('done').click();
  assert.equal(posters.length,count);
  assert.equal(results.length,0);
}

// 점수와 별은 실제 섞은 색과 목표의 거리로 계산합니다.
{
  const {get, paints, results} = start();
  let total = 0;
  const samples = [[255,0,0],[255,255,0],[40,110,200]];
  for(let round=0;round<3;round++) {
    const [,rgb] = targets[get('target-name').textContent];
    paints[round].click();
    const delta = Math.hypot(...rgb.map((v,i)=>v-samples[round][i]));
    total += Math.max(0,Math.round(100-delta/2.2));
    get('done').click();
  }
  const average = Math.round(total/3);
  assert.equal(results[0].stars, average >= 90 ? 3 : average >= 70 ? 2 : 1);
  assert.equal(results[0].points, total*10);
  assert.deepEqual(posters.at(-1),samples);
}
console.log('Art mixing checks passed.');
