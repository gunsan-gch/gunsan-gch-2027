/* =========================================================================
   픽셀 학교 투어 — 카페실습실 「음료 만들기 체험」
   손님 주문에 맞게 컵과 재료를 눌러 담고 [음료 내기]를 누르는 3라운드 게임입니다 (1분 안팎).
   주문·재료·문구는 맨 위 목록만 고치면 됩니다. 창 열기·결과 화면·도장 저장은 games.js가 맡습니다.

   규칙
   - 컵을 맨 먼저 고릅니다. 컵 없이 재료를 누르면 "먼저 컵을 골라요".
   - 재료는 순서 상관없이 구성이 정확히 같으면 정답. 담긴 재료를 다시 누르면 뺍니다.
   - 첫 잔은 재료 순서를 안내합니다. 라운드마다 별 3개로 시작, [레시피 보기]·틀린 음료마다 1개씩 줄고 최소 1개. 최종 별은 세 라운드 평균(최대 3개).
   ========================================================================= */

(() => {
  const IMG = 'img/games/cafe/';
  const ART = '?v=20261214-break1';

  /* ---------- 선생님이 고칠 수 있는 데이터 ---------- */

  // 재료 9개 (3×3 순서대로). cup이 있으면 컵 — 맨 먼저 골라야 하고 하나만 들어갑니다.
  // emoji는 그림(img/games/cafe/<id>.png)을 못 불러올 때 대신 보여 주는 글자입니다.
  const INGREDIENTS = [
    { id: 'cup-ice', name: '투명컵', cup: 'ice', emoji: '🥤' },
    { id: 'cup-mug', name: '머그컵', cup: 'mug', emoji: '☕' },
    { id: 'ice', name: '얼음', emoji: '🧊' },
    { id: 'shot', name: '에스프레소 샷', emoji: '🟫' },
    { id: 'water', name: '물', emoji: '💧' },
    { id: 'milk', name: '우유', emoji: '🥛' },
    { id: 'steamed-milk', name: '스팀우유', emoji: '🫧' },
    { id: 'vanilla', name: '바닐라 시럽', emoji: '🍯' },
    { id: 'strawberry', name: '딸기청', emoji: '🍓' }
  ];

  // 라운드별 주문. recipe는 재료 id 목록 (컵 하나 + 재료들, 순서는 상관없음). customer는 손님 그림 번호
  // 2026-11-26 게임성: 아래 7가지 주문 중 3개를 판마다 무작위로 골라요 (같은 음료는 한 판에 한 번만).
  const ORDERS = [
    { drink: '아이스 아메리카노', image: 'drink-americano.png', customer: 1, who: '학생', say: '아이스 아메리카노 한 잔 주세요!',
      recipe: ['cup-ice', 'ice', 'water', 'shot'] },
    { drink: '따뜻한 카페라떼', image: 'drink-hot-latte.png', customer: 2, who: '선생님', say: '따뜻한 카페라떼 한 잔 부탁해요.',
      recipe: ['cup-mug', 'shot', 'steamed-milk'] },
    { drink: '아이스 바닐라라떼', image: 'drink-vanilla-latte.png', customer: 3, who: '학부모', say: '아이스 바닐라라떼로 주세요.',
      recipe: ['cup-ice', 'vanilla', 'ice', 'milk', 'shot'] },
    { drink: '따뜻한 아메리카노', image: 'drink-hot-americano.png', customer: 2, who: '선생님', say: '따뜻한 아메리카노 한 잔이요. 우유는 빼 주세요.',
      recipe: ['cup-mug', 'water', 'shot'] },
    { drink: '아이스 카페라떼', image: 'drink-iced-latte.png', customer: 1, who: '학생', say: '아이스 카페라떼요! 시럽은 안 넣어도 돼요.',
      recipe: ['cup-ice', 'ice', 'milk', 'shot'] },
    { drink: '딸기라떼', image: 'drink-strawberry-latte.png', customer: 1, who: '학생', say: '커피 말고… 시원한 딸기라떼 주세요!',
      recipe: ['cup-ice', 'ice', 'strawberry', 'milk'] },
    { drink: '따뜻한 바닐라라떼', image: 'drink-hot-vanilla-latte.png', customer: 3, who: '학부모', say: '따뜻한 바닐라라떼 한 잔 부탁드려요.',
      recipe: ['cup-mug', 'vanilla', 'shot', 'steamed-milk'] }
  ];
  const ORDERS_PER_GAME = 3;

  const STARS_PER_ROUND = 3;   // 라운드 시작 별 수 (힌트·실수마다 1개씩 줄고 최소 1개)
  const STAMP_TEXT = '카페실습실 도장 획득!';
  const RESULT_TEXT = '카페비즈과에서는 음료 만들기와 카페 운영을 직접 실습해요.';   // ※ 학교 확인 후 바뀔 수 있는 문구
  const DEPT_LINK = { href: '../index.html#cafe', label: '카페비즈과 알아보기 →' };   // 학과 소개의 카페비즈과 탭

  /* ---------- 도우미 ---------- */

  const byId = Object.fromEntries(INGREDIENTS.map(item => [item.id, item]));
  const names = ids => ids.map(id => byId[id]?.name || id).join(', ');
  // 받침에 따라 을/를
  const object = word => {
    const code = word.charCodeAt(word.length - 1);
    return code >= 0xAC00 && code <= 0xD7A3 && (code - 0xAC00) % 28 ? `${word}을` : `${word}를`;
  };
  const starText = n => '★'.repeat(n) + '☆'.repeat(Math.max(0, STARS_PER_ROUND - n));

  /* ---------- 게임 ---------- */

  function start(container, api) {
    // 일곱 메뉴를 편향 없이 섞고, 한 번에 손님 세 명을 만납니다.
    const menu = [...ORDERS];
    for (let i = menu.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [menu[i],menu[j]] = [menu[j],menu[i]];
    }
    const orders = menu.slice(0, ORDERS_PER_GAME);
    let roundStarted, points = 0;
    const state = { round: 0, cup: null, items: [], penalty: 0, hinted: false, locked: false, stars: [], hints: 0 };

    container.innerHTML = `
      <div class="cafe">
        <div class="cafe-top">
          <div class="cafe-customer">
            <img width="128" height="128" alt="">
          </div>
          <div class="cafe-bubble">
            <span class="cafe-who"></span>
            <p class="cafe-order"></p>
          </div>
          <div class="cafe-score">
            <span class="cafe-round"></span>
            <span class="cafe-stars" role="img"></span>
          </div>
        </div>
        <div class="cafe-stage">
          <div class="cafe-cup" data-cup="">
            <span class="cafe-cup-hint" aria-hidden="true">컵을 골라요</span>
            <div class="cafe-layers"></div>
          </div>
          <img class="cafe-finished" width="144" height="144" alt="" hidden>
        </div>
        <p class="cafe-message" role="status" aria-live="polite"></p>
        <div class="cafe-tray" role="group" aria-label="컵과 재료 (담긴 재료를 다시 누르면 빼요)">
          <p class="cafe-tray-help">재료를 다시 누르면 빠져요.</p>
        </div>
        <div class="cafe-actions">
          <button type="button" class="btn cafe-hint-button" aria-pressed="false">힌트 −★1</button>
          <button type="button" class="btn cafe-reset">컵 비우기</button>
          <button type="button" class="btn btn-primary cafe-serve">음료 내기</button>
        </div>
      </div>`;

    const $ = selector => container.querySelector(selector);
    const customerImg = $('.cafe-customer img');
    const customerBox = $('.cafe-customer');
    const whoEl = $('.cafe-who');
    const orderEl = $('.cafe-order');
    const roundEl = $('.cafe-round');
    const starsEl = $('.cafe-stars');
    const cupEl = $('.cafe-cup');
    const finishedImg = $('.cafe-finished');
    const layersEl = $('.cafe-layers');
    const messageEl = $('.cafe-message');
    const tray = $('.cafe-tray');
    const hintButton = $('.cafe-hint-button');
    const resetButton = $('.cafe-reset');
    const serveButton = $('.cafe-serve');
    finishedImg.addEventListener('error', () => {
      finishedImg.hidden = true;
      cupEl.hidden = false;
    });

    // 손님 그림을 못 불러오면 이모지로
    const CUSTOMER_EMOJI = ['🧑‍🎓', '🧑‍🏫', '🧑'];
    customerImg.addEventListener('error', () => {
      customerImg.hidden = true;
      customerBox.dataset.emoji = CUSTOMER_EMOJI[(orders[state.round].customer - 1) % CUSTOMER_EMOJI.length];
    });

    // 재료 버튼 9개
    const buttons = {};
    for (const item of INGREDIENTS) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn cafe-ing' + (item.cup ? ' is-cup' : '');
      button.dataset.id = item.id;
      button.setAttribute('aria-pressed', 'false');
      const img = document.createElement('img');
      img.src = IMG + item.id + '.png' + ART;
      img.width = 48; img.height = 48;
      img.alt = '';
      img.addEventListener('error', () => {
        const emoji = document.createElement('span');
        emoji.className = 'cafe-ing-emoji';
        emoji.setAttribute('aria-hidden', 'true');
        emoji.textContent = item.emoji;
        img.replaceWith(emoji);
      }, { once: true });
      const label = document.createElement('span');
      label.className = 'cafe-ing-name';
      label.textContent = item.name;
      button.append(img, label);
      button.addEventListener('click', () => pick(item));
      tray.append(button);
      buttons[item.id] = button;
    }

    const say = text => { messageEl.textContent = text; };
    const shake = () => {
      if (api.reducedMotion) return;
      cupEl.classList.remove('is-shake');
      void cupEl.offsetWidth;   // 같은 애니메이션을 다시 시작하기 위해
      cupEl.classList.add('is-shake');
    };

    function updateStars() {
      const left = Math.max(1, STARS_PER_ROUND - state.penalty);
      starsEl.textContent = starText(left);
      starsEl.setAttribute('aria-label', `이번 라운드 별 ${left}개`);
    }

    /** 컵·담긴 재료·버튼 눌림 상태를 화면에 반영. fresh는 방금 넣은 재료(떨어지는 움직임) */
    function render(fresh = null) {
      cupEl.dataset.cup = state.cup ? byId[state.cup].cup : '';
      layersEl.replaceChildren();
      for (const id of state.items) {
        const layer = document.createElement('span');
        layer.className = 'cafe-layer' + (id === fresh && !api.reducedMotion ? ' is-new' : '');
        layer.dataset.ing = id;
        layersEl.append(layer);
      }
      const guided = state.round === 0 || state.hinted;
      const recipe = orders[state.round].recipe;
      const extra = state.items.find(id => !recipe.includes(id));
      const next = state.cup !== recipe[0] ? recipe[0] : extra || recipe.slice(1).find(id => !state.items.includes(id));
      for (const [id, button] of Object.entries(buttons)) {
        const selected = id === state.cup || state.items.includes(id);
        button.setAttribute('aria-pressed', String(selected));
        button.classList.toggle('is-next', guided && id === next);
        button.setAttribute('aria-label', byId[id].name + (guided && id === next ? selected ? ' 빼기' : ' 선택하기' : ''));
      }
      serveButton.classList.toggle('is-next', guided && !next);
      if (!guided) return;
      if (!next) say('완성! 음료 내기를 눌러요.');
      else if (next === extra) say(object(byId[next].name) + ' 다시 눌러 빼요.');
      else say((!state.cup ? '먼저 ' : '이번엔 ') + object(byId[next].name) + ' 눌러요.');
    }

    function pick(item) {
      if (state.locked) return;
      if (item.cup) {
        roundStarted ??= performance.now();
        if (state.cup === item.id) return say(`${object(item.name)} 이미 골랐어요.`);
        state.cup = item.id;
        api.cue?.('merge',1);
        say(`${object(item.name)} 골랐어요. 이제 재료를 담아요.`);
        return render();
      }
      if (!state.cup) { shake(); return say('먼저 컵을 골라요.'); }
      if (state.items.includes(item.id)) {
        state.items = state.items.filter(id => id !== item.id);
        say(`${object(item.name)} 뺐어요.`);
        return render();
      }
      state.items.push(item.id);
      api.cue?.('merge',state.items.length + 1);
      say(`${object(item.name)} 넣었어요.`);
      render(item.id);
    }

    function resetCup() {
      if (state.locked) return;
      state.cup = null;
      state.items = [];
      say('다시 컵부터 골라요.');
      render();
    }

    function showHint() {
      if (state.locked) return;
      const order = orders[state.round];
      roundStarted ??= performance.now();
      if (state.round === 0 || state.hinted) return render();
      state.hinted = true;
      hintButton.setAttribute('aria-pressed', 'true');
      hintButton.textContent = '힌트 켜짐';
      const free = api.buddy && state.hints === 0;
      state.hints++;
      if (!free) state.penalty++;
      updateStars();
      render();
      api.announce((free ? '나비가 도와줬어요. ' : '별 하나를 썼어요. ') + names(order.recipe) + ' 순서로 눌러요.');
    }

    function serve() {
      if (state.locked) { nextRound(); return; }
      if (!state.cup) { shake(); return say('먼저 컵을 골라요.'); }
      const order = orders[state.round];
      const want = new Set(order.recipe);
      const have = new Set([state.cup, ...state.items]);
      const missing = order.recipe.filter(id => !have.has(id));
      const extra = [...have].filter(id => !want.has(id));
      if (!missing.length && !extra.length) return succeed(order);

      state.penalty++;
      updateStars();
      shake();
      api.cue?.('bump');
      const parts = [];
      if (missing.length) parts.push(`빠진 재료: ${names(missing)}`);
      if (extra.length) parts.push(`더 들어간 재료: ${names(extra)}`);
      say(`앗, ${order.drink}가 아니에요. ${parts.join(' · ')}. 고쳐서 다시 내 봐요.`);
    }

    function succeed(order) {
      const stars = Math.max(1, STARS_PER_ROUND - state.penalty);
      state.stars.push(stars);
      // 점수: 별 1개당 100점 + 빨리 낼수록 보너스 (25초 안에서 1초 빠를 때마다 8점, 최대 200점)
      const secondsTaken = (performance.now() - roundStarted) / 1000;
      const earned = stars * 100 + Math.max(0, Math.round((25 - secondsTaken) * 8));
      points += earned;
      api.cue?.('ribbon');
      serveButton.classList.remove('is-next');
      for (const button of Object.values(buttons)) {
        button.disabled = true;
        button.classList.remove('is-next');
      }
      state.locked = true;
      customerBox.classList.add('is-happy');
      cupEl.classList.add('is-served');
      finishedImg.src = IMG + order.image + ART;
      finishedImg.alt = `완성된 ${order.drink}`;
      finishedImg.hidden = false;
      cupEl.hidden = true;
      whoEl.textContent = `${order.who} 손님`;
      orderEl.textContent = `고마워요! 딱 제가 원하던 ${order.drink}예요.`;
      hintButton.disabled = true;
      resetButton.disabled = true;
      const last = state.round === orders.length - 1;
      serveButton.textContent = last ? '결과 보기' : '다음 손님 →';
      serveButton.focus({ preventScroll: true });
      say(`${order.drink} 완성! +${earned}점`);
    }

    function nextRound() {
      if (state.round >= orders.length - 1) {
        // 최종 별은 라운드 평균(반올림) — 모든 게임이 최대 3개로 같음
        const sum = state.stars.reduce((a, b) => a + b, 0);
        window.TourFestivalDisplay?.keep('cafe', orders.map(order => ORDERS.indexOf(order)));
        api.done({ stars: Math.max(1, Math.round(sum / orders.length)), hints: state.hints, points });
        return;
      }
      state.round++;
      startRound();
    }

    function startRound() {
      const order = orders[state.round];
      // 초대장에서 바로 온 손님에게는 주문을 읽고 첫 컵을 고를 시간을 줍니다.
      roundStarted = api.direct && state.round === 0 ? null : performance.now();
      Object.assign(state, { cup: null, items: [], penalty: 0, hinted: false, locked: false });
      customerBox.classList.remove('is-happy');
      cupEl.classList.remove('is-served');
      cupEl.hidden = false;
      finishedImg.hidden = true;
      finishedImg.removeAttribute('src');
      finishedImg.alt = '';
      customerImg.hidden = false;
      delete customerBox.dataset.emoji;
      customerImg.src = `${IMG}customer-${order.customer}.png` + ART;
      customerImg.alt = `${order.who} 손님`;
      whoEl.textContent = `${order.who} 손님`;
      orderEl.textContent = order.say;
      roundEl.textContent = `${state.round + 1} / ${orders.length} 라운드`;
      for (const button of Object.values(buttons)) button.disabled = false;
      hintButton.hidden = state.round === 0;
      hintButton.disabled = false;
      hintButton.textContent = api.buddy && !state.hints ? '나비 힌트 무료' : '힌트 −★1';
      hintButton.setAttribute('aria-pressed', 'false');
      resetButton.disabled = false;
      serveButton.textContent = '음료 내기';
      updateStars();
      say('컵부터 골라요. 막히면 힌트를 눌러요.');
      render();
      // 재료 첫 버튼으로 초점 (키보드만으로도 바로 시작)
      buttons[state.round === 0 ? order.recipe[0] : INGREDIENTS[0].id].focus({ preventScroll: true });
    }

    hintButton.addEventListener('click', showHint);
    resetButton.addEventListener('click', resetCup);
    serveButton.addEventListener('click', serve);
    startRound();
    return () => { state.locked = true; serveButton.disabled = true; };

  }

  window.TOUR_GAMES = window.TOUR_GAMES || {};
  window.TOUR_GAMES.cafe = {
    title: '음료 만들기 체험',
    button: '☕ 음료 만들기 체험',
    room: '카페실습실',
    naver: 'Cafe',
    maxStars: STARS_PER_ROUND,
    maxPoints: ORDERS_PER_GAME * (STARS_PER_ROUND * 100 + 200),
    menu(index) {
      const order = Number.isInteger(index) && ORDERS[index];
      return order ? { name: order.drink, image: IMG + order.image + ART } : null;
    },
    stamp: STAMP_TEXT,
    message: RESULT_TEXT,
    cta: DEPT_LINK,
    start
  };
})();
