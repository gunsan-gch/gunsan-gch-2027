/* 조리제빵실 「치즈빵 굽기」. 초 단위 목표, 판정은 밀리초 원본을 씁니다. */
(() => {
  const ROUNDS = [
    { name: '반죽', target: 5, spread: 1, done: '매끈한 반죽 완성!',
      early: '조금 더 치대면 매끈해져요.', late: '반죽이 너무 늘어졌어요.' },
    { name: '발효', target: 7, spread: 1, done: '봉긋하게 부풀었어요!',
      early: '더 기다리면 반죽이 부풀어요.', late: '오래 둔 반죽이 꺼졌어요.' },
    { name: '굽기', target: 10, spread: 1.5, done: '노릇한 치즈빵 완성!',
      early: '속이 덜 익었어요. 조금 더 구워요.', late: '빵이 탔어요. 더 일찍 꺼내요.' }
  ];
  const GRADES = [
    { within: 50, stars: 3, text: '완벽해요!' },
    { within: 200, stars: 2, text: '좋아요!' },
    { within: 500, stars: 1, text: '아슬아슬!' },
    { within: Infinity, stars: 1, miss: true }
  ];
  // 마지막 장면의 96~100번 프레임은 예술제 진열대에 놓일 빵과 같은 순서입니다.
  const LOAVES = ['bread-raw', 'bread-okay', 'bread-good', 'bread-perfect', 'bread-burnt'];
  const image = loaf => 'img/games/bakery/' + loaf + '.png?v=20261214-break1';
  const HIDDEN_CHANCE = .2;
  const seconds = ms => (ms / 1000).toFixed(2) + '초';
  const score = points => points.toLocaleString('ko-KR') + '점';

  function judge(target, elapsed) {
    const error = Math.abs(elapsed - target);
    const grade = GRADES.find(g => error <= g.within + 1e-7);
    const points = Math.max(0, Math.round(1000 - error / 2));
    return { target, elapsed, error, grade, points, early: elapsed < target };
  }

  function start(container, api) {
    const rounds = ROUNDS.map(step => {
      const target = Math.round((step.target + (Math.random() * 2 - 1) * step.spread) * 10) * 100;
      return { ...step, target, hideAfter: Math.round(target * .6 / 100) * 100 };
    });
    const results = [];
    let phase, index = 0, started = 0, frame = 0, timer = 0;
    let hiddenEvent, warning, loaf, pose, advanceOnClick;
    const totalScore = () => results.reduce((sum, r) => sum + r.points, 0);
    const $ = selector => container.querySelector(selector);
    const el = (tag, cls, text = '') => {
      const node = document.createElement(tag);
      node.className = cls; node.textContent = text; return node;
    };
    container.innerHTML = `
      <section class="bakery-game" aria-label="치즈빵 만들기">
        <ol class="bakery-progress" aria-label="빵 만드는 순서"></ol>
        <div class="oven-scene" role="img">
          <div class="bakery-bread"></div>
        </div>
        <div class="oven-panel">
          <div class="oven-order">
            <img src="${image('bread-perfect')}" width="48" height="48" alt="">
            <h3>치즈빵 만들기</h3><strong class="oven-score"></strong>
          </div>
          <div class="bakery-clock">
            <dl>
              <div><dt>목표</dt><dd class="bakery-target"></dd></div>
              <div><dt>내 시간</dt><dd class="bakery-time"></dd></div>
            </dl>
            <div class="oven-track" aria-hidden="true">
              <div class="oven-zone"></div><div class="oven-pointer"></div>
            </div>
          </div>
          <div class="oven-note">
            <div class="bakery-guide"><strong></strong><span></span></div>
            <div class="bakery-feedback" hidden>
              <strong class="bakery-error"></strong><span class="bakery-grade"></span>
            </div>
          </div>
          <button type="button" class="btn btn-primary bakery-button" aria-keyshortcuts="Space Enter">
            <span></span><kbd aria-hidden="true">Space</kbd>
          </button>
        </div>
        <p class="bakery-status sr-only" role="status" aria-atomic="true"></p>
      </section>`;
    const root = $('.bakery-game'), scene = $('.oven-scene'), bread = $('.bakery-bread');
    const time = $('.bakery-time'), clock = $('.bakery-clock'), pointer = $('.oven-pointer');
    const button = $('.bakery-button'), action = $('.bakery-button span');
    const say = message => { $('.bakery-status').textContent = message; };
    const steps = rounds.map((round,i) => {
      const step = el('li', 'oven-step'), icon = el('i', ''), label = el('span', '');
      icon.style.setProperty('--step', i);
      icon.setAttribute('aria-hidden', 'true');
      const stars = el('span', 'bakery-stars', '☆☆☆');
      stars.setAttribute('aria-hidden', 'true');
      label.append(el('strong', '', round.name), stars);
      step.append(icon, label); $('.bakery-progress').append(step);
      return { step, stars };
    });
    function showStep() {
      steps.forEach(({ step, stars }, i) => {
        const earned = results[i]?.grade.stars || 0;
        step.classList.toggle('is-current', i === index);
        step.classList.toggle('is-done', !!earned);
        step.setAttribute('aria-current', i === index ? 'step' : 'false');
        step.setAttribute('aria-label', `${i+1}단계 ${rounds[i].name}${earned ? ' 별 ' + earned + '개' : ''}`);
        stars.textContent = '★'.repeat(earned) + '☆'.repeat(3 - earned);
      });
      $('.oven-score').textContent = !results.length && api.bestScore > 0
        ? '최고 ' + score(api.bestScore) : score(totalScore());
    }
    function draw(n) {
      if (pose === n) return;
      pose = n;
      bread.style.setProperty('--column', n % 16);
      bread.style.setProperty('--row', Math.floor(n / 16));
    }
    function guide(first, second) {
      $('.bakery-guide strong').textContent = first;
      $('.bakery-guide span').textContent = second;
    }
    function clearClock() {
      cancelAnimationFrame(frame); clearTimeout(timer);
    }

    function ready() {
      phase = 'ready';
      const round = rounds[index];
      hiddenEvent = Math.random() < (window.TOUR_GAMES.bakery.hiddenChance ?? HIDDEN_CHANCE);
      warning = 3;
      root.dataset.phase = phase;
      scene.style.setProperty('--scene', index);
      scene.setAttribute('aria-label', ['밀대로 반죽 치대기','빵이 부풀어 오르는 발효기','반죽을 굽는 오븐'][index]);
      draw(index ? 32 * index : 11);
      showStep();
      $('.bakery-target').textContent = seconds(round.target);
      time.textContent = seconds(0);
      // 노란 구간은 목표 앞뒤로 0.5초, 가운데 눈금은 정확한 목표 시각입니다.
      clock.style.setProperty('--goal', (100 * round.target / (round.target + 1000)) + '%');
      clock.style.setProperty('--half', (100 * 500 / (round.target + 1000)) + '%');
      pointer.style.left = '0%';
      clock.classList.remove('is-covered', 'is-late', 'is-near');
      $('.bakery-feedback').hidden = true;
      $('.bakery-guide').hidden = false;
      guide(hiddenEvent ? '이번엔 숫자가 중간에 숨어요!' : '노란 칸 가운데에서 멈춰요!',
        hiddenEvent ? '시간을 세면서 도전해요.' : '오차 0.05초 이내면 별 3개');
      action.textContent = round.name + ' 시작';
      button.focus({ preventScroll: true });
      say(`${index+1}단계 ${round.name}. 목표 ${seconds(round.target)}. ${hiddenEvent ? '중간에 시간이 가려져요. ' : ''}같은 버튼으로 시작하고 멈춰요.`);
    }

    function displayElapsed(elapsed) {
      const target = rounds[index].target;
      time.textContent = seconds(elapsed);
      pointer.style.left = Math.min(100, elapsed * 100 / (target + 1000)) + '%';
      clock.classList.toggle('is-near', Math.abs(elapsed - target) <= 500);
      clock.classList.toggle('is-late', elapsed > target + 500);
    }
    function tick() {
      if (phase !== 'running') return;
      const elapsed = performance.now() - started;
      const {target, hideAfter} = rounds[index];
      if (elapsed >= target * 2) return stop(target * 2);
      // 히든 이벤트에서는 숫자뿐 아니라 빵 색, 눈금, 효과음도 정답을 알려주지 않도록 함께 멈춥니다.
      if (hiddenEvent && elapsed >= hideAfter) {
        time.textContent = '쉿!';
        clock.classList.add('is-covered');
        guide('몇 초 지났을까요?', '목표 시간에 맞춰 멈춰요!');
        say('시간이 가려졌어요. 목표는 ' + seconds(target));
        api.cue?.('merge', 2);
        return; // 자동 정지 타이머는 계속 동작합니다.
      }
      displayElapsed(elapsed);
      const remaining = Math.ceil((target - elapsed) / 1000);
      if (!hiddenEvent && remaining > 0 && remaining < warning) {
        warning = remaining; api.cue?.('merge', 4 - remaining);
        say(`목표까지 ${remaining}초`);
      }
      let n = Math.min(29, Math.floor(elapsed * 30 / target));
      if (api.reducedMotion) n = Math.min(29, Math.floor(elapsed * 4 / target) * 10);
      if (elapsed > target + 500) {
        if (pose !== 32 * index + 31) guide('괜찮아요, 지금 멈춰요!', rounds[index].late);
        n = 31;
      }
      draw(32 * index + n);
      frame = requestAnimationFrame(tick);
    }
    function begin(now) {
      phase = 'running'; started = now;
      root.dataset.phase = phase;
      action.textContent = '멈추기';
      const round = rounds[index];
      say(`${round.name} 시작. ${seconds(round.target)}에 멈춰요!`);
      api.cue?.('roll');
      frame = requestAnimationFrame(tick);
      timer = setTimeout(() => stop(round.target * 2), round.target * 2);
    }

    function stop(elapsed) {
      if (phase !== 'running') return;
      phase = 'stopped'; clearClock();
      root.dataset.phase = phase;
      clock.classList.remove('is-covered');
      const round = rounds[index];
      const result = judge(round.target, elapsed);
      results.push(result);
      const { error, early, grade, points } = result;
      const last = index === rounds.length - 1;
      if (last) {
        const outcome = grade.miss ? (early ? 0 : 4) : grade.stars;
        loaf = LOAVES[outcome];
        $('.oven-order img').src = image(loaf);
        $('.oven-order h3').textContent = grade.miss ? '연습용 치즈빵' : '치즈빵 완성!';
        scene.style.setProperty('--scene', 3);
        draw(96 + outcome);
      } else {
        const success = index === 0 ? 30 : 62;
        draw(!grade.miss ? success : early ? (index === 0 ? 101 : 41) : success + 1);
      }
      const note = grade.miss ? (early ? round.early : round.late) : round.done;
      scene.setAttribute('aria-label', note);
      displayElapsed(elapsed);
      showStep();
      const difference = error < 1e-7 ? '정확히 일치!' : error < 5 ? '오차 0.01초 미만'
        : seconds(error) + (early ? ' 빨랐어요' : ' 늦었어요');
      $('.bakery-error').textContent = elapsed >= round.target * 2
        ? '자동 정지 · ' + difference : difference + ' · +' + score(points);
      $('.bakery-grade').textContent = (grade.text ? grade.text + ' ' : '') + note;
      $('.bakery-guide').hidden = true;
      $('.bakery-feedback').hidden = false;
      action.textContent = last ? '결과 보기' : '다음 단계 · ' + rounds[index+1].name;
      api.cue?.(grade.miss ? 'bump' : grade.stars === 3 ? 'clear' : 'ribbon');
      say(`${round.name} ${seconds(elapsed)}. ${difference} ${note} 별 ${grade.stars}개. ${score(points)}.`);
    }
    function next() {
      if (index < rounds.length - 1) { index++; ready(); return; }
      phase = 'finished'; root.dataset.phase = phase;
      window.TourFestivalDisplay?.keep?.('bakery', loaf);
      const extra = el('div', 'bakery-summary');
      const total = results.reduce((sum, r) => sum + r.error, 0);
      const times = el('div', 'bakery-detail');
      results.forEach((result, i) => {
        const row = el('div', '');
        row.append(el('b', '', rounds[i].name), el('strong', '', seconds(result.elapsed)),
          el('small', '', '목표 ' + seconds(result.target)));
        times.append(row);
      });
      extra.append(el('strong', 'bakery-total', '총 오차 ' + seconds(total)), times);
      const stars = Math.round(results.reduce((sum, r) => sum + r.grade.stars, 0) / rounds.length);
      api.done({ stars, hints: 0, extra, points: totalScore() });
    }

    function act(now) {
      if (phase === 'ready') begin(now);
      else if (phase === 'running') stop(Math.min(rounds[index].target * 2, now - started));
      else if (phase === 'stopped') next();
    }
    function onKey(e) {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing || e.target.isContentEditable) return;
      if (e.target.closest('input, textarea, select, a') || (e.target.closest('button') && !button.contains(e.target))) return;
      e.preventDefault();
      if (!e.repeat) act(performance.now());
    }
    function onPointer(e) {
      const now = performance.now();
      if (!e.isPrimary || e.button !== 0) return;
      // 측정할 때만 누른 순간을 씁니다. 결과 화면을 미리 띄우면 손을 뗄 때
      // 같은 자리에 생긴 학과 링크나 나가기 버튼이 함께 눌릴 수 있습니다.
      advanceOnClick = phase === 'stopped';
      if (advanceOnClick) return;
      e.preventDefault();
      button.focus({ preventScroll: true });
      act(now);
    }
    function onClick(e) {
      const advance = advanceOnClick && phase === 'stopped';
      advanceOnClick = false;
      // 보조 기술의 단독 클릭은 pointerType이 없습니다. 터치 클릭도 detail이 0일 수 있습니다.
      if (advance || (!e.pointerType && e.detail === 0)) act(performance.now());
    }
    container.addEventListener('keydown', onKey);
    button.addEventListener('pointerdown', onPointer);
    button.addEventListener('click', onClick);
    ready();
    return () => {
      phase = 'finished'; root.dataset.phase = phase;
      clearClock();
      container.removeEventListener('keydown', onKey);
      button.removeEventListener('pointerdown', onPointer);
      button.removeEventListener('click', onClick);
    };
  }

  window.TOUR_GAMES = window.TOUR_GAMES || {};
  window.TOUR_GAMES.bakery = {
    title: '치즈빵 굽기', button: '🍞 치즈빵 굽기', room: '조리제빵실', naver: 'Bakery', maxStars: 3, maxPoints: ROUNDS.length * 1000,
    stamp: '조리제빵실 도장 획득!',
    message: '카페비즈과에서는 반죽부터 굽기까지 직접 실습해요.',
    cta: { href: '../index.html#cafe', label: '카페비즈과 알아보기 →' },
    hiddenChance: HIDDEN_CHANCE,
    start
  };
})();
