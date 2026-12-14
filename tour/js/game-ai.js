/* AI비즈니스실 「AI 광고 문구 고르기」
 * 같은 상품으로 손님 세 명의 취향을 맞힙니다. AI 힌트와 좋아요는 모의 반응이며 서버로 보내지 않습니다.
 * 한 번 게시하면 점수를 확정합니다. 이후 다른 문구를 눌러도 연습용 반응만 바뀝니다.
 */
(() => {
  'use strict';
  const IMG = 'img/games/ai/';
  const imageUrl = file => IMG + file + '?v=20261214';
  // order는 반응이 좋은 순서대로 적은 문구 번호(0부터), comments는 해당 순위의 답장.
  // face는 visitors.png의 행 번호. legacy는 예전 진열대에 저장했던 문구입니다.
  const PRODUCTS = [
    { name: '흰찰쌀보리 쿠키', emoji: '🍪', image: 'product-1.png',
      legacy: ['쉬는 시간, 친구와 쿠키 한 입 나눠요.', '여행 가방에 군산의 보리 향을 담아 가요.', '따뜻한 차 곁에 담백한 보리 쿠키 한 조각.'],
      ads: ['쉬는 시간, 너랑 반씩!', '여행 가방에 담은 군산 한 입', '따뜻한 차 옆엔 보리 쿠키'],
      briefs: [
        { face: 0, target: '매점에 들른 학생', wish: '종 치기 전에 둘이 먹을 간식 없나?', order: [0,2,1],
          comments: ['한 봉지 사서 친구랑 나눠야지!', '쿠키 좋다! 근데 차 마실 틈은 없어.', '난 여기 사는데… 여행 선물인가?'] },
        { face: 1, target: '군산을 떠나는 여행객', wish: '집에서도 군산 여행을 떠올리고 싶어요.', order: [1,2,0],
          comments: ['군산 보리라니! 선물로도 딱이네요.', '보리 맛은 궁금한데 어디서 만들었죠?', '학생들 간식인 줄 알고 지나쳤어요.'] },
        { face: 2, target: '다과 모임의 주최자', wish: '오늘 우린 홍차에 뭘 곁들일까요?', order: [2,0,1],
          comments: ['찻잔 옆에 하나씩 놔야겠어요!', '나누기 좋겠네요. 홍차랑도 어울릴까요?', '여행용 말고 오늘 낼 다과를 찾고 있어요.'] }
      ] },
    { name: '무선 이어폰', emoji: '🎧', image: 'product-2.png',
      legacy: ['창밖 풍경에 오늘의 플레이리스트를 더해요.', '낯선 발음, 내 자리에서 한 번 더 들어요.', '안무 연습할 땐 선 없이 박자를 타요.'],
      ads: ['창밖 풍경에 내 최애곡', '낯선 발음, 한 번 더 듣기', '안무 연습은 선 없이!'],
      briefs: [
        { face: 3, target: '버스로 통학하는 학생', wish: '등굣길 버스에서 노래 듣는 게 낙이야.', order: [0,2,1],
          comments: ['내일 아침에 들을 곡 벌써 정했어!', '리듬은 타고 싶은데 버스에선 앉아 가.', '등굣길만큼은 공부 걱정 안 할래.'] },
        { face: 4, target: '듣기 연습을 하는 학생', wish: '도서관에서 영어 대화를 다시 듣고 싶어.', order: [1,0,2],
          comments: ['안 들리던 부분만 반복해 봐야지!', '음악 듣긴 좋겠는데 공부할 때는?', '여긴 춤추기엔 너무 조용해…'] },
        { face: 5, target: '댄스 동아리원', wish: '팔을 휙 돌려도 뭐가 안 걸렸으면 좋겠어.', order: [2,0,1],
          comments: ['선에 걸릴 일 없겠다. 바로 연습 간다!', '연습곡은 떠올랐어. 움직일 때도 편해?', '지금 맞춰야 하는 건 동작이야!'] }
      ] },
    { name: '보온 텀블러', emoji: '☕', image: 'product-3.png',
      legacy: ['출근길에 주문한 커피, 내 컵에 받아 가요.', '산길에서 쉬어 갈 때 따뜻한 차 한 모금.', '책장을 넘기다 잠깐, 내 책상 위 찻집.'],
      ads: ['출근길 커피, 내 컵에 쏙', '산길에서 뜨끈한 한 모금', '책장을 넘기면 내 방이 찻집'],
      briefs: [
        { face: 6, target: '카페에 들른 직장인', wish: '아침마다 버리는 종이컵이 아까워요.', order: [0,2,1],
          comments: ['주문할 때 이 컵을 내밀면 되겠네요!', '책상에서 마시긴 해요. 카페에선요?', '산에 가는 날보다 출근하는 날이 많아요.'] },
        { face: 7, target: '주말 등산객', wish: '바람 부는 고갯마루에서 몸을 녹이고 싶어요.', order: [1,0,2],
          comments: ['정상에서 마실 따뜻한 차가 떠올라요!', '들고 가기 좋겠어요. 온기도 오래 가나요?', '주말엔 책상에서 멀리 떠날래요.'] },
        { face: 8, target: '독서 모임 회원', wish: '소설 읽다가 일어나면 흐름이 끊겨요.', order: [2,1,0],
          comments: ['책 옆에 두고 끝까지 읽어야겠어요!', '따뜻한 차는 좋지만 모임은 실내예요.', '오늘은 커피 사러 나갈 생각이 없어요.'] }
      ] },
    { name: '치즈 키링', emoji: '🐈', image: 'product-4.png',
      ads: ['너랑 나랑 커플 냥이', '내 가방은 주황 고양이!', '우리 학교 치즈를 집으로'],
      briefs: [
        { face: 0, target: '반이 달라진 단짝', wish: '친구랑 똑같은 걸 하나씩 갖고 싶어.', order: [0,2,1],
          comments: ['우리 둘이 하나씩 딱 맞추자!', '둘 다 치즈 좋아하긴 해. 세트도 있어?', '내 가방 찾는 건 어렵지 않아.'] },
        { face: 5, target: '공연을 마친 댄스부원', wish: '대기실 검은 가방이 다 똑같아서 헷갈려!', order: [1,2,0],
          comments: ['주황색이면 멀리서도 금방 찾겠어!', '귀여운 치즈네. 멀리서도 잘 보일까?', '똑같이 달면 또 헷갈리는걸…'] },
        { face: 1, target: '녹원예술제 방문객', wish: '군산여상에서 만난 고양이가 자꾸 생각나요.', order: [2,1,0],
          comments: ['오늘 봤던 그 치즈다! 기념으로 살래요.', '고양이 예쁘네요. 혹시 학교에 사는 애예요?', '오늘은 저 혼자 왔어요.'] }
      ] },
    { name: '딸기라떼', emoji: '🍓', image: 'product-5.png',
      ads: ['얼음 동동, 더위는 안녕', '분홍빛 한 컷, 한 모금', '씹을수록 톡톡, 딸기 과육'],
      briefs: [
        { face: 3, target: '체육을 마친 학생', wish: '운동장에서 뛰었더니 땀이 줄줄 나.', order: [0,2,1],
          comments: ['시원하겠다! 얼음 가득 부탁해.', '딸기는 좋아. 차갑게도 돼?', '사진 찍기 전에 얼른 더위부터 식힐래.'] },
        { face: 4, target: '이음 취재반 학생', wish: '축제 게시물에 올릴 예쁜 음료를 찾아.', order: [1,2,0],
          comments: ['분홍빛이 포스터랑 찰떡이야!', '딸기가 보이면 예쁘겠다. 색은 어때?', '시원함을 사진에 담긴 어렵겠어.'] },
        { face: 8, target: '딸기 농장 손님', wish: '달콤한 향보다 진짜 딸기가 씹혀야 좋아요.', order: [2,1,0],
          comments: ['과육이 있군요! 한 잔 주세요.', '분홍빛이 예쁘네요. 과일도 들었나요?', '얼음 말고 과일이 씹혀야 하는데…'] }
      ] }
  ];

  const LIKES = [1200, 540, 180];
  const SPEED_BONUS = 0.5;
  const COMBO_BONUS = 300;
  const number = n => n.toLocaleString('ko-KR');
  const portrait = (face, mood) => `${mood*100/3}% ${face*100/8}%`;
  function shuffle(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  // 한 바퀴에 다섯 상품을 모두 만납니다. 새 바퀴에서도 직전 두 판의 상품은 나중에 배정합니다.
  let deck = [], recent = [];
  function nextProduct() {
    if (!deck.length) deck = shuffle(PRODUCTS);
    return deck.find(p => !recent.includes(p));
  }
  function drawProduct() {
    const product = nextProduct();
    deck.splice(deck.indexOf(product), 1);
    recent = [product, recent[0]];
    return product;
  }

  function el(tag, className, text = '') {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }

  function button(className, text, handle) {
    const b = el('button', className, text);
    b.type = 'button';
    b.addEventListener('click', handle);
    return b;
  }

  function start(container, api) {
    const SECONDS = api.buddy ? 20 : 15;
    const state = { round:0, hinted:false, locked:false, stars:0, hints:0, likes:0, combo:0,
      reading:Boolean(api.direct), calm:false, deadline:0, over:false };
    const product = drawProduct();
    const briefs = shuffle(product.briefs);
    const reactions = [];
    let clock, timeout, displayedAds, previousPick, bestPost;
    container.innerHTML = `
      <div class="ai">
        <div class="ai-hud">
          <strong class="ai-progress"></strong>
          <span class="ai-best"></span>
          <b class="ai-sum"></b>
        </div>
        <section class="ai-product" aria-label="홍보 부스">
          <div class="ai-stage" aria-hidden="true">
            <div class="ai-guest"></div>
            <img class="ai-item" width="128" height="128" alt="">
            <span class="ai-fallback" hidden></span>
            <div class="ai-burst"></div>
          </div>
          <h3 class="ai-name"></h3>
          <p class="ai-tag"></p>
          <p class="ai-speech"></p>
        </section>
        <div class="ai-brief" hidden>
          <p class="ai-guide">이 손님이 좋아할 광고는?</p>
          <p>가상 손님 세 명의 취향을 맞혀 봐요.<br>연속 성공하면 좋아요 보너스!</p>
          <button type="button" class="btn btn-primary ai-read">문구 보기 · 손님당 ${SECONDS}초</button>
          <label class="ai-option">
            <input type="checkbox" class="ai-calm">
            시간 제한 없이 <small>속도 보너스 제외</small>
          </label>
        </div>
        <div class="ai-panel" hidden>
          <div class="ai-prompt">
            <b>어떤 광고를 올릴까요?</b>
            <div class="ai-timer" role="timer" aria-label="남은 시간"><span></span><b></b></div>
          </div>
          <div class="ai-choices" role="group" aria-label="광고 문구 후보"></div>
          <button type="button" class="ai-hint" aria-pressed="false">
            <img src="${IMG}ai-bot.png" width="30" height="30" alt="">
            <span>AI 힌트 쓰기 (이번 별 −1)</span>
          </button>
        </div>
        <div class="ai-reaction" hidden>
          <div class="ai-payout">
            <strong class="ai-likes"></strong>
            <span class="ai-bonus"></span>
            <span class="ai-stars" role="img"></span>
          </div>
          <p class="ai-compare-guide">눌러서 반응 비교 <small>기본 좋아요</small></p>
          <div class="ai-compare" role="group" aria-label="다른 문구 반응 보기, 점수는 그대로예요"></div>
          <div class="ai-actions">
            <details class="ai-history" hidden>
              <summary>지난 문구 비교</summary>
              <p></p>
            </details>
            <button type="button" class="btn btn-primary ai-next"></button>
          </div>
        </div>
      </div>`;

    const $ = selector => container.querySelector(selector);
    const root = $('.ai'), visitor = $('.ai-guest');
    const item = $('.ai-item'), speech = $('.ai-speech'), burst = $('.ai-burst');
    const calm = $('.ai-calm'), read = $('.ai-read'), choices = $('.ai-choices');
    const hint = $('.ai-hint'), timer = $('.ai-timer'), bar = $('.ai-timer span'), label = $('.ai-timer b');
    const next = $('.ai-next'), compare = $('.ai-compare'), history = $('.ai-history');
    $('.ai-name').textContent = product.name;
    item.addEventListener('error', () => {
      item.hidden = true;
      $('.ai-fallback').hidden = false;
      $('.ai-fallback').textContent = product.emoji;
    }, {once:true});
    item.src = imageUrl(product.image);
    if (api.bestScore != null) $('.ai-best').textContent = '내 최고 ' + number(api.bestScore);

    function hud() {
      $('.ai-progress').textContent = `손님 ${state.round+1} / ${briefs.length}`;
      const sum = $('.ai-sum');
      sum.textContent = '총 ♥ ' + number(state.likes);
      sum.setAttribute('aria-label', '총 좋아요 ' + number(state.likes));
    }

    function stopClock() {
      cancelAnimationFrame(clock);
      clearTimeout(timeout);
    }

    function startClock() {
      stopClock();
      timer.hidden = state.calm;
      if (state.calm) return;
      state.deadline = performance.now() + SECONDS*1000;
      const tick = () => {
        const left = Math.max(0, state.deadline-performance.now());
        const seconds = Math.ceil(left/1000);
        if (label.textContent !== seconds+'초') {
          label.textContent = seconds+'초';
          timer.classList.toggle('is-low', seconds <= 5);
          if (api.reducedMotion) bar.style.transform = `scaleX(${seconds/SECONDS})`;
        }
        if (!api.reducedMotion) bar.style.transform = `scaleX(${left/(SECONDS*1000)})`;
        if (left > 0 && !state.locked && !state.over) clock = requestAnimationFrame(tick);
      };
      tick();
      timeout = setTimeout(() => pick(null), SECONDS*1000);
    }

    function showHint() {
      if (state.reading || state.locked || state.hinted || state.over) return;
      state.hinted = true;
      state.hints++;
      hint.setAttribute('aria-pressed', 'true');
      $('.ai-hint span').textContent = '점선 문구는 이 손님 취향과 멀어요';
      const weakAd = briefs[state.round].order[2];
      const weak = choices.children[displayedAds.indexOf(weakAd)];
      weak.classList.add('is-dim');
      weak.setAttribute('aria-label', weak.textContent + ', AI가 제외한 문구');
      api.announce(`${product.ads[weakAd]} 문구가 이 손님의 상황과 가장 멀어요. 이번 별은 하나 줄어도 한 개 이상이에요.`);
    }

    function setFace(mood, line) {
      const brief = briefs[state.round];
      visitor.style.backgroundPosition = portrait(brief.face, mood);
      visitor.setAttribute('data-face', mood);
      speech.textContent = line;
      burst.replaceChildren();
      if (mood === 0 || api.reducedMotion) return;
      const icons = mood === 1 ? '♥♥♥♥♥' : mood === 2 ? '♪' : '?';
      for (const icon of icons) burst.append(el('span','',icon));
    }

    // 답장을 바꿔 보더라도 점수, 연속 기록과 최종 포스터는 변경하지 않습니다.
    function preview(ad) {
      if (!state.locked || state.over) return;
      const brief = briefs[state.round];
      const rank = brief.order.indexOf(ad);
      displayedAds.forEach((entry,i) => compare.children[i].setAttribute('aria-pressed', String(ad === entry)));
      setFace(rank+1, brief.comments[rank]);
      api.cue?.('merge', 3-rank);
      api.announce(`${brief.target}. ${brief.comments[rank]} 기본 좋아요 ${number(LIKES[rank])}. 점수는 그대로예요.`);
    }

    function showReaction(ad, rank, likes, stars, speed, combo) {
      const brief = briefs[state.round];
      const timedOut = ad === null;
      const reply = timedOut ? '시간이 다 됐어요! 같이 문구를 살펴봐요.' : brief.comments[rank];
      const mood = timedOut ? 3 : rank+1;
      reactions.push({brief, mood, likes});
      setFace(mood, reply);
      hud();
      $('.ai-likes').textContent = '♥ +' + number(likes);
      $('.ai-bonus').textContent = timedOut ? '시간 초과' :
        [speed ? '속도\u00a0+'+number(speed) : '', combo ? state.combo+'콤보\u00a0+'+number(combo) : ''].filter(Boolean).join('  ');
      const star = $('.ai-stars');
      star.textContent = '★'.repeat(stars) + '☆'.repeat(3-stars);
      star.setAttribute('aria-label', `이번 라운드 별 ${stars}개`);
      compare.replaceChildren();
      for (const [i,entry] of displayedAds.entries()) {
        const reaction = LIKES[brief.order.indexOf(entry)];
        const option = button('ai-alternate', '', () => preview(entry));
        option.setAttribute('aria-keyshortcuts', String(i+1));
        option.setAttribute('aria-pressed', String(entry === ad));
        if (entry === ad) option.append(el('b', 'ai-pick', '내 선택'));
        option.append(el('span', 'ai-copy', product.ads[entry]), el('b','ai-base','♥ '+number(reaction)));
        option.style.setProperty('--reach', (reaction*100/LIKES[0]) + '%');
        compare.append(option);
      }
      history.open = false;
      history.hidden = !previousPick;
      if (previousPick) {
        const last = previousPick;
        const now = LIKES[brief.order.indexOf(last.ad)];
        $('.ai-history p').textContent = `“${product.ads[last.ad]}” · ${last.target} ♥ ${number(last.likes)} → ${brief.target} ♥ ${number(now)}`;
      }
      // 시간 초과는 실제 선택이 없으므로 다음 손님과 비교할 광고가 없습니다.
      previousPick = timedOut ? null : { ad, likes: LIKES[rank], target: brief.target };
      next.textContent = state.round === briefs.length-1 ? '결과 보기' : '다음 손님 →';
      $('.ai-panel').hidden = true;
      $('.ai-reaction').hidden = false;
      container.scrollTop = 0;
      next.focus({preventScroll:true});
      api.announce(`${brief.target}. ${reply} 좋아요 ${number(likes)}. 별 ${stars}개. 다른 문구를 눌러 반응을 비교할 수 있어요.`);
      api.cue?.(timedOut ? 'bump' : rank === 0 ? (state.combo >= 2 ? 'clear' : 'ribbon') : 'merge', 3-rank);
    }

    function pick(ad) {
      if (state.reading || state.locked || state.over) return;
      state.locked = true;
      stopClock();
      const left = state.calm ? 0 : Math.max(0, state.deadline-performance.now())/(SECONDS*1000);
      if (!state.calm && left === 0) ad = null;
      const rank = ad === null ? 2 : briefs[state.round].order.indexOf(ad);
      state.combo = rank === 0 ? state.combo+1 : 0;
      const speed = ad === null ? 0 : Math.round(LIKES[rank]*left*SPEED_BONUS);
      const combo = Math.max(0, state.combo-1)*COMBO_BONUS;
      const likes = ad === null ? 0 : LIKES[rank]+speed+combo;
      // 기존 도장 규칙대로 시간 초과도 별 한 개를 남겨요.
      const stars = Math.max(1, 3-rank-Number(state.hinted));
      state.stars += stars;
      state.likes += likes;
      if (ad !== null && (!bestPost || likes > bestPost.likes)) bestPost = {ad, likes};
      showReaction(ad, rank, likes, stars, speed, combo);
    }

    function nextRound() {
      if (!state.locked || state.over) return;
      if (state.round < briefs.length-1) {
        state.round++;
        startRound();
        return;
      }
      state.over = true;
      const extra = el('section', 'ai-total');
      extra.setAttribute('aria-label', '총 좋아요 '+number(state.likes));
      for (const {brief, mood, likes} of reactions) {
        const fan = el('div', 'ai-fan');
        const photo = el('span', 'ai-photo');
        photo.style.backgroundPosition = portrait(brief.face, mood);
        fan.setAttribute('role', 'img');
        fan.setAttribute('aria-label', brief.target+', 좋아요 '+number(likes));
        fan.append(photo, el('b', 'ai-gain', '♥ '+number(likes)));
        extra.append(fan);
      }
      // 이전 진열대의 [상품, 문구]와 개편 후 [상품, 문구, 2]를 구별합니다.
      if (bestPost) window.TourFestivalDisplay?.keep('ai', [PRODUCTS.indexOf(product), bestPost.ad, 2]);
      api.done({ stars:Math.max(1,Math.round(state.stars/briefs.length)), hints:state.hints, extra, points:state.likes });
    }

    function startRound() {
      const brief = briefs[state.round];
      Object.assign(state, { hinted:false, locked:false });
      hud();
      $('.ai-tag').textContent = brief.target;
      setFace(0, brief.wish);
      choices.replaceChildren();
      displayedAds = shuffle(brief.order);
      displayedAds.forEach((ad,i) => {
        const choice = button('ai-choice', `${i+1}. ${product.ads[ad]}`, () => pick(ad));
        choice.setAttribute('aria-keyshortcuts', String(i+1));
        choices.append(choice);
      });
      hint.setAttribute('aria-pressed','false');
      $('.ai-hint span').textContent = 'AI 힌트 쓰기 (이번 별 −1)';
      $('.ai-reaction').hidden = true;
      $('.ai-brief').hidden = !state.reading;
      $('.ai-panel').hidden = state.reading;
      container.scrollTop = 0;
      api.announce(`${state.round+1}번째 손님, ${brief.target}. ${product.name}. ${brief.wish}`);
      if (state.reading) read.focus({preventScroll:true});
      else begin();
    }

    function begin() {
      state.reading = false;
      $('.ai-brief').hidden = true;
      $('.ai-panel').hidden = false;
      choices.children[0].focus({preventScroll:true});
      startClock();
    }

    history.addEventListener('toggle', () => {
      if (history.open && !state.over) history.scrollIntoView({ block:'nearest' });
    });
    calm.addEventListener('change', () => {
      if (!state.reading || state.over) return;
      state.calm = calm.checked;
      read.textContent = state.calm ? '천천히 문구 보기' : `문구 보기 · 손님당 ${SECONDS}초`;
    });
    read.addEventListener('click', () => { if (state.reading && !state.over) begin(); });
    hint.addEventListener('click', showHint);
    next.addEventListener('click', nextRound);
    root.addEventListener('keydown', event => {
      if (event.repeat && event.key === 'Enter') event.preventDefault();
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || state.reading || state.over) return;
      if (!/^[123]$/.test(event.key)) return;
      event.preventDefault();
      const i = Number(event.key)-1;
      (state.locked ? compare : choices).children[i].click();
    });
    startRound();
    return () => { state.over = true; stopClock(); };
  }

  window.TOUR_GAMES = window.TOUR_GAMES || {};
  window.TOUR_GAMES.ai = {
    title:'AI 광고 문구 고르기', button:'📣 광고 문구 고르기 체험', room:'AI비즈니스실', naver:'Ai',
    maxStars:3, maxPoints:3 * LIKES[0] * (1 + SPEED_BONUS) + 3 * COMBO_BONUS, scoreUnit:' 좋아요',
    stamp:'AI비즈니스실 도장 획득!',
    message:'AI마케팅과에서는 콘텐츠를 만들고 반응 데이터를 분석해요.',
    cta:{ href:'../index.html#marketing', label:'AI마케팅과 알아보기 →' },
    retryLabel: () => '다시 하기 · ' + nextProduct().name,
    poster(value) {
      if (!Array.isArray(value) || !Number.isInteger(value[0]) || !Number.isInteger(value[1])) return null;
      const product = PRODUCTS[value[0]];
      if (!product) return null;
      const line = (value[2] === 2 ? product.ads : product.legacy)?.[value[1]];
      return line ? { name:product.name, line, image:imageUrl(product.image) } : null;
    },
    start
  };
})();
