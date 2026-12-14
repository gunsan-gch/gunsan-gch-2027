/* 투어 첫 화면 「AI로 지은 우리 학교」
   3D 모델(img/campus-3d/campus.glb)을 손가락·마우스로 돌려 보고, 「픽셀투어 떠나기」로 투어에 들어갑니다.
   - 모델 교체: 새 .glb를 img/campus-3d/campus.glb 이름으로 덮어쓰고, 아래 MODEL의 ?v= 값만 바꾸면 됩니다.
     첫 장면 각도는 CAMERA_ORBIT(가로각 세로각 거리)로 맞춥니다.
   - 3D 화면 도구는 vendor/model-viewer (첫 화면을 띄울 때만 불러옴, 약 0.9MB). 3D가 늦거나 열리지 않으면 전경 그림에서 고양이 7마리를 찾습니다. ?view=2d로도 확인할 수 있습니다.
   - ?game= · ?room= · ?invite=1 링크나 #floor-n 으로 들어오면 첫 화면을 건너뜁니다.
   - 첫 그림(3D 불러오기 전): PC는 img/campus-3d/cover-pc.webp(1920×1000), 휴대폰(480px 이하)은 cover-mobile.webp(1000×1400).
     index.html <picture>에 있으며 같은 이름으로 덮어쓰고 ?v= 값만 바꾸면 됩니다.
   - 숨은 고양이 찾기: 3D 모형의 고양이(모델 재질 이름이 'cats'로 시작)를 누르면 CATS의 카드가 열리고, 「고양이 도감」에서 모아 봅니다.
     카드 그림은 img/campus-3d/cats/<id>.webp(864×1080), 못 찾은 칸은 locked.webp. 위치 힌트는 보여 주지 않습니다. 찾은 고양이는 이 기기에만 저장(localStorage 'gch-tour-cats', 개인정보 없음).
   - 치즈 인사 영상(img/campus-3d/intro.mp4, 소리 없음)은 「치즈 인사 보기」를 눌렀을 때만 재생합니다. 영상과 포스터를 바꿀 때 INTRO_VERSION을 갱신합니다.
   - 시간대·날씨: js/cover-sky.js가 군산 시각(아침·낮·노을·밤)과 실제 날씨(맑음·흐림·비·눈)로 3D 색·하늘·비/눈을 바꿈. 미리보기 ?sky=night&weather=snow
   - 같은 탭에서 한 번 닫으면 새로 고침해도 다시 띄우지 않습니다(sessionStorage). */
