/* =========================================================================
   군산여상 미리 해 보기 · 경영·금융 미니게임 허브 & 라우터 (중3 눈높이)
   - 기존 주소(?task=cafe-1day, cafe-5days)도 cafe-boss로 자동 연결해 호환 유지
   ========================================================================= */
(function (root) {
  'use strict';

  const core = root.LabCore;
  const host = document.getElementById('lab-root');
  const homeBtn = document.getElementById('lab-home-btn');
  if (!core || !host) return;

  const TASKS = [
    {
      id: 'cafe-boss',
      badge: '카페비즈과 · ERP비즈니스과',
      title: '☕ 3일 카페 사장님 도전',
      desc: '날씨 예보를 보고 원두와 딸기우유를 알맞게 사서 팔아 보세요. 3일 동안 순수익을 얼마나 불릴 수 있을까요?',
      duration: '약 2분 · 3일 운영',
      iconImg: '../tour/img/games/cafe/drink-strawberry-latte.png',
      mount: (el, ctx) => root.LabCafeView.mount(el, ctx)
    },
    {
      id: 'slip-erp',
      badge: 'AI핀테크과 · ERP비즈니스과',
      title: '🕵️ 수상한 영수증 잡아라!',
      desc: 'AI 비서가 적은 축제 매점 장부와 진짜 영수증을 비교해서 수상한 기록 2~3장을 찾아내세요!',
      duration: '약 1~2분 · 6장',
      iconImg: '../tour/img/games/finance/detective.png',
      mount: (el, ctx) => root.LabSlipView.mount(el, ctx)
    }
  ];

  const ALIAS = {
    'cafe-1day': 'cafe-boss',
    'cafe-5days': 'cafe-boss'
  };
  const TASK_MAP = Object.fromEntries(TASKS.map(t => [t.id, t]));

  function setUrl(taskId, seed) {
    try {
      const url = new URL(location.href);
      url.search = '';
      if (taskId) {
        url.searchParams.set('task', taskId);
        if (seed) url.searchParams.set('seed', String(seed));
      }
      history.replaceState(null, '', url.href);
    } catch { /* file:// 환경 등에서는 생략 */ }
  }

  function navigate(rawTaskId, rawSeed) {
    const taskId = ALIAS[rawTaskId] || rawTaskId;
    if (!taskId || !TASK_MAP[taskId]) {
      setUrl(null, null);
      renderHub(rawTaskId ? '요청한 게임을 찾을 수 없어 목록으로 돌아왔어요.' : null);
      return;
    }
    const { seed, adjusted } = core.normalizeSeed(rawSeed);
    setUrl(taskId, seed);
    homeBtn.hidden = false;
    TASK_MAP[taskId].mount(host, {
      taskId,
      seed,
      seedAdjusted: adjusted,
      navigate
    });
    const main = document.getElementById('lab-main');
    if (main) main.scrollIntoView({ block: 'start' });
  }

  function renderHub(warningText) {
    homeBtn.hidden = true;
    const wrap = core.el('div');
    if (warningText) wrap.append(core.el('p', 'lab-notice', warningText));

    const hero = core.el('section', 'hub-hero');
    const heroText = core.el('div', 'hub-hero-text');
    heroText.append(
      core.el('p', 'hub-kicker', '군산여상 미리 해 보기 · 2분 미니게임'),
      core.el('h1', '', '카페 사장님 & 영수증 탐정 도전!'),
      core.el('p', '', '어려운 공부 말고, 직접 결정하고 바로 결과를 확인해 봐요. 군산여상에서 배우는 경영·금융 감각을 게임으로 먼저 체험할 수 있어요!')
    );
    const mascot = core.el('div', 'hub-hero-mascot');
    mascot.setAttribute('aria-hidden', 'true');
    const mImg = document.createElement('img');
    mImg.src = '../tour/img/npcs/portraits/yuna.png';
    mImg.alt = '';
    mImg.width = 58;
    mImg.height = 58;
    mascot.append(mImg);
    hero.append(heroText, mascot);
    wrap.append(hero);

    const grid = core.el('div', 'hub-grid');
    TASKS.forEach(task => {
      const card = core.el('article', 'lab-card hub-item');
      const top = core.el('div', 'hub-item-top');
      const art = core.el('div', 'hub-art');
      art.setAttribute('aria-hidden', 'true');
      const img = document.createElement('img');
      img.src = task.iconImg;
      img.alt = '';
      img.width = 46;
      img.height = 46;
      art.append(img);

      const titleArea = core.el('div');
      titleArea.append(core.el('span', 'lab-tag', task.badge), core.el('h2', '', task.title));
      top.append(art, titleArea);

      const history = core.getHistory(task.id);
      const meta = core.el('div', 'hub-meta');
      meta.append(core.el('span', 'lab-tag', task.duration));
      if (history.length) {
        const best = Math.max(...history.map(h => h.score));
        meta.append(core.el('span', 'lab-tag lab-tag-ok', '최근 최고 ' + best + '점'));
      }

      const actions = core.el('div', 'hub-actions');
      const startBtn = core.el('button', 'lab-btn lab-btn-primary', '바로 시작하기 →');
      startBtn.addEventListener('click', () => navigate(task.id, core.randomSeed()));
      actions.append(startBtn);

      if (history.length) {
        const lastSeed = history[history.length - 1].seed;
        const retryBtn = core.el('button', 'lab-btn lab-btn-soft', '방금 판 다시');
        retryBtn.addEventListener('click', () => navigate(task.id, lastSeed));
        actions.append(retryBtn);
      }

      card.append(top, core.el('p', '', task.desc), meta, actions);
      grid.append(card);
    });
    wrap.append(grid);

    // 선생님·친구 대결용 같은 판 번호 만들기 (접혀 있음)
    const teacher = core.el('details', 'hub-teacher');
    teacher.append(core.el('summary', '', '🔗 친구·반 전체가 같은 판으로 대결하기 (번호 만들기)'));

    const form = core.el('div', 'hub-teacher-form');
    const taskField = core.el('label', 'lab-field');
    taskField.append(document.createTextNode('게임 선택'));
    const select = core.el('select', 'lab-input');
    TASKS.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.title;
      select.append(opt);
    });
    taskField.append(select);

    const seedField = core.el('label', 'lab-field');
    seedField.append(document.createTextNode('판 번호 (숫자 1~8자리)'));
    const seedInput = core.el('input', 'lab-input');
    seedInput.type = 'text';
    seedInput.inputMode = 'numeric';
    seedInput.maxLength = 8;
    const today = new Date();
    const ymd = String(today.getFullYear()) +
      String(today.getMonth() + 1).padStart(2, '0') +
      String(today.getDate()).padStart(2, '0');
    seedInput.value = ymd;
    seedField.append(seedInput);

    const goBtn = core.el('button', 'lab-btn lab-btn-primary', '이 번호로 열기');
    form.append(taskField, seedField, goBtn);

    const outRow = core.el('div', 'hub-link-out');
    const urlInput = core.el('input', 'lab-input');
    urlInput.readOnly = true;
    urlInput.setAttribute('aria-label', '공유할 같은 판 링크');
    const copyBtn = core.el('button', 'lab-btn', '링크 복사');
    outRow.append(urlInput, copyBtn);

    function refreshLink() {
      const cleaned = seedInput.value.replace(/\D/g, '').slice(0, 8) || ymd;
      urlInput.value = core.buildTaskUrl(select.value, cleaned);
    }
    select.addEventListener('change', refreshLink);
    seedInput.addEventListener('input', refreshLink);
    goBtn.addEventListener('click', () => {
      const cleaned = seedInput.value.replace(/\D/g, '').slice(0, 8) || ymd;
      navigate(select.value, cleaned);
    });
    copyBtn.addEventListener('click', async () => {
      refreshLink();
      const ok = await core.copyText(urlInput.value, teacher);
      copyBtn.textContent = ok ? '복사 완료!' : '위 주소 복사';
      core.announce(ok ? '같은 판 링크를 복사했어요.' : '입력칸의 주소를 복사해 주세요.');
    });

    refreshLink();
    teacher.append(
      core.el('p', 'ev-muted', '같은 번호 링크로 들어가면 똑같은 날씨·손님·영수증으로 누가 점수가 더 높은지 겨룰 수 있어요!'),
      form,
      outRow
    );
    wrap.append(teacher);

    host.replaceChildren(wrap);
  }

  homeBtn.addEventListener('click', () => navigate(null, null));

  const params = new URLSearchParams(location.search);
  const initialTask = params.get('task');
  if (initialTask) navigate(initialTask, params.get('seed'));
  else renderHub(null);
})(typeof globalThis !== 'undefined' ? globalThis : this);
