/* 쉬는 시간 오락실. 게임 기록과 이동은 기존 tourGame에서만 관리합니다. */
(() => {
  const panel = document.getElementById('arcade');
  const trigger = document.getElementById('arcade-open');
  if (!panel || !trigger || !window.tourGame || !panel.showModal) return;
  const list = panel.querySelector('.arc-list');
  const nav = panel.querySelectorAll('[data-shelf]');
  const game = window.tourGame;
  const story = window.TOUR_FESTIVAL;
  // 한 화면에서 읽을 수 있게 짧은 제목과 첫 동작만 표시합니다.
  const tips = {
    rush: ['치즈의 쉬는 시간', '점프해서 붕어빵 먹기'],
    stack: ['팬케이크 탑 쌓기', '가운데에 착착 쌓기'],
    goods: ['이음 굿즈 합치기', '같은 굿즈끼리 톡!'],
    bakery: ['치즈빵 굽기', '딱 맞춰 오븐 멈추기'],
    stairs: ['꿈다락까지 올라라!', '방향 바꿔 계단 오르기'],
    press: ['찰칵! 예술제 취재반', '특종 사진 찍기'],
    bookshop: ['책장 속 고양이', '숨은 책갈피 찾기'],
    career: ['내 취향 찾기', '나랑 어울리는 학과는?'],
    cashier: ['매점 계산왕', '거스름돈 건네기'],
    logistics: ['예술제 물류반', '부스에 물건 보내기'],
    cafe: ['카페 주문 받기', '레시피대로 음료 만들기'],
    art: ['물감 섞기', '포스터 색 맞추기'],
    ai: ['광고 문구 고르기', '손님 마음을 읽어 봐'],
    tea: ['차 대접하기', '찻잔에 알맞게 따르기'],
    phishing: ['피싱 탐정', '수상한 문자 잡아내기'],
    closing: ['축제 마감반', 'AI 보고서 오류 찾기'],
    reconcile: ['사라진 한 건', '영수증과 장부 맞추기'],
    paperplane: ['종이비행기 하늘우체국', '날려서 편지 배달하기'],
    rain: ['타자 소나기', '떨어지는 단어 입력하기'],
    typing: ['타자 속도 재기', '누가 더 빠르고 정확할까?'],
    booths: ['부스 자리, 기억나?', '부스 위치 기억하기'],
    interview: ['AI 면접 도전', '면접관의 질문에 답하기'],
    melody: ['멜로디 따라잡기', '듣고 건반 누르기'],
    badminton: ['배드민턴', '셔틀콕 받아치기'],
    curling: ['컬링', '원 안에 스톤 보내기']
  };
  const quick = ['rush','stack','goods','bakery','stairs','press'];
  let shelf = 'quick', pool = [], last = '', position = 0;
  const node = (tag, cls, text) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };

  const challenges = new Set([
    'rush','stack','bakery','stairs','press','bookshop','logistics','cafe','art','ai',
    'tea','phishing','closing','reconcile','paperplane','booths','interview','melody','curling'
  ]);
  function friendList() {
    const { friends, collected } = window.TourBuddies;
    const owned = collected();
    const drawer = node('details', 'arc-friends');
    drawer.append(node('summary', '', `고양이 도감 ${owned.length} / ${friends.length} · 게임별 도움 보기`));
    const grid = node('ul', '');
    for (const cat of friends) {
      const active = owned.includes(cat);
      const entry = node('li', active ? 'is-found' : '');
      const img = new Image(44, 55);
      img.alt = '';
      img.loading = 'lazy';
      img.src = 'img/campus-3d/cats/' + (active ? cat.id : 'locked') + '.webp?v=20261126-dex';
      const label = node('span','');
      label.append(node('b','',cat.name + ' · ' + tips[cat.game][0]), node('small','',cat.skill));
      entry.append(img, label);
      grid.append(entry);
    }
    const find = node('button','btn btn-primary','학교 그림에서 고양이 찾기');
    find.type = 'button';
    find.addEventListener('click', () => {
      panel.addEventListener('close', () => window.TourCatHunt(), {once:true});
      panel.close();
    });
    drawer.append(node('p','','찾은 고양이는 해당 게임을 할 때마다 도와줘요. 친구 링크에서는 두 사람에게 같은 고양이가 와요.'), grid, find);
    if (window.TourStorage?.temporary) drawer.append(node('p','campus-notice',window.TourStorage.notice));
    return drawer;
  }
  function render() {
    const progress = game.progress();
    const games = new Map(progress.games.map(g => [g.id,g]));
    const records = game.stamps();
    const all = [...new Set([...quick, ...games.keys()])];
    const groups = shelf === 'dept' ? story.booths.map(b => ({
      name: story.depts[b.dept].name, ids: [...b.main,...b.bonus].map(m => m.id)
    })) : [{ids: shelf === 'quick' ? quick : all}];
    pool = [];
    list.replaceChildren(friendList());
    for (const button of nav) {
      button.setAttribute('aria-pressed', String(button.dataset.shelf === shelf));
      if (button.dataset.shelf === 'all') button.textContent = '전체 ' + games.size;
    }
    for (const {name,ids} of groups) {
      const grid = node('div','arc-grid');
      for (const id of ids) {
        const item = games.get(id);
        if (!item) continue;
        pool.push(id);
        const [title, hint] = tips[id] || [item.title, item.room];
        const card = node('button','arc-card');
        card.type = 'button';
        card.dataset.play = id;
        const art = new Image(1200,750);
        art.alt = '';
        art.loading = 'lazy';
        const cover = 'img/games/covers/' + id + '.webp?v=20261127-all';
        if (['goods','bakery','stairs','press'].includes(id)) {
          art.addEventListener('error', () => { art.src = cover; }, {once:true});
          art.src = 'img/games/arcade/' + id + '.webp?v=20261214-break1';
        } else art.src = cover;
        const head = node('span','arc-art');
        head.append(art);
        if (challenges.has(id)) head.append(node('span','arc-duel','기록 대결'));
        if (item.played) {
          const stars = node('span','arc-badge', '★ ' + item.stars);
          stars.setAttribute('aria-label','최고 별 ' + item.stars + '개');
          head.append(stars);
        } else if (id === 'rush' || id === 'stack') {
          head.append(node('span','arc-badge is-new','신작'));
        }
        const best = window.TourStarProgress.pointsOrNull(records[id]?.bestScore);
        const text = best === null ? hint : '최고 ' + best.toLocaleString('ko-KR') + (window.TOUR_GAMES[id].scoreUnit || '점');
        card.append(head, node('strong','arc-name',title), node('span','arc-hint',text));
        grid.append(card);
      }
      if (name) list.append(node('h3','arc-group',name));
      list.append(grid);
    }
    list.scrollTop = 0;
  }
  function open(source = 'map') {
    if (document.querySelector('dialog[open]')) return;
    render();
    panel.showModal();
    document.body.classList.add('has-arcade');
    const resume = source === 'return' && [...list.querySelectorAll('[data-play]')].find(b => b.dataset.play === last);
    if (resume) list.scrollTop = position;
    (resume || panel.querySelector('h2')).focus({preventScroll:true});
    if (resume) resume.scrollIntoView({block:'nearest'});
    window.tourTrack?.('tour_arcade_open', {entry_source:source});
  }
  function play(id, source) {
    if (!panel.open || !pool.includes(id)) return;
    last = id;
    position = list.scrollTop;
    panel.addEventListener('close', () => {
      if (!game.practice(id, trigger, source, true)) open('return');
    }, {once:true});
    panel.close();
  }
  nav.forEach(button => button.addEventListener('click', () => {
    shelf = button.dataset.shelf;
    render();
  }));
  list.addEventListener('click', e => {
    const card = e.target.closest('[data-play]');
    if (card) play(card.dataset.play, 'arcade');
  });
  panel.querySelector('.arc-pick').addEventListener('click', () => {
    const choices = pool.filter(id => id !== last);
    play(choices[Math.floor(Math.random() * choices.length)] || last, 'arcade_random');
  });
  panel.addEventListener('close', () => document.body.classList.remove('has-arcade'));
  panel.querySelector('.arc-close').addEventListener('click', () => panel.close());
  panel.querySelector('.arc-map').addEventListener('click', () => {
    panel.close();
    document.getElementById('scene-scroll')?.focus({preventScroll:true});
    document.getElementById('tour-map')?.scrollIntoView({block:'start'});
  });
  trigger.addEventListener('click', () => open());
  // 링크에서 받은 값은 비교용으로만 표시합니다. 실제 도장과 점수는 게임 종료 시에만 기록합니다.
  function valid(id, points, course) {
    const g = window.TOUR_GAMES[id];
    return challenges.has(id) && g && Number.isFinite(g.maxPoints) &&
      Number.isSafeInteger(points) && points > 0 && points <= g.maxPoints &&
      (id !== 'rush' || (Number.isInteger(course) && course >= 0 && course < g.courses));
  }
  function target(id) {
    if (params.get('game') !== id || !/^\d{1,6}$/.test(params.get('beat'))) return null;
    const points = Number(params.get('beat'));
    const course = id === 'rush' && /^\d$/.test(params.get('course')) ? Number(params.get('course')) : undefined;
    const buddy = params.get('buddy');
    if (buddy !== null && !window.TourBuddies.active(id, {buddy})) return null;
    return valid(id,points,course) ? {points,course,buddy} : null;
  }
  function addChallenge(box, actions, session, points) {
    const {id, challenge, course} = session;
    if (challenge && points !== null) {
      const diff = points - challenge.points;
      const format = n => n.toLocaleString('ko-KR') + (window.TOUR_GAMES[id].scoreUnit || '점');
      const outcome = diff === 0 ? '동점!' : diff > 0 ? format(diff) + ' 앞섰어요!' : '동점까지 ' + format(-diff) + '!';
      box.prepend(node('p','arc-compare','친구 기록 ' + format(challenge.points) + ' · ' + outcome));
    }
    if (!valid(id,points,course)) return;
    const url = new URL('index.html',location.href);
    url.searchParams.set('game',id);
    url.searchParams.set('beat',points);
    if (id === 'rush') url.searchParams.set('course',course);
    if (session.buddy) url.searchParams.set('buddy',session.buddy.id);
    const button = node('button','btn arc-copy','내 기록 링크 복사');
    button.type = 'button';
    button.setAttribute('aria-live','polite');
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(url.href);
        button.textContent = '도전 링크 복사 완료!';
      } catch {
        if (!button.isConnected) return;
        let input = box.querySelector('.arc-url');
        if (!input) {
          input = node('input','arc-url');
          input.readOnly = true;
          input.value = url.href;
          input.setAttribute('aria-label','길게 눌러 복사할 도전 링크');
          actions.after(input);
        }
        input.focus();
        input.select();
        button.textContent = '아래 주소를 복사해요';
      }
    });
    actions.append(button);
  }
  window.TourArcade = {open, target, addChallenge, enteredFromCover:false};
  for (const origin of ['cover','invite']) {
    const button = document.getElementById(origin + '-play');
    button?.addEventListener('click', () => {
      const parent = button.closest('dialog');
      if (origin === 'cover') window.TourArcade.enteredFromCover = true;
      parent.addEventListener('close', () => open(origin), {once:true});
      parent.close();
    });
  }
  const params = new URLSearchParams(location.search);
  if (params.get('arcade') === '1' && !params.has('game') && !params.has('room')) open('link');
})();
