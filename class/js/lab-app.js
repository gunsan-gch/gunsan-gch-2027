/* =========================================================================
   군산여상 수업·자율학습 실습실 — 허브 및 URL 라우터
   - 진입 주소: class/index.html?task=<id>&seed=<1~8자리 숫자>
   - 교사용 동일 조건 과제 링크 생성기 내장
   ========================================================================= */
(function (root) {
  'use strict';

  const core = root.LabCore;
  const host = document.getElementById('lab-root');
  const homeBtn = document.getElementById('lab-home-btn');
  if (!core || !host) return;

  const TASKS = [
    {
      id: 'slip-erp',
      kind: 'slip',
      badge: 'ERP비즈니스 · AI핀테크',
      title: 'ERP 전표 검수대',
      desc: '정상 전표와 오류 전표(10건)를 영수증·품의서와 대조해 승인하거나 정확한 사유로 반려하세요.',
      duration: '약 10분',
      iconEmoji: '🧾',
      mount: (el, ctx) => root.LabSlipView.mount(el, ctx)
    },
    {
      id: 'cafe-1day',
      kind: 'cafe',
      badge: '카페비즈 · ERP (입문)',
      title: '카페 원가 경영 (1일 입문)',
      desc: '하루 팝업 카페를 운영하며 레시피 소요량, 한계재료, 손익분기, 폐기 손실과 영업이익의 차이를 체험하세요.',
      duration: '약 8분',
      iconImg: '../tour/img/games/cafe/drink-americano.png',
      mount: (el, ctx) => root.LabCafeView.mount(el, ctx)
    },
    {
      id: 'cafe-5days',
      kind: 'cafe',
      badge: '카페비즈 · ERP (심화)',
      title: '카페 원가·재고 경영 (5일 심화)',
      desc: '5일간 예보 변화와 우유 유통기한(2일)을 관리하며 품절 기회손실과 폐기 손실 사이에서 최적 이익을 찾으세요.',
      duration: '약 15분',
      iconImg: '../tour/img/games/cafe/drink-iced-latte.png',
      mount: (el, ctx) => root.LabCafeView.mount(el, ctx)
    }
  ];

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
    } catch { /* file:// 등 일부 환경에서는 주소 갱신 생략 */ }
  }

  function navigate(taskId, rawSeed) {
    if (!taskId || !TASK_MAP[taskId]) {
      setUrl(null, null);
      renderHub(taskId ? '요청한 과제(' + taskId + ')를 찾을 수 없어 목록으로 돌아왔습니다.' : null);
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

    if (warningText) {
      wrap.append(core.el('p', 'lab-notice', warningText));
    }

    const hero = core.el('section', 'hub-hero');
    hero.append(
      core.el('p', 'hub-kicker', 'GUNSAN GCH · CLASSROOM PRACTICE LAB'),
      core.el('h1', '', '개념을 직접 써 보는 상업·경영금융 실습실'),
      core.el('p', '', '단순 4지선다 퀴즈 대신 전표 검수, 원가·발주·손익 계산을 직접 결정하고 최근 5회 기록으로 내 전략을 개선해 보세요. 모든 과제는 과제 번호(시드)만 같으면 전 학급이 동일한 조건으로 풀 수 있습니다.')
    );
    wrap.append(hero);

    const grid = core.el('div', 'hub-grid');
    TASKS.forEach(task => {
      const card = core.el('article', 'lab-card hub-item');
      const top = core.el('div', 'hub-item-top');
      const titleArea = core.el('div');
      titleArea.append(
        core.el('span', 'lab-tag', task.badge),
        core.el('h2', '', task.title)
      );
      const art = core.el('div', 'hub-art');
      art.setAttribute('aria-hidden', 'true');
      if (task.iconImg) {
        const img = document.createElement('img');
        img.src = task.iconImg;
        img.alt = '';
        img.width = 34;
        img.height = 34;
        art.append(img);
      } else {
        art.textContent = task.iconEmoji;
      }
      top.append(titleArea, art);

      const history = core.getHistory(task.id);
      const meta = core.el('div', 'hub-meta');
      meta.append(core.el('span', 'lab-tag', task.duration));
      if (history.length) {
        const last = history[history.length - 1];
        meta.append(core.el('span', 'lab-tag lab-tag-ok', '최근 ' + last.score + '점 (누적 ' + history.length + '회)'));
      } else {
        meta.append(core.el('span', 'lab-tag', '첫 도전 대기'));
      }

      const actions = core.el('div', 'hub-actions');
      const startNew = core.el('button', 'lab-btn lab-btn-primary', '새 조건으로 시작 →');
      startNew.addEventListener('click', () => navigate(task.id, core.randomSeed()));
      actions.append(startNew);

      if (history.length) {
        const lastSeed = history[history.length - 1].seed;
        const retryBtn = core.el('button', 'lab-btn lab-btn-soft', '직전 번호(#' + lastSeed + ') 재도전');
        retryBtn.addEventListener('click', () => navigate(task.id, lastSeed));
        actions.append(retryBtn);
      }

      card.append(top, core.el('p', '', task.desc), meta, actions);
      grid.append(card);
    });
    wrap.append(grid);

    // 교사용 동일 조건 과제 링크 만들기
    const teacher = core.el('details', 'hub-teacher');
    teacher.append(core.el('summary', '', '👩‍🏫 교사용: 같은 조건 과제 번호·링크 만들기'));

    const form = core.el('div', 'hub-teacher-form');
    const taskField = core.el('label', 'lab-field');
    taskField.append(document.createTextNode('과제 선택'));
    const select = core.el('select', 'lab-input');
    TASKS.forEach(t => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.title;
      select.append(opt);
    });
    taskField.append(select);

    const seedField = core.el('label', 'lab-field');
    seedField.append(document.createTextNode('과제 번호 (숫자 1~8자리)'));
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

    const goBtn = core.el('button', 'lab-btn lab-btn-primary', '이 조건으로 열기');
    form.append(taskField, seedField, goBtn);

    const outRow = core.el('div', 'hub-link-out');
    const urlInput = core.el('input', 'lab-input');
    urlInput.readOnly = true;
    urlInput.setAttribute('aria-label', '학생에게 배부할 과제 링크');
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
      copyBtn.textContent = ok ? '복사 완료!' : '위 주소 직접 복사';
      core.announce(ok ? '학생 배부용 과제 링크를 복사했습니다.' : '입력칸의 주소를 복사해 주세요.');
    });

    refreshLink();
    teacher.append(
      core.el('p', 'ev-muted', '같은 과제 번호를 칠판이나 QR로 공유하면 모든 학생이 같은 전표·날씨·수요 조건에서 전략을 비교할 수 있습니다.'),
      form,
      outRow
    );
    wrap.append(teacher);

    host.replaceChildren(wrap);
  }

  homeBtn.addEventListener('click', () => navigate(null, null));

  const params = new URLSearchParams(location.search);
  const initialTask = params.get('task');
  if (initialTask) {
    navigate(initialTask, params.get('seed'));
  } else {
    renderHub(null);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