(() => {
  'use strict';
  const MODEL = 'img/campus-3d/campus.glb?v=20261126-v11';   // 군산여상_전경_v11_돌계단_검토.glb (고양이 2.5배)
  const INTRO_VERSION = '20261214-cheese8';   // 치즈 인사 영상과 첫 프레임을 함께 갱신
  const POSTER_PC = 'img/campus-3d/cover-pc.webp?v=20261126-v11';   // 3D 불러오기 전 그림 (휴대폰은 index.html picture가 고름)
  const SLEEPER_AT = [9, 9.7, -22];   // 호두 자리: 후관 옥상 뒤쪽 (모델을 바꾸면 다시 맞추기)
  const NAPPER_AT = [20.4, 1, 20.6];   // 나비 자리: 운동장 오른쪽 앞 모서리 나무 아래
  // 교정 고양이 도감 7마리 (5마리는 모델 안, 호두·나비는 그림) (GPT 에셋 cards/cat-cards.json 순서). at = 모델 좌표(미터, 가로 x · 고양이 머리 높이 y · 앞뒤 z)
  // 카드 그림 img/campus-3d/cats/<id>.webp (864×1080, 이름·소개가 그림 안에 있음), 못 찾은 칸은 locked.webp
  const CATS = [
    { id: 'cheese', name: '치즈', subtitle: '먼저 다가오는 인사꾼', line: '꼬리를 세우고 먼저 인사를 건네요.', alt: '동그란 눈과 크림색 앞발을 가진 치즈빛 고양이', at: [-0.7, 3.6, 4] },
    { id: 'danpung', name: '단풍', subtitle: '바람을 쫓는 수집가', line: '잎사귀가 살랑이면 앞발이 먼저 나가요.', alt: '낙엽을 향해 앞발을 뻗은 삼색 고양이', at: [22, 4.3, -9.5] },
    { id: 'kkamang', name: '까망', subtitle: '낮잠 수집가', line: '두 앞발을 모으면 금세 눈이 스르르 감겨요.', alt: '앞발을 모으고 눈을 감은 턱시도 고양이', at: [-2, 3.9, -25] },
    { id: 'eunbyeol', name: '은별', subtitle: '반짝임 탐험가', line: '반짝이는 걸 보면 발걸음이 빨라져요.', alt: '꼬리를 세우고 걷는 은빛 줄무늬 고양이', at: [-4.5, 11.4, -5] },
    { id: 'bora', name: '보라', subtitle: '느긋한 산책 친구', line: '한숨 돌릴 땐 곁에 조용히 자리를 잡아요.', alt: '연보랏빛 털에 회색 꼬리를 둥글게 말고 엎드린 고양이', at: [-22.9, 4.1, -16] },
    // 여섯째·일곱째(보너스): 모델에 없는 고양이라 3D 위에 작은 그림(cats/hodu-sprite.webp)으로 숨겨 둠
    { id: 'hodu', name: '호두', subtitle: '책더미 위 낮잠쟁이', line: '책 위에 엎드리면 금세 꿈나라로 가요.', alt: '책 세 권 위에 엎드려 잠든 살구빛 고양이', at: SLEEPER_AT, sprite: true },
    // 일곱째(보너스): GPT 픽셀 에셋 cat_calico_nap.png (64×64, 4배 확대)
    { id: 'nabi', name: '나비', subtitle: '햇볕 자리 낮잠꾼', line: '따뜻한 자리를 제일 먼저 찾아 웅크려요.', alt: '동그랗게 웅크려 잠든 삼색 픽셀 고양이', at: NAPPER_AT, sprite: true }
  ];
  window.TOUR_CAT_IDS = CATS.map(cat => cat.id);   // 칭호 계산(js/title-card.js)에서 씀
  const CAT_IMG = id => `img/campus-3d/cats/${id}.webp?v=20261126-dex`;
  // 모두 찾으면 받는 완주 포토카드 (1080×1350). 보기용 webp, 저장용 jpg
  const POSTCARDS = [
    { id: 'day', name: '낮', label: '햇살이 머문 교정' },
    { id: 'dusk', name: '노을', label: '노을에 물든 교정' }
  ];
  const CAT_KEY = 'gch-tour-cats';
  const CAMERA_ORBIT = '0deg 58deg 80%';   // 거리 %가 작을수록 모형이 크게 보임
  const SEEN = 'gch-tour-cover-seen';
  // 건물 이름표: 모델 좌표(미터, 가로 x · 높이 y · 앞뒤 z). 모델을 바꾸면 위치를 다시 맞춰야 합니다
  const LABELS = [
    { name: '본관', position: '8m 10.5m -4m' },
    { name: '후관', position: '-2m 9.8m -16.5m' },
    { name: '체육관', position: '-19m 9.8m -5m' },
    { name: '정문', position: '-24.2m 4.6m -3.8m' },
    { name: '후문', position: '23.9m 5.2m -10.6m' }
  ];

  const dialog = document.getElementById('ai-cover');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const params = new URLSearchParams(location.search);
  let seen = false;
  try { seen = sessionStorage.getItem(SEEN) === '1'; } catch (e) { /* 저장 막힘 */ }
  const floorLink = /^#(?:floor-)?(?:outdoor|[1-5])$/.test(window.tourAddonHost?.initialHash ?? location.hash);
  const skipCover = params.has('game') || params.has('room') || params.get('invite') === '1' ||
    params.get('arcade') === '1' || (params.get('view') !== '2d' && (floorLink || seen));

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = dialog.querySelector('.cover-stage');
  const hint = dialog.querySelector('.cover-hint');
  hint.textContent = '학교 전경을 불러오고 있어요';
  const reset = dialog.querySelector('.cover-reset');
  // 군산 시각·날씨에 맞춘 하늘 (js/cover-sky.js). 없거나 실패해도 3D는 그대로
  const sky = skipCover ? null : window.TourCoverSky?.start(stage, { reduced }) || null;

  // 치즈 인사 영상: 버튼을 눌렀을 때만 3D 위에 덮어 재생, 끝나거나 「닫기」로 3D로 돌아옴
  let video = null;
  const cheeseButton = dialog.querySelector('.cover-cheese');
  const endIntro = () => {
    if (!video) return;
    const v = video; video = null;
    const restoreFocus = dialog.open && document.activeElement === stage.querySelector('.cover-skip');
    v.pause();
    stage.classList.remove('is-intro');
    v.classList.add('is-gone');
    setTimeout(() => v.remove(), 450);
    stage.querySelector('.cover-skip')?.remove();
    cheeseButton.disabled = false;
    if (restoreFocus) cheeseButton.focus({ preventScroll: true });
  };
  cheeseButton.addEventListener('click', () => {
    if (video) return;
    closeCard();
    video = document.createElement('video');
    Object.assign(video, { muted: true, playsInline: true, preload: 'auto', className: 'cover-intro', poster: 'img/campus-3d/intro-poster.webp?v=' + INTRO_VERSION });
    video.setAttribute('muted', ''); video.setAttribute('playsinline', '');
    video.src = 'img/campus-3d/intro.mp4?v=' + INTRO_VERSION;
    video.setAttribute('aria-label', '정문에서 치즈가 고개를 갸웃하고 분홍 발바닥을 보이며 앞발을 흔들어요. 치즈가 눈웃음을 지으면 학교 전경이 펼쳐져요.');
    // 직전에 닫은 영상의 늦은 이벤트가 다시 연 영상을 닫지 않도록 구분합니다.
    const current = video;
    const finish = () => { if (video === current) endIntro(); };
    video.addEventListener('ended', finish);
    video.addEventListener('error', finish);
    const close = document.createElement('button');
    close.type = 'button'; close.className = 'cover-skip'; close.textContent = '닫기';
    close.addEventListener('click', finish);
    stage.classList.add('is-intro');
    stage.append(video, close);
    cheeseButton.disabled = true;
    video.play().catch(finish);
    close.focus();
    if (window.tourTrack) window.tourTrack('tour_cover_cheese', {}, ['TourCover', 'Cheese']);
  });

  // 숨은 고양이 찾기
  let found = [];
  try { found = [...new Set(JSON.parse((window.TourStorage || localStorage).getItem(CAT_KEY) || '[]').filter(id => CATS.some(c => c.id === id)))]; } catch (e) { found = []; }
  const counter = dialog.querySelector('.cover-cats');
  const showCount = () => { counter.querySelector('b').textContent = found.length; counter.classList.toggle('is-done', found.length === CATS.length); };
  showCount();
  // 카드·도감은 첫 화면 위에 띄우는 판 하나(.cover-card)를 같이 씀
  const inner = dialog.querySelector('.cover-inner');
  let card = null;
  let returnTo = null;
  function closeCard() {
    if (!card) return;
    card.remove(); card = null;
    for (const item of inner.children) item.inert = false;
    if (dialog.open && returnTo?.isConnected) returnTo.focus({ preventScroll: true });
    returnTo = null;
  }
  function sheet(label) {
    if (!card) {
      returnTo = document.activeElement;
      for (const item of inner.children) item.inert = true;
    }
    card?.remove();
    card = document.createElement('div');
    card.className = 'cover-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', label);
    card.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeCard(); } });
    inner.append(card);
    return card;
  }
  const actions = (...buttons) => { const row = document.createElement('div'); row.className = 'cover-card-actions'; row.append(...buttons); return row; };
  const button = (text, onClick, primary) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text;
    b.className = primary ? 'cover-card-btn is-primary' : 'cover-card-btn'; b.addEventListener('click', onClick); return b;
  };
  function openCard(cat, isNew) {
    const box = sheet(`${cat.name} 카드`);
    const all = found.length === CATS.length;
    const head = document.createElement('p'); head.className = 'cover-card-head';
    head.textContent = isNew ? (all ? '고양이를 모두 찾았어요!' : `${found.length}번째 고양이 발견!`) : '도감에 있는 고양이예요';
    const img = new Image(864, 1080); img.className = 'cover-card-img'; img.src = CAT_IMG(cat.id);
    img.alt = `${cat.name}, ${cat.subtitle}. ${cat.line} (${cat.alt})`;
    const text = document.createElement('p'); text.className = 'cover-card-text';
    text.innerHTML = '<strong></strong> · <span></span>';
    text.querySelector('strong').textContent = cat.name; text.querySelector('span').textContent = cat.line;
    const friend = window.TourBuddies?.friends.find(f => f.id === cat.id);
    if (friend) {
      const skill = document.createElement('span');
      skill.className = 'campus-skill';
      skill.textContent = window.TOUR_GAMES[friend.game].title + ' · ' + friend.skill;
      text.append(skill);
    }
    if (window.TourStorage?.temporary) text.append(' ' + window.TourStorage.notice);
    const keep = button(all ? '닫기' : `계속 찾기 (${found.length}/${CATS.length})`, closeCard, !all);
    box.append(head, img, text, all ? actions(button('도감 보기', openDex), button('완주 포토카드 받기', openPostcards, true), keep)
      : actions(button('도감 보기', openDex), keep));
    if (all) { box.querySelector('.is-primary').focus(); return; }
    keep.focus();
  }
  function openDex() {
    const box = sheet('교정 고양이 도감');
    const head = document.createElement('p'); head.className = 'cover-card-head';
    head.textContent = `교정 고양이 도감 ${found.length}/${CATS.length}`;
    const grid = document.createElement('div'); grid.className = 'cover-dex';
    for (const cat of CATS) {
      const has = found.includes(cat.id);
      const cell = document.createElement('button'); cell.type = 'button'; cell.className = 'cover-dex-cell';
      cell.disabled = !has;
      cell.setAttribute('aria-label', has ? `${cat.name} 카드 보기` : '아직 찾지 못한 고양이');
      const img = new Image(864, 1080); img.alt = ''; img.loading = 'lazy';
      img.src = has ? CAT_IMG(cat.id) : CAT_IMG('locked');
      cell.append(img);
      if (has) cell.addEventListener('click', () => openCard(cat, false));
      grid.append(cell);
    }
    const note = document.createElement('p'); note.className = 'cover-card-text';
    note.classList.add('cover-dex-note');
    note.textContent = dexHelp();
    const close = button('닫기', closeCard, found.length !== CATS.length);
    box.append(head, grid, note, found.length === CATS.length ? actions(close, button('완주 포토카드 받기', openPostcards, true)) : actions(close));
    close.focus();
  }
  function openPostcards() {
    const box = sheet('완주 포토카드');
    const head = document.createElement('p'); head.className = 'cover-card-head';
    head.textContent = '완주 포토카드 · 마음에 드는 한 장을 저장하세요';
    const row = document.createElement('div'); row.className = 'cover-postcards';
    // 칭호(도장·별·도감 기록)를 찍은 카드는 js/title-card.js가 만듦
    if (window.TourTitleCard) {
      const title = window.TourTitleCard.info().title;
      if (title) head.textContent = `완주 포토카드 · 내 칭호 「${title.name}」`;
      window.TourTitleCard.fill(row);
    } else for (const card of POSTCARDS) {
      const link = document.createElement('a');
      link.className = 'cover-postcard'; link.href = `img/campus-3d/postcards/${card.id}.jpg?v=20261129`;
      link.download = `gunsan-gch-cat-postcard-${card.id}.jpg`;
      const img = new Image(1080, 1350); img.src = `img/campus-3d/postcards/${card.id}.webp?v=20261129`;
      img.alt = `교정 고양이 친구들 완주 포토카드, ${card.label}`;
      const label = document.createElement('span'); label.textContent = `${card.name} 버전 저장`;
      link.append(img, label);
      link.addEventListener('click', () => { if (window.tourTrack) window.tourTrack('tour_cover_postcard', { card: card.id }, ['TourCover', 'Postcard']); });
      row.append(link);
    }
    const note = document.createElement('p'); note.className = 'cover-card-text';
    note.textContent = '휴대폰에서 저장이 안 되면 그림을 길게 눌러 저장해 주세요.';
    box.append(head, row, note, actions(button('도감 보기', openDex), button('닫기', closeCard, true)));
    row.querySelector('a').focus();
  }
  counter.addEventListener('click', openDex);
  function markFound(viewer, cat) {
    const isNew = !found.includes(cat.id);
    if (isNew) {
      found.push(cat.id);
      try { (window.TourStorage || localStorage).setItem(CAT_KEY, JSON.stringify(found)); } catch (e) { /* 저장 막힘 */ }
      showCount();
      if (viewer) addCatTag(viewer, cat);
      if (window.tourTrack) window.tourTrack('tour_cover_cat', { cat: cat.id, found: found.length, view_mode: viewer ? '3d' : '2d' }, ['TourCover', 'Cat']);
    }
    openCard(cat, isNew);
  }
  function addCatTag(viewer, cat) {   // 찾은 고양이에만 작은 이름표 (안 찾은 자리는 드러내지 않음)
    const i = LABELS.length + CATS.indexOf(cat);
    if (viewer.querySelector(`[slot="hotspot-${i}"]`)) return;
    const tag = document.createElement('div');
    tag.slot = `hotspot-${i}`; tag.className = 'cover-label cover-label-cat';
    tag.dataset.position = `${cat.at[0]}m ${cat.at[1] + (cat.sprite ? 1.4 : 0)}m ${cat.at[2]}m`; tag.dataset.normal = '0m 1m 0m';
    tag.textContent = cat.name;
    viewer.append(tag);
  }
  /** 화면 좌표에 고양이가 있으면 가장 가까운 고양이 */
  function catAt(viewer, x, y) {
    const material = viewer.materialFromPoint?.(x, y);
    if (!material || !/^cats/.test(material.name || '')) return null;
    const hit = viewer.positionAndNormalFromPoint(x, y);
    if (!hit) return null;
    let best = null, bestD = Infinity;
    for (const cat of CATS) {
      if (cat.sprite) continue;
      const d = Math.hypot(hit.position.x - cat.at[0], hit.position.z - cat.at[2]);
      if (d < bestD) { best = cat; bestD = d; }
    }
    return bestD < 4 ? best : null;
  }

  // PC 전경의 고양이 4마리와 휴대폰 정문의 치즈는 이미 그림에 있습니다.
  // 나머지 자리는 도서실과 첫 화면의 작은 그림으로 채웁니다. [가로%, 세로%, 그림]
  const spots = {
    cheese:   [[65.3, 59],          [50, 65]],
    danpung:  [[83.5, 36.5],       [88, 27, 'peek-2']],
    kkamang:  [[47, 23, 'peek-1'], [38, 27, 'peek-1']],
    eunbyeol: [[59, 38],           [13, 27, 'cat-0']],
    bora:     [[39, 44.5],         [13, 75, 'sleep-0']],
    hodu:     [[71, 16, 'sprite'], [86, 54, 'sprite']],
    nabi:     [[87, 70, 'sprite'], [86, 78, 'sprite']]
  };
  const dexHelp = () => found.length === CATS.length
    ? '모든 고양이를 찾았어요. 픽셀투어도 떠나 볼까요?'
    : stage.classList.contains('is-3d') ? '3D 학교를 돌려 보며 숨은 고양이를 눌러 보세요.'
    : '학교 그림 속 고양이를 찾아 눌러 보세요.';
  let viewerTimer = 0;
  function usePoster() {
    clearTimeout(viewerTimer);
    if (!dialog.open || stage.classList.contains('is-2d')) return;
    stage.querySelector('model-viewer')?.remove();
    stage.classList.remove('is-3d');
    stage.classList.add('is-2d');
    reset.hidden = true;
    counter.hidden = false;
    hint.textContent = '그림 속 고양이 7마리를 찾아 눌러 보세요';
    const note = card?.querySelector('.cover-dex-note');
    if (note) note.textContent = dexHelp();
    for (const cat of CATS) {
      const spot = document.createElement('button');
      spot.type = 'button';
      spot.className = 'cover-spot';
      spot.dataset.cat = cat.id;
      for (const [i, [x, y, art]] of spots[cat.id].entries()) {
        const mode = i ? 'mobile' : 'pc';
        spot.style.setProperty(`--${mode}-x`, x + '%');
        spot.style.setProperty(`--${mode}-y`, y + '%');
        if (!art) continue;
        const img = new Image();
        img.alt = '';
        img.className = 'spot-' + mode;
        img.src = art === 'sprite' ? CAT_IMG(cat.id + '-sprite') : `img/games/bookshop/${art}.png`;
        spot.append(img);
      }
      const tag = document.createElement('span');
      tag.hidden = !found.includes(cat.id);
      tag.textContent = cat.name;
      spot.setAttribute('aria-label', tag.hidden ? '숨은 고양이 찾기' : cat.name + ' 카드 보기');
      spot.append(tag);
      spot.addEventListener('click', () => {
        tag.hidden = false;
        spot.setAttribute('aria-label', cat.name + ' 카드 보기');
        markFound(null, cat);
      });
      stage.append(spot);
    }
  }

  function loadViewer() {
    const net = window.navigator?.connection;
    const limited = net?.saveData || ['slow-2g', '2g'].includes(net?.effectiveType);
    if (params.get('view') === '2d' || (limited && params.get('view') !== '3d') || typeof WebGL2RenderingContext === 'undefined') {
      usePoster();
      return;
    }
    // 모듈·모델을 불러오다 멈춘 상황도 지원합니다. 2D로 전환한 뒤에는 늦은 응답을 무시합니다.
    viewerTimer = setTimeout(usePoster, 12000);
    import('../vendor/model-viewer/model-viewer.min.js').then(mountViewer).catch(usePoster);
  }

  function mountViewer() {
    if (!dialog.open || stage.classList.contains('is-2d')) return;
    const viewer = document.createElement('model-viewer');
    Object.entries({
      src: MODEL, poster: dialog.querySelector('.cover-poster')?.currentSrc || POSTER_PC, alt: 'AI로 지은 우리 학교 3D 모형. 끌어서 돌려 볼 수 있어요.',
      'camera-controls': '', 'touch-action': 'pan-y', 'interaction-prompt': 'none',
      'camera-orbit': CAMERA_ORBIT, 'min-camera-orbit': 'auto 20deg 18%', 'max-camera-orbit': 'auto 80deg 110%',
      'shadow-intensity': '1', exposure: '1.05', 'environment-image': 'neutral',
      'disable-tap': '', loading: 'eager', reveal: 'auto'
    }).forEach(([k, v]) => viewer.setAttribute(k, v));
    if (!reduced) { viewer.setAttribute('auto-rotate', ''); viewer.setAttribute('auto-rotate-delay', '1500'); viewer.setAttribute('rotation-per-second', '12deg'); }
    for (const [i, label] of LABELS.entries()) {
      const tag = document.createElement('div');
      tag.slot = `hotspot-${i}`; tag.className = 'cover-label';
      tag.dataset.position = label.position; tag.dataset.normal = '0m 1m 0m';
      tag.textContent = label.name;
      viewer.append(tag);
    }
    viewer.setAttribute('alt', `AI로 지은 우리 학교 3D 모형. ${LABELS.map(l => l.name).join('·')} 이름표가 있고, 끌어서 돌려 볼 수 있어요.`);
    for (const cat of CATS) if (found.includes(cat.id)) addCatTag(viewer, cat);
    for (const cat of CATS.filter(c => c.sprite)) {   // 3D 위에 얹은 그림 고양이: 누르면 카드
      const nap = document.createElement('button');
      nap.type = 'button'; nap.slot = `hotspot-nap-${cat.id}`; nap.className = 'cover-nap';
      nap.dataset.position = `${cat.at[0]}m ${cat.at[1]}m ${cat.at[2]}m`; nap.dataset.normal = '0m 1m 0m';
      nap.setAttribute('aria-label', '잠든 고양이');
      const img = new Image(96, 69); img.src = CAT_IMG(cat.id + '-sprite'); img.alt = '';
      nap.append(img);
      nap.addEventListener('pointerdown', e => e.stopPropagation());
      nap.addEventListener('click', e => { e.stopPropagation(); markFound(viewer, cat); });
      viewer.append(nap);
    }
    viewer.addEventListener('load', () => {
      if (!dialog.open || stage.classList.contains('is-2d')) return;
      clearTimeout(viewerTimer);
      stage.classList.add('is-3d');
      counter.hidden = false;
      hint.textContent = '끌어서 돌리기 · 두 번 눌러 확대 · 숨은 고양이 찾기';
      sky?.applyTo(viewer);
    }, { once: true });
    viewer.addEventListener('error', usePoster, { once: true });
    // 두 번 누르면(더블클릭·더블탭) 그 자리를 가운데로 당겨 확대. 두 손가락·오른쪽 버튼 끌기로 옮기기도 됨
    let lastTap = 0, lastXY = [0, 0];
    const zoomTo = (x, y) => {
      const hit = viewer.positionAndNormalFromPoint(x, y);
      if (!hit) return;
      viewer.removeAttribute('auto-rotate');
      viewer.cameraTarget = `${hit.position.x}m ${hit.position.y}m ${hit.position.z}m`;
      const orbit = viewer.getCameraOrbit();
      viewer.cameraOrbit = `${orbit.theta}rad ${orbit.phi}rad 30%`;
      reset.hidden = false;
    };
    viewer.addEventListener('dblclick', e => { if (!card) zoomTo(e.clientX, e.clientY); });
    let down = null;
    viewer.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; });
    viewer.addEventListener('pointerup', e => {
      // 한 번 누르기(끌지 않음) → 고양이가 있으면 카드
      if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8 && performance.now() - down.t < 600) {
        const cat = catAt(viewer, e.clientX, e.clientY);
        if (cat) { markFound(viewer, cat); lastTap = 0; down = null; return; }
      }
      down = null;
      if (e.pointerType !== 'touch') return;   // 휴대폰 더블탭 (dblclick이 오지 않는 브라우저 대비)
      const now = performance.now(), near = Math.hypot(e.clientX - lastXY[0], e.clientY - lastXY[1]) < 30;
      if (now - lastTap < 320 && near) { zoomTo(e.clientX, e.clientY); lastTap = 0; } else { lastTap = now; lastXY = [e.clientX, e.clientY]; }
    });
    viewer.addEventListener('camera-change', e => { if (e.detail.source === 'user-interaction') reset.hidden = false; });
    reset.addEventListener('click', () => {
      viewer.cameraTarget = 'auto auto auto'; viewer.cameraOrbit = CAMERA_ORBIT;
      if (!reduced) viewer.setAttribute('auto-rotate', '');
      reset.hidden = true;
    });
    stage.prepend(viewer);
  }

  dialog.querySelector('.cover-start').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    try { sessionStorage.setItem(SEEN, '1'); } catch (e) { /* 저장 막힘 */ }
    document.body.classList.remove('cover-open');
    endIntro(); closeCard();
    clearTimeout(viewerTimer);
    sky?.stop();
    stage.querySelector('model-viewer')?.remove();   // 투어 중에는 3D를 멈춰 배터리 아끼기
    if (window.tourTrack) window.tourTrack('tour_cover_start', {}, ['TourCover', 'Start']);
    document.getElementById('tour-map')?.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
  });
  window.TourCatHunt = () => {
    if (document.querySelector('dialog[open]')) return;
    document.body.classList.add('cover-open');
    dialog.showModal();
    usePoster();
    counter.focus();
  };
  if (skipCover) return;
  document.body.classList.add('cover-open');
  dialog.showModal();
  loadViewer();
  dialog.querySelector('.cover-start').focus();
})();
