// Run with node tour/tools/check_ai.cjs.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

class Node {
  constructor() {
    this.children = [];
    this.nodes = new Map();
    this.classList = new Set();
    this.classList.toggle = (name, on) => on ? this.classList.add(name) : this.classList.delete(name);
    this.style = { setProperty(k,v) { this[k] = v; } };
    this.listeners = {};
  }
  querySelector(selector) {
    if (!this.nodes.has(selector)) this.nodes.set(selector, new Node());
    return this.nodes.get(selector);
  }
  setAttribute(key, value) { this[key] = String(value); }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  addEventListener(event, fn) { this.listeners[event] = fn; }
  click() { if (!this.disabled) this.listeners.click(); }
  focus() { focused = this; }
}

let focused, now = 0, id = 0;
const timers = new Map(), frames = new Map(), posters = [];
const context = {
  window: { TourFestivalDisplay: { keep(game, ad) { assert.equal(game,'ai'); posters.push(ad); } } },
  document: { createElement: () => new Node() },
  requestAnimationFrame(fn) { frames.set(++id,fn); return id; },
  cancelAnimationFrame(i) { frames.delete(i); },
  performance: { now: () => now },
  setTimeout(fn, delay) { timers.set(++id, {fn, delay}); return id; },
  clearTimeout(i) { timers.delete(i); }
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/game-ai.js'), 'utf8'), context);
const game = context.window.TOUR_GAMES.ai;
const best = {
  '매점에 들른 학생': '쉬는 시간', '군산을 떠나는 여행객': '여행 가방', '다과 모임의 주최자': '따뜻한 차',
  '버스로 통학하는 학생': '창밖 풍경', '듣기 연습을 하는 학생': '낯선 발음', '댄스 동아리원': '안무 연습',
  '카페에 들른 직장인': '출근길', '주말 등산객': '산길에서', '독서 모임 회원': '책장을',
  '반이 달라진 단짝': '너랑 나랑', '공연을 마친 댄스부원': '내 가방', '녹원예술제 방문객': '우리 학교',
  '체육을 마친 학생': '얼음 동동', '이음 취재반 학생': '분홍빛', '딸기 농장 손님': '씹을수록'
};

function start(options = {}) {
  const body = new Node(), results = [], messages = [], cues = [];
  const get = id => body.querySelector('.ai-' + id);
  const bestAd = () => get('choices').children.find(b => b.textContent.includes(best[get('tag').textContent]));
  const key = (key, repeat = false) => {
    let stopped = false;
    body.querySelector('.ai').listeners.keydown({ key, repeat, preventDefault() { stopped = true; } });
    return stopped;
  };
  const stop = game.start(body, {
    reducedMotion: true,
    announce: msg => messages.push(msg),
    cue: name => cues.push(name),
    done: value => results.push(value),
    ...options
  });
  return { get, bestAd, key, stop, results, messages, cues };
}

// 다섯 상품을 한 번씩, 다시 힌트를 켜고 한 번씩. 직전 두 판과 다른 상품으로 시작한다.
const campaigns = [], allGuests = new Set();
let replay;
for (let i = 0; i < 10; i++) {
  const buddy = i === 9;
  const {get, bestAd, stop, results, messages} = start({buddy});
  const guests = new Set(), hinted = i >= 5;
  const product = get('name').textContent;
  if (replay) assert.ok(replay.includes(product));
  assert.ok(!campaigns.slice(-2).includes(product));
  campaigns.push(product);
  let previousAd;
  for (let round = 0; round < 3; round++) {
    assert.equal(timers.size, 1);
    assert.equal(timers.values().next().value.delay, buddy ? 20000 : 15000);
    assert.equal(get('name').textContent, product);
    const guest = get('tag').textContent, wish = get('speech').textContent;
    guests.add(guest);
    allGuests.add(guest);
    const buttons = get('choices').children, ad = bestAd();
    assert.ok(ad, guest);
    assert.equal(buttons.length, 3);
    assert.equal(get('hint')['aria-pressed'], 'false');
    if (hinted) {
      get('hint').click();
      get('hint').click();
      assert.equal(get('hint')['aria-pressed'], 'true');
      assert.equal(buttons.filter(b => b.classList.has('is-dim')).length, 1);
      assert.equal(ad.classList.has('is-dim'), false);
    }
    ad.click();
    assert.equal(timers.size, 0);
    assert.equal(frames.size, 0);
    assert.ok(messages.at(-1).includes(guest));
    assert.notEqual(get('speech').textContent, wish);
    assert.equal(get('stars')['aria-label'], '이번 라운드 별 ' + (hinted ? 2 : 3) + '개');
    assert.equal(get('history').hidden, !round);
    if (round) {
      const comparison = get('history p').textContent;
      assert.ok(comparison.includes(previousAd));
      assert.match(comparison, /1,200 → .*♥ (540|180)$/);
    }
    previousAd = ad.textContent.slice(3);
    // 다른 문구와 세 가지 표정을 둘러봐도 원래의 점수와 포스터는 그대로입니다.
    const reactions = get('compare').children, replies = new Set(), faces = new Set();
    const score = get('sum').textContent;
    assert.equal(reactions.length, 3);
    for (const [j, reaction] of reactions.entries()) {
      reaction.click();
      replies.add(get('speech').textContent);
      faces.add(get('guest')['data-face']);
      assert.equal(reaction['aria-pressed'], 'true');
      assert.equal(reactions.filter(b => b['aria-pressed'] === 'true').length, 1);
      assert.equal(reaction.children.at(-2).textContent, buttons[j].textContent.slice(3));
      if (buttons[j].classList.has('is-dim')) assert.equal(reaction.children.at(-1).textContent, '♥ 180');
      assert.equal(get('burst').children.length, 0);
      assert.equal(get('sum').textContent, score);
    }
    assert.equal(replies.size, 3);
    assert.equal(faces.size, 3);
    assert.equal(focused, get('next'));
    get('next').click();
  }
  get('next').click();
  assert.equal(results.length, 1);
  assert.equal(guests.size, 3);
  assert.equal(results[0].stars, hinted ? 2 : 3);
  assert.equal(results[0].hints, hinted ? 3 : 0);
  // 정지된 시계에서 기본 1,200 × 3 + 속도 600 × 3 + 연속 300 + 600 = 6,300
  assert.equal(results[0].extra['aria-label'], '총 좋아요 6,300');
  assert.deepEqual(results[0].extra.children.map(f => f.children[1].textContent),
    ['♥ 1,800','♥ 2,100','♥ 2,400']);
  assert.equal(results[0].points, 6300);
  assert.equal(game.maxPoints, results[0].points);
  assert.equal(posters.length, i+1);
  assert.equal(game.poster(posters.at(-1)).line, previousAd);
  assert.equal(game.poster(posters.at(-1)).name, product);
  replay = game.retryLabel();
  stop();
}
assert.equal(new Set(campaigns.slice(0, 5)).size, 5);
assert.equal(new Set(campaigns.slice(5)).size, 5);
assert.equal(allGuests.size, Object.keys(best).length);

// 첫 안내, 시간 제한 해제, 키보드 조작, 연속 점수와 움직임 켜기.
{
  const {get, key, bestAd, results, stop, cues} = start({direct:true, reducedMotion:false, bestScore:6300});
  assert.equal(focused, get('read'));
  assert.equal(timers.size, 0);
  assert.equal(key('1'), false);
  assert.equal(get('best').textContent, '내 최고 6,300');
  get('calm').checked = true;
  get('calm').listeners.change();
  get('read').click();
  for (let round=0; round<3; round++) {
    assert.equal(timers.size, 0);
    assert.equal(get('timer').hidden, true);
    now += 30000;
    const choices = get('choices').children;
    assert.equal(focused, choices[0]);
    assert.equal(key('1', true), false);
    assert.equal(key(String(choices.indexOf(bestAd())+1)), true);
    assert.equal(get('burst').children.length, 5);
    assert.equal(cues.at(-1), round ? 'clear' : 'ribbon');
    key('1');
    get('next').click();
  }
  assert.equal(results[0].points, 4500);
  assert.equal(results[0].stars, 3);
  stop();
}

// 제한 시각이 지난 입력도 시간 초과입니다. 대체 반응은 득점도 게시도 하지 않습니다.
{
  const count = posters.length;
  const {get, results, stop, bestAd, cues} = start();
  for (let round=0; round<3; round++) {
    const timer = timers.values().next().value;
    now += timer.delay;
    if (round === 1) bestAd().click();
    else timer.fn();
    bestAd().click();
    assert.equal(get('bonus').textContent, '시간 초과');
    assert.equal(cues.at(-1), 'bump');
    assert.equal(get('history').hidden, true);
    get('compare').children[0].click();
    get('next').click();
  }
  assert.equal(results[0].points, 0);
  assert.equal(results[0].stars, 1);
  assert.equal(posters.length, count);
  stop();
}

// 도중에 닫으면 타이머와 연속 입력을 정리합니다.
{
  const {get, results, stop, bestAd} = start();
  now += 7500;
  bestAd().click();
  assert.equal(get('likes').textContent, '♥ +1,500');
  get('next').click();
  stop();
  bestAd().click();
  get('next').click();
  assert.equal(timers.size, 0);
  assert.equal(frames.size, 0);
  assert.equal(results.length, 0);
}

// 이전 진열대도 원래 선택한 글을 그대로 보입니다.
assert.equal(game.poster([0,0]).line, '쉬는 시간, 친구와 쿠키 한 입 나눠요.');
assert.equal(game.poster([1,1]).line, '낯선 발음, 내 자리에서 한 번 더 들어요.');
assert.equal(game.poster([2,2]).line, '책장을 넘기다 잠깐, 내 책상 위 찻집.');
for (const invalid of [null, [], [-1,0], [0,9], [5,0,2], ['1',0]]) assert.equal(game.poster(invalid), null);
console.log('AI campaign checks passed.');
