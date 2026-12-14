/* =========================================================================
   군산여상 수업·자율학습 실습실 — 공통 코어 (C07 시드 + C08 최근 5회 성찰)
   - 브라우저(window.LabCore)와 Node(module.exports) 모두에서 동작합니다.
   - 저장 키는 'gch-lab-history-v1'만 사용하며 투어 키(gch-tour-*)에 절대 접근하지 않습니다.
   ========================================================================= */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.LabCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const HISTORY_KEY = 'gch-lab-history-v1';
  const HISTORY_LIMIT = 5;
  const SEED_RE = /^\d{1,8}$/;

  /* ---------- 저장소 접근 (TourStorage 우선, 없으면 메모리) ---------- */

  const fallbackMemory = new Map();
  let memoryOnly = false;

  function resolveStorage(customStorage) {
    if (customStorage) return customStorage;
    if (root && root.TourStorage) return root.TourStorage;
    return {
      get temporary() { return memoryOnly; },
      get notice() { return '이 창에서만 기록을 유지해요. 새로고침하거나 창을 닫으면 새 기록이 사라져요.'; },
      getItem(k) {
        if (fallbackMemory.has(k)) return fallbackMemory.get(k);
        try { return root && root.localStorage ? root.localStorage.getItem(k) : null; }
        catch { memoryOnly = true; return null; }
      },
      setItem(k, v) {
        if (!memoryOnly) {
          try { if (root && root.localStorage) { root.localStorage.setItem(k, v); return; } }
          catch { memoryOnly = true; }
        }
        fallbackMemory.set(k, String(v));
      },
      removeItem(k) {
        try { if (root && root.localStorage) root.localStorage.removeItem(k); }
        catch { memoryOnly = true; }
        fallbackMemory.delete(k);
      }
    };
  }

  /* ---------- C07: 시드 검증 및 결정적 PRNG ---------- */

  function randomSeed() {
    return String(10000 + Math.floor(Math.random() * 89999));
  }

  function normalizeSeed(raw) {
    const trimmed = raw == null ? '' : String(raw).trim();
    if (SEED_RE.test(trimmed) && Number(trimmed) > 0) {
      return { seed: trimmed, adjusted: false };
    }
    return { seed: randomSeed(), adjusted: trimmed.length > 0 };
  }

  function hashSeed(taskId, ver, seed) {
    const text = String(taskId || '') + ':v' + String(ver || 1) + ':' + String(seed || '1');
    let h = 2166136261 >>> 0;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h || 1;
  }

  function createRng(taskId, ver, seed) {
    let state = hashSeed(taskId, ver, seed);
    function next() {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    }
    function int(min, max) {
      return min + Math.floor(next() * (max - min + 1));
    }
    function pick(list) {
      return list[Math.floor(next() * list.length)];
    }
    function shuffle(list) {
      const arr = list.slice();
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      return arr;
    }
    return { next, int, pick, shuffle };
  }

  /* ---------- C08: 최근 5회 이력 및 다음 판 다짐 ---------- */

  function readStore(customStorage) {
    const store = resolveStorage(customStorage);
    try {
      const parsed = JSON.parse(store.getItem(HISTORY_KEY) || 'null');
      if (parsed && typeof parsed === 'object' && parsed.tasks && typeof parsed.tasks === 'object') {
        return parsed;
      }
    } catch { /* 손상된 값은 새 객체로 초기화 */ }
    return { v: 1, tasks: {} };
  }

  function writeStore(data, customStorage) {
    const store = resolveStorage(customStorage);
    store.setItem(HISTORY_KEY, JSON.stringify(data));
  }

  function getHistory(taskId, customStorage) {
    const data = readStore(customStorage);
    const list = data.tasks[taskId];
    return Array.isArray(list) ? list.slice(-HISTORY_LIMIT) : [];
  }

  function recordRun(taskId, entry, customStorage) {
    const data = readStore(customStorage);
    const prev = Array.isArray(data.tasks[taskId]) ? data.tasks[taskId] : [];
    const seenSameSeed = prev.some(item => String(item.seed) === String(entry.seed) && Number(item.ver) === Number(entry.ver));
    const item = {
      at: entry.at || Date.now(),
      seed: String(entry.seed),
      ver: Number(entry.ver || 1),
      retry: entry.retry != null ? Boolean(entry.retry) : seenSameSeed,
      score: Math.max(0, Math.min(100, Math.round(Number(entry.score) || 0))),
      metrics: entry.metrics || {},
      misses: Array.isArray(entry.misses) ? entry.misses.slice(0, 5) : [],
      next: entry.next || null
    };
    const nextList = prev.concat(item).slice(-HISTORY_LIMIT);
    data.tasks[taskId] = nextList;
    writeStore(data, customStorage);
    return { entry: item, history: nextList };
  }

  function updateLatestNext(taskId, goalText, customStorage) {
    const data = readStore(customStorage);
    const list = Array.isArray(data.tasks[taskId]) ? data.tasks[taskId] : [];
    if (!list.length) return;
    list[list.length - 1].next = goalText || null;
    data.tasks[taskId] = list.slice(-HISTORY_LIMIT);
    writeStore(data, customStorage);
  }

  function getLastReminder(taskId, customStorage) {
    const list = getHistory(taskId, customStorage);
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i] && list[i].next) return list[i].next;
    }
    return null;
  }

  function clearHistory(taskId, customStorage) {
    const store = resolveStorage(customStorage);
    if (!taskId) {
      store.removeItem(HISTORY_KEY);
      return;
    }
    const data = readStore(customStorage);
    delete data.tasks[taskId];
    writeStore(data, customStorage);
  }

  /* ---------- 포맷 / DOM / 접근성 도우미 ---------- */

  function won(amount) {
    const n = Math.round(Number(amount) || 0);
    const sign = n < 0 ? '−' : '';
    return sign + Math.abs(n).toLocaleString('ko-KR') + '원';
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = String(text);
    if (tag === 'button') node.type = 'button';
    return node;
  }

  let liveTimer = 0;
  function announce(text) {
    const live = typeof document !== 'undefined' && document.getElementById('lab-live');
    if (!live) return;
    live.textContent = '';
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => { live.textContent = text; }, 35);
  }

  function buildTaskUrl(taskId, seed) {
    const base = typeof location !== 'undefined' ? new URL('index.html', location.href) : new URL('https://gunsan-gch.github.io/gunsan-gch-2027/class/index.html');
    base.search = '';
    base.hash = '';
    base.searchParams.set('task', taskId);
    if (seed) base.searchParams.set('seed', String(seed));
    return base.href;
  }

  async function copyText(text, fallbackHost) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* 아래 입력칸 폴백 */ }
    if (fallbackHost) {
      let box = fallbackHost.querySelector('.reflect-copy-out');
      if (!box) {
        box = el('textarea', 'reflect-copy-out');
        box.readOnly = true;
        box.setAttribute('aria-label', '복사할 내용');
        fallbackHost.append(box);
      }
      box.value = text;
      box.focus();
      box.select();
    }
    return false;
  }

  /* ---------- C08 공통 성찰 패널 렌더러 ---------- */

  function renderReflectionPanel(opts) {
    const {
      taskId, taskTitle, seed, ver, entry, history,
      summaryText, nextOptions, onRetrySame, onNewSeed, onCleared
    } = opts;

    const section = el('section', 'lab-card reflect-card');
    section.setAttribute('aria-label', '최근 5회 성찰 패널');

    const head = el('div', 'reflect-head');
    const titleWrap = el('div');
    titleWrap.append(
      el('span', 'lab-tag ' + (entry.retry ? 'lab-tag-warn' : 'lab-tag-ok'), entry.retry ? '같은 조건 재도전' : '새 조건 첫 시도'),
      el('h2', '', taskTitle + ' 성찰 요약')
    );
    const scoreWrap = el('div');
    scoreWrap.append(
      el('div', 'reflect-score', entry.score + '점'),
      el('small', 'ev-muted', '과제 번호 ' + seed + ' · 자료 ' + ver + '판')
    );
    head.append(titleWrap, scoreWrap);
    section.append(head);

    const store = resolveStorage();
    if (store.temporary) {
      section.append(el('p', 'lab-notice', store.notice));
    }

    // 최근 5회 스트립
    section.append(el('h3', '', '최근 ' + history.length + '회 추이 (최대 5회)'));
    const strip = el('ol', 'history-strip');
    history.forEach((h, idx) => {
      const isLast = idx === history.length - 1;
      const li = el('li', 'history-chip' + (isLast ? ' is-latest' : ''));
      li.append(
        el('small', 'ev-muted', (idx + 1) + '회 · #' + h.seed),
        el('strong', '', h.score + '점')
      );
      const bar = el('div', 'history-bar');
      bar.setAttribute('aria-hidden', 'true');
      const fill = el('i');
      fill.style.width = h.score + '%';
      bar.append(fill);
      li.append(bar, el('small', '', h.retry ? '재도전' : '새 조건'));
      strip.append(li);
    });
    section.append(strip);

    // 가장 아쉬운 결정 Top 2
    section.append(el('h3', '', '가장 큰 손실·실수 결정'));
    const misses = Array.isArray(entry.misses) ? entry.misses.slice(0, 2) : [];
    const missWrap = el('div', 'reflect-misses');
    if (!misses.length) {
      missWrap.append(el('p', 'lab-notice lab-notice-ok', '이번 회차에서 핵심 실수가 없었습니다. 새 조건에서도 같은 원칙이 통하는지 확인해 보세요.'));
    } else {
      misses.forEach(m => {
        const box = el('div', 'reflect-miss');
        box.append(
          el('strong', '', m.title + (m.concept ? ' · 개념: ' + m.concept : '')),
          el('span', '', m.detail)
        );
        missWrap.append(box);
      });
    }
    section.append(missWrap);

    // 다음 판에 바꿀 한 가지
    if (Array.isArray(nextOptions) && nextOptions.length) {
      const fieldset = el('fieldset', 'reason-list');
      fieldset.append(el('legend', '', '다음 판에 바꿀 한 가지 (다음 시작 화면에 다시 보여 드려요)'));
      const groupName = 'next-goal-' + taskId + '-' + Date.now();
      nextOptions.forEach(optText => {
        const label = el('label', 'reason-opt');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = groupName;
        radio.value = optText;
        radio.addEventListener('change', () => {
          updateLatestNext(taskId, optText);
          announce('다음 판 다짐을 저장했습니다: ' + optText);
        });
        label.append(radio, el('span', '', optText));
        fieldset.append(label);
      });
      section.append(fieldset);
    }

    // 버튼 5종
    const actions = el('div', 'reflect-actions');
    const sameBtn = el('button', 'lab-btn lab-btn-primary', '같은 조건 다시');
    sameBtn.addEventListener('click', () => onRetrySame && onRetrySame());

    const newBtn = el('button', 'lab-btn', '새 조건 도전');
    newBtn.addEventListener('click', () => onNewSeed && onNewSeed());

    const copyResBtn = el('button', 'lab-btn lab-btn-soft', '결과 요약 복사');
    copyResBtn.addEventListener('click', async () => {
      const ok = await copyText(summaryText, section);
      copyResBtn.textContent = ok ? '결과 요약 복사 완료!' : '아래 상자에서 복사하세요';
      announce(ok ? '결과 요약을 복사했습니다.' : '아래 입력 상자에서 복사해 주세요.');
    });

    const copyLinkBtn = el('button', 'lab-btn lab-btn-soft', '과제 링크 복사');
    copyLinkBtn.addEventListener('click', async () => {
      const url = buildTaskUrl(taskId, seed);
      const ok = await copyText(url, section);
      copyLinkBtn.textContent = ok ? '과제 링크 복사 완료!' : '아래 상자에서 링크 복사';
      announce(ok ? '과제 링크를 복사했습니다.' : '아래 입력 상자에서 과제 링크를 복사해 주세요.');
    });

    const clearBtn = el('button', 'lab-btn lab-btn-soft', '이 기기 기록 지우기');
    clearBtn.addEventListener('click', () => {
      clearHistory(taskId);
      clearBtn.disabled = true;
      clearBtn.textContent = '기록 삭제됨';
      strip.replaceChildren(el('li', 'history-chip', '기록을 모두 지웠습니다.'));
      announce('이 기기에 저장된 실습 기록을 지웠습니다.');
      if (onCleared) onCleared();
    });

    actions.append(sameBtn, newBtn, copyResBtn, copyLinkBtn, clearBtn);
    section.append(actions);
    section.append(el('p', 'ev-muted', '※ 복사한 결과 요약은 학생이 직접 수정할 수 있으므로 정규 평가 증빙이 아니라 모둠 토론·형성평가 참고용으로 활용하세요.'));

    return section;
  }

  return {
    HISTORY_KEY,
    HISTORY_LIMIT,
    normalizeSeed,
    randomSeed,
    hashSeed,
    createRng,
    getHistory,
    recordRun,
    updateLatestNext,
    getLastReminder,
    clearHistory,
    won,
    el,
    announce,
    buildTaskUrl,
    copyText,
    renderReflectionPanel
  };
});
