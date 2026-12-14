/* 전산회계1실 「매점 계산왕」. 장부에는 정확히 끝낸 거래만 적습니다. */
(() => {
  // 상품 번호는 snacks.png, 화폐 순서는 money.png의 그림과 맞춥니다.
  const GOODS = [
    { sprite: 0, name: '삼각김밥', price: 1200 },
    { sprite: 1, name: '초코우유', price: 1500 },
    { sprite: 2, name: '컵라면', price: 1800 },
    { sprite: 3, name: '소시지빵', price: 2300 },
    { sprite: 4, name: '젤리', price: 900 },
    { sprite: 5, name: '생수', price: 800 },
    { sprite: 6, name: '과자', price: 1700 },
    { sprite: 7, name: '아이스크림', price: 1400 },
    { sprite: 8, name: '볼펜', price: 700 },
    { sprite: 9, name: '샌드위치', price: 3200 }
  ];
  const CASH = [1000, 500, 100, 5000];
  const GUESTS = [
    ['yuna', '아름', '초코우유 하나요!'],
    ['sua', '수아', '한 경기 더 뛸래!'],
    ['jiyoung', '지영', '굿즈 완판 기념!'],
    ['dayeong', '다영', '배달 끝! 간식 타임.'],
    ['hyuna', '현아', '곧 리허설이야!'],
    ['jaehee', '재희', '책 덮고 왔지!'],
    ['yunhee', '윤희', '비행기 날릴래?'],
    ['minju', '민주', '계단 뛰고 왔어!'],
    ['subin', '수빈', '매점도 한 컷!'],
    ['songhyeon', '송현', '포스터 완성!'],
    ['eunryeong', '은령', '장부 같이 보자!']
  ];
  const guestPortrait = id => id === 'yuna'
    ? 'img/npcs/portraits/yuna.png?v=20261214-areum5'
    : 'img/npcs/portraits/' + id + '.png';
  const LESSON = [GOODS[1], GOODS[5], GOODS[7]];
  const RULES = { seconds: 60, penaltySeconds: 3, comboBonusSeconds: 1, tip: 500,
    starRule: { three: 10, two: 6, slipsPenalty: 4 } };

  const number = n => n.toLocaleString('ko-KR');
  const won = n => number(n) + '원';
  const points = s => Math.max(0, s.served * 100 + s.best * 20 - s.slips * 30);
  function stars(s, rule) {
    const base = s.served >= rule.three ? 3 : s.served >= rule.two ? 2 : 1;
    return Math.max(1, base - (s.slips >= rule.slipsPenalty ? 1 : 0));
  }
  const el = (tag, cls, text = '') => {
    const node = document.createElement(tag);
    node.className = cls; node.textContent = text;
    return node;
  };
  const icon = (type, slot) => {
    const image = el('i', 'till-' + type);
    image.setAttribute('aria-hidden', 'true');
    image.style.setProperty('--slot', slot);
    return image;
  };

  function randomSource(seed) {
    if (seed === null || seed === undefined) return Math.random;
    let value = 2166136261;
    for (const ch of String(seed)) value = Math.imul(value ^ ch.charCodeAt(0), 16777619);
    return () => {
      value = (Math.imul(value, 1664525) + 1013904223) >>> 0;
      return value / 4294967296;
    };
  }

  function makeOrder(index, random, brokenChance) {
    // 첫 손님은 500원 한 번. 두 번째는 100원을 두 번, 세 번째는 두 종류를 함께 씁니다.
    const count = index <= 3 ? 1 : index <= 6 ? 2 : 2 + Math.floor(random() * 2);
    const goods = [];
    let total = 0;
    for (let i = 0; i < count; i++) {
      const pool = index <= 6 ? GOODS.filter(g => total + g.price < 5000) : GOODS;
      const item = LESSON[index - 1] || pool[Math.floor(random() * pool.length)];
      goods.push(item); total += item.price;
    }
    const paid = [1000, 2000, 3000, 5000, 10000].find(value => value > total);
    return { goods, total, paid, broken: index >= 4 && random() < brokenChance };
  }

  function start(container, api) {
    const game = window.TOUR_GAMES.cashier;
    const rules = { ...game.rules, starRule: { ...game.rules.starRule } };
    if (api.buddy) rules.seconds += 10;
    const random = randomSource(game.seed);
    const $ = selector => container.querySelector(selector);
    let frame = 0, timer = 0, rewardTimer = 0;
    let state = { phase: 'intro' };
    container.innerHTML = `
      <div class="till" data-view="intro">
        <div class="till-hud" hidden>
          <strong class="cashier-time"></strong>
          <span class="cashier-count"></span><span class="cashier-combo"></span>
          <strong class="till-score"></strong>
          <button type="button" class="till-pause" aria-label="잠깐 쉬기"></button>
          <span class="till-clock" aria-hidden="true"></span>
        </div>
        <div class="till-scene">
          <div class="till-guest"><img src="${guestPortrait(GUESTS[0][0])}" alt="" width="224" height="224"></div>
          <div class="till-bubble"><b class="till-name">아름 선배</b><span class="till-line">${GUESTS[0][2]}</span></div>
          <div class="till-burst" aria-hidden="true" hidden></div>
        </div>
        <section class="till-intro">
          <div class="till-how">
            <img src="img/games/covers/cashier.webp" width="1200" height="750" alt="">
            <div><h3>쉬는 시간, 몇 명까지?</h3><p>돈을 눌러 잔돈을 담고 <b>건네기!</b></p></div>
          </div>
          <div class="till-example" aria-label="첫 손님 계산 예시">
            <div><span class="till-bills" aria-hidden="true"><i class="till-money"></i><i class="till-money"></i></span>받은 돈<b>2,000원</b></div>
            <strong>−</strong>
            <div><i class="till-food" aria-hidden="true"></i>초코우유<b>1,500원</b></div>
            <strong>=</strong>
            <div><i class="till-money" aria-hidden="true"></i>잔돈<b>500원</b></div>
          </div>
          <div class="till-cta">
            <p class="till-target"></p>
            <button type="button" class="btn btn-primary cashier-start">${rules.seconds}초 매점 열기</button>
            <p>3콤보부터 +${rules.comboBonusSeconds}초 · 실수 −${rules.penaltySeconds}초</p>
          </div>
        </section>
        <div class="till-play" hidden>
          <section class="till-receipt" aria-label="간식 영수증">
            <ul class="till-items"></ul>
            <dl>
              <dt>받은 돈</dt><dd class="cashier-paid"></dd>
              <dt>물건값</dt><dd class="cashier-total"></dd>
              <dt class="till-label"><span>담은&nbsp;</span>잔돈</dt><dd class="cashier-change" aria-live="polite"></dd>
            </dl>
          </section>
          <div class="till-controls">
            <div class="till-tray" aria-hidden="true"></div>
            <p class="till-help" role="status" aria-atomic="true"></p>
            <div class="cashier-money" role="group" tabindex="-1" aria-label="건넬 돈 담기"></div>
            <div class="till-actions">
              <button type="button" class="btn cashier-undo" aria-keyshortcuts="Backspace">하나 빼기<kbd aria-hidden="true">⌫</kbd></button>
              <button type="button" class="btn btn-primary cashier-give" aria-keyshortcuts="Enter">건네기<kbd aria-hidden="true">Enter</kbd></button>
            </div>
          </div>
        </div>
        <div class="till-break" hidden>
          <p>잠깐 쉬는 중이에요.</p><button type="button" class="btn btn-primary till-resume">계속 계산하기</button>
        </div>
        <p class="sr-only till-read" role="status" aria-atomic="true"></p>
      </div>`;
    const root = $('.till');
    const money = $('.cashier-money'), handout = $('.cashier-give'), remove = $('.cashier-undo');
    const burst = $('.till-burst');
    const focusMoney = () => money.focus({ preventScroll: true });
    $('.till-target').textContent = api.bestScore > 0 ? `내 최고 기록 ${number(api.bestScore)}점` : `손님 ${rules.starRule.three}명에 도전!`;
    const coins = CASH.map((value, i) => {
      const button = el('button', 'btn cashier-money-button');
      button.type = 'button'; button.dataset.value = value;
      button.setAttribute('aria-keyshortcuts', String(i + 1));
      const key = el('kbd', '', String(i + 1));
      key.setAttribute('aria-hidden', 'true');
      button.append(icon('money', i), el('span', '', won(value)), key);
      button.addEventListener('click', () => addMoney(value));
      money.append(button);
      return button;
    });

    function animate(node, className) {
      if (api.reducedMotion) return;
      node.classList.remove(className); void node.offsetWidth; node.classList.add(className);
    }
    function updateStatus() {
      $('.cashier-count').textContent = `손님 ${state.served}명`;
      $('.cashier-combo').textContent = `${state.combo}콤보`;
      $('.till-score').textContent = number(points(state)) + '점';
      root.classList.toggle('till-hot', state.combo >= 3);
    }

    function nextGoal() {
      if (state.served < LESSON.length) return '여기에 잔돈을 담아요';
      const { two, three, slipsPenalty } = rules.starRule;
      const next = state.served < two && state.slips < slipsPenalty ? two : three;
      if (state.served < next) return `다음 별까지 ${next - state.served}명!`;
      if (api.bestScore > 0) {
        const gap = api.bestScore - points(state);
        return gap >= 0 ? `내 최고 기록 ${number(api.bestScore)}점` : '내 최고 기록 돌파!';
      }
      return `지금까지 매출 ${won(state.sales)}`;
    }
    function trayTotal() {
      return state.tray.reduce((sum, value) => sum + value, 0);
    }
    function updateTray() {
      const amount = trayTotal();
      const { paid, total, broken } = state.order;
      const left = paid - total - amount;
      const lesson = state.served < LESSON.length;
      $('.cashier-change').textContent = won(amount);
      $('.cashier-change').classList.toggle('till-many', amount >= 10000);
      if (!amount && [remove, handout].includes(document.activeElement)) focusMoney();
      remove.disabled = handout.disabled = !amount;
      const tray = $('.till-tray');
      // 액면가별로 장수를 합쳐 수십 개를 담아도 건네기 버튼 위치가 변하지 않도록 합니다.
      tray.replaceChildren();
      if (!amount) tray.append(el('span', '', nextGoal()));
      CASH.forEach((value, i) => {
        const count = state.tray.filter(v => v === value).length;
        if (!count) return;
        const stack = el('span', 'till-stack');
        stack.append(icon('money', i), el('b', '', '×' + count));
        tray.append(stack);
        if (value === state.tray[state.tray.length - 1]) animate(stack, 'till-drop');
      });
      let next = 0;
      let help = '받은 돈에서 물건값을 빼요.';
      if (broken) help = `계산기 고장! 직접 더하면 팁 +${won(rules.tip)}`;
      if (lesson) {
        next = CASH.find(value => value <= left);
        help = left > 0 ? `${won(next)}을 눌러 담아요.` : left === 0 ? '딱 맞아요! 이제 건네기.' : '너무 많아요! 하나 빼세요.';
      }
      coins.forEach((button, i) => button.classList.toggle('till-guide', CASH[i] === next));
      handout.classList.toggle('till-guide', lesson && left === 0);
      remove.classList.toggle('till-guide', lesson && left < 0);
      $('.till-help').textContent = help;
      root.classList.remove('till-error');
    }

    function isOpen() {
      if (state.phase !== 'playing') return false;
      if (performance.now() >= state.deadline) { closeShop(); return false; }
      return true;
    }
    function addMoney(value) {
      if (!isOpen() || (value === 5000 && state.served < 6)) return;
      if (trayTotal() >= state.order.paid) {
        $('.till-help').textContent = '받은 돈을 다 담았어요. 하나 빼세요!';
        return;
      }
      state.tray.push(value);
      api.cue?.('merge', Math.min(6, state.tray.length));
      updateTray();
    }
    function undo() {
      if (!isOpen() || !state.tray.length) return;
      state.tray.pop(); updateTray();
    }

    function nextCustomer(reward = '') {
      const order = state.order = makeOrder(state.served + 1, random, game.brokenChance);
      const [id, name, line] = GUESTS[state.served % GUESTS.length];
      $('.till-guest img').src = guestPortrait(id);
      $('.till-name').textContent = name + ' 선배';
      $('.till-line').textContent = state.served && id === 'yuna' ? '다시 왔지!' : line;
      $('.till-items').replaceChildren(...order.goods.map(item => {
        const row = el('li', '');
        row.append(icon('food', item.sprite), el('span', '', item.name), el('b', '', won(item.price)));
        return row;
      }));
      $('.cashier-paid').textContent = won(order.paid);
      $('.cashier-total').textContent = order.broken ? '직접 계산' : won(order.total);
      root.classList.toggle('till-broken', order.broken);
      coins[3].hidden = state.served < 6;
      state.tray = [];
      updateTray();
      animate($('.till-guest'), 'till-arrive');
      const basket = order.goods.map(item => item.name + ' ' + won(item.price)).join(', ');
      $('.till-read').textContent = `${reward} ${name} 선배. ${basket}. ${order.broken ? '합계 직접 계산' : '합계 ' + won(order.total)}. 받은 돈 ${won(order.paid)}.`;
    }

    function give() {
      if (!isOpen() || handout.disabled) return;
      const order = state.order;
      const change = order.paid - order.total;
      const difference = trayTotal() - change;
      if (difference !== 0) {
        // 고치기 전에 두 번 눌러도 벌점은 한 번. 부족하면 그대로 더 담을 수 있습니다.
        if (document.activeElement === handout) focusMoney();
        handout.disabled = true;
        burst.hidden = true;
        state.slips++; state.combo = 0; state.deadline -= rules.penaltySeconds * 1000;
        api.cue?.('bump');
        $('.till-help').textContent = `${won(Math.abs(difference))} ${difference < 0 ? '부족해요!' : '많아요!'} −${rules.penaltySeconds}초`;
        root.classList.add('till-error');
        animate($('.till-receipt'), 'till-shake');
        if (!isOpen()) return;
      } else {
        const oldPoints = points(state);
        state.served++; state.sales += order.total; state.received += order.paid; state.change += change;
        state.combo++; state.best = Math.max(state.best, state.combo);
        if (order.broken) state.tips += rules.tip;
        const bonus = state.combo >= 3;
        if (bonus) state.deadline += rules.comboBonusSeconds * 1000;
        api.cue?.(bonus ? 'ribbon' : 'roll');
        const reward = [`+${points(state) - oldPoints}점`];
        if (bonus) reward.push(`+${rules.comboBonusSeconds}초`);
        if (order.broken) reward.push(`팁 +${won(rules.tip)}`);
        burst.textContent = reward.join('  ');
        burst.hidden = false;
        animate(burst, 'till-float');
        clearTimeout(rewardTimer);
        rewardTimer = setTimeout(() => { burst.hidden = true; }, 1000);
        nextCustomer(burst.textContent);
      }
      updateStatus();
      scheduleEnd(); paintTime(performance.now());
    }

    function closeShop() {
      if (state.phase !== 'playing') return;
      state.phase = 'done'; cancelTimers();
      if (!state.served) {
        // 아무 것도 거래하지 않은 채로 시간이 지나면 도장을 새로 찍지 않습니다.
        state.phase = 'intro'; root.dataset.view = 'intro';
        $('.till-read').textContent = '';
        $('.till-hud').hidden = $('.till-play').hidden = true;
        $('.till-intro').hidden = false;
        $('.till-target').textContent = '시간 끝! 첫 손님부터 다시 해 볼까요?';
        $('.cashier-start').focus({preventScroll:true});
        api.announce('영업 끝. 계산을 한 건 이상 마치면 도장을 받아요.');
        return;
      }
      const extra = el('div', 'cashier-summary');
      extra.append(el('strong', 'cashier-summary-total', `오늘의 장부 · 손님 ${state.served}명`),
        el('p', 'cashier-final-receipt', `받은 돈 ${won(state.received)} − 거스름돈 ${won(state.change)} = 매출 ${won(state.sales)}`),
        el('p', '', `정정 전표 ${state.slips}장 · 최고 ${state.best}콤보 · 팁 ${won(state.tips)}`));
      window.TourFestivalDisplay?.keep?.('cashier', state.sales);
      api.done({ stars: stars(state, rules.starRule), hints: 0, extra, points: points(state) });
    }
    function cancelTimers() {
      cancelAnimationFrame(frame);
      clearTimeout(timer); clearTimeout(rewardTimer); burst.hidden = true;
    }
    function scheduleEnd() {
      clearTimeout(timer);
      timer = setTimeout(closeShop, Math.max(0, state.deadline - performance.now()));
    }
    function paintTime(now) {
      const left = Math.max(0, (state.deadline - now) / 1000);
      const step = Math.ceil(left * 10);
      if (state.step === step) return;
      state.step = step;
      $('.till-clock').style.setProperty('--fraction', Math.min(1, left / rules.seconds));
      if (state.last === Math.ceil(left)) return;
      state.last = Math.ceil(left);
      $('.cashier-time').textContent = `${state.last}초`;
      root.classList.toggle('till-urgent', left <= 10);
      for (const threshold of [30, 10]) {
        if (left <= threshold && !state.warned.has(threshold)) {
          api.announce(`남은 시간 ${threshold}초`);
          state.warned.add(threshold);
        }
      }
    }
    function tick(now) {
      if (state.phase !== 'playing') return;
      if (now >= state.deadline) return closeShop();
      paintTime(now); frame = requestAnimationFrame(tick);
    }
    function pause() {
      if (!isOpen()) return;
      state.remaining = state.deadline - performance.now();
      state.phase = 'paused';
      cancelTimers();
      $('.till-break').hidden = false;
      $('.till-play').hidden = $('.till-hud').hidden = true;
      $('.till-resume').focus({preventScroll:true});
    }
    function resume() {
      if (state.phase !== 'paused' || document.hidden) return;
      state.phase = 'playing';
      state.deadline = performance.now() + state.remaining;
      $('.till-break').hidden = true;
      $('.till-play').hidden = $('.till-hud').hidden = false;
      focusMoney();
      scheduleEnd(); frame = requestAnimationFrame(tick);
    }
    function onVisibility() { if (document.hidden) pause(); }
    function onKey(e) {
      if (state.phase !== 'playing' || !root.contains(document.activeElement)) return;
      if (e.isComposing || e.ctrlKey || e.altKey || e.metaKey) return;
      const value = CASH[Number(e.key) - 1];
      if (!value && !['Backspace','Enter'].includes(e.key)) return;
      if (e.key === 'Enter' && (e.target === $('.till-pause') || e.target === remove)) return;
      e.preventDefault();
      if (e.repeat) return;
      if (value) { focusMoney(); addMoney(value); }
      else if (e.key === 'Backspace') undo();
      else give();
    }

    remove.addEventListener('click', undo);
    handout.addEventListener('click', give);
    $('.till-pause').addEventListener('click', pause);
    $('.till-resume').addEventListener('click', resume);
    $('.cashier-start').addEventListener('click', () => {
      if (state.phase !== 'intro') return;
      root.dataset.view = 'play';
      $('.till-intro').hidden = true; $('.till-hud').hidden = $('.till-play').hidden = false;
      state = { phase: 'playing', deadline: performance.now() + rules.seconds * 1000,
        served: 0, sales: 0, received: 0, change: 0, tips: 0, slips: 0, combo: 0, best: 0, warned: new Set() };
      nextCustomer(); updateStatus(); paintTime(performance.now()); scheduleEnd();
      focusMoney();
      frame = requestAnimationFrame(tick);
    });
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', onVisibility);
    $('.cashier-start').focus({ preventScroll: true });
    return () => {
      state.phase = 'done'; cancelTimers();
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }

  window.TOUR_GAMES = window.TOUR_GAMES || {};
  window.TOUR_GAMES.cashier = {
    title: '매점 계산왕', button: '🧾 매점 계산왕', room: '전산회계1실', naver: 'Cashier', maxStars: 3,
    stamp: '전산회계1실 도장 획득!',
    message: 'ERP비즈니스과에서는 전표와 장부로 회계 실무를 배워요.',
    cta: { href: '../index.html#erp', label: 'ERP비즈니스과 알아보기 →' },
    rules: RULES, seed: null, brokenChance: 0.2,
    start
  };
})();
