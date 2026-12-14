/* =========================================================================
   군산여상 미리 해 보기 · 경영·금융 미니게임 공통 코어 (시드 + 최근 5판 비교)
   - 브라우저(window.LabCore)와 Node(module.exports) 공용
   - 저장 키: 'gch-lab-history-v1'만 사용 (투어 키 미접촉)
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

  function readStore(customStorage) {
    const store = resolveStorage(customStorage);
    try {
      const parsed = JSON.parse(store.getItem(HISTORY_KEY) || 'null');
      if (parsed && typeof parsed === 'object' && parsed.tasks && typeof parsed.tasks === 'object') {
        return parsed;
      }
    } catch { /* 초기화 */ }
    return { v: 1, tasks: {} };
  }

  function writeStore(data, customStorage) {
    resolveStorage(customStorage).setItem(HISTORY_KEY, JSON.stringify(data));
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
    const base = typeof location !== 'undefined'
      ? new URL('index.html', location.href)
      : new URL('https://gunsan-gch.github.io/gunsan-gch-2027/class/index.html');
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

  function renderReflectionPanel(opts) {
    const {
      taskId, taskTitle, seed, ver, entry, history,
      summaryText, nextOptions, deptHook, onRetrySame, onNewSeed, onCleared
    } = opts;

    const section = el('section', 'lab-card reflect-card');
    section.setAttribute('aria-label', '내 기록 돌아보기');

    const head = el('div', 'reflect-head');
    const titleWrap = el('div');
    titleWrap.append(
      el('span', 'lab-tag ' + (entry.retry ? 'lab-tag-warn' : 'lab-tag-ok'), entry.retry ? '같은 판 재도전' : '새 판 첫 도전'),
      el('h2', '', '내 기록 비교 (최근 ' + history.length + '판)')
    );
    const scoreWrap = el('div');
    scoreWrap.append(
      el('div', 'reflect-score', entry.score + '점'),
      el('small', 'ev-muted', '판 번호 #' + seed)
    );
    head.append(titleWrap, scoreWrap);
    section.append(head);

    const store = resolveStorage();
    if (store.temporary) {
      section.append(el('p', 'lab-notice', store.notice));
    }

    // 직전 판 대비 변화 한 줄
    if (history.length >= 2) {
      const prev = history[history.length - 2];
      const diff = entry.score - prev.score;
      const msg = diff > 0
        ? '직전 판보다 ' + diff + '점 올랐어요! 전략이 훨씬 좋아졌네요.'
        : diff === 0
          ? '직전 판과 같은 점수예요. 다른 방법을 한 번 시험해 볼까요?'
          : '직전 판보다 ' + Math.abs(diff) + '점 내려갔어요. 아래 팁을 보고 다시 도전해 봐요!';
      section.append(el('p', 'lab-notice ' + (diff > 0 ? 'lab-notice-ok' : ''), msg));
    }

    // 최근 5판 스트립
    const strip = el('ol', 'history-strip');
    history.forEach((h, idx) => {
      const isLast = idx === history.length - 1;
      const li = el('li', 'history-chip' + (isLast ? ' is-latest' : ''));
      li.append(
        el('small', 'ev-muted', (idx + 1) + '판'),
        el('strong', '', h.score + '점')
      );
      const bar = el('div', 'history-bar');
      bar.setAttribute('aria-hidden', 'true');
      const fill = el('i');
      fill.style.width = h.score + '%';
      bar.append(fill);
      li.append(bar, el('small', '', h.retry ? '재도전' : '새 판'));
      strip.append(li);
    });
    section.append(strip);

    // 아까웠던 포인트 Top 2
    const misses = Array.isArray(entry.misses) ? entry.misses.slice(0, 2) : [];
    if (misses.length) {
      section.append(el('h3', '', '여기만 바꾸면 점수가 쑥 올라가요!'));
      const missWrap = el('div', 'reflect-misses');
      misses.forEach(m => {
        const box = el('div', 'reflect-miss');
        box.append(el('strong', '', m.title), el('span', '', m.detail));
        missWrap.append(box);
      });
      section.append(missWrap);
    }

    // 다음 판 작전 (선택)
    if (Array.isArray(nextOptions) && nextOptions.length) {
      const fieldset = el('fieldset', 'reason-grid');
      fieldset.append(el('legend', '', '다음 판에 써 볼 작전 하나 고르기 (선택)'));
      const groupName = 'next-goal-' + taskId + '-' + Date.now();
      nextOptions.forEach(optText => {
        const label = el('label', 'reason-opt');
        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = groupName;
        radio.value = optText;
        radio.addEventListener('change', () => {
          updateLatestNext(taskId, optText);
          announce('다음 판 작전을 기억해 뒀어요: ' + optText);
        });
        label.append(radio, el('span', '', optText));
        fieldset.append(label);
      });
      section.append(fieldset);
    }

    // 주요 액션 버튼
    const actions = el('div', 'reflect-actions');
    const sameBtn = el('button', 'lab-btn lab-btn-primary', '🔁 같은 판으로 만회하기');
    sameBtn.addEventListener('click', () => onRetrySame && onRetrySame());

    const newBtn = el('button', 'lab-btn lab-btn-ok', '✨ 새 판 도전하기');
    newBtn.addEventListener('click', () => onNewSeed && onNewSeed());

    const copyLinkBtn = el('button', 'lab-btn lab-btn-soft', '친구에게 이 판 보내기');
    copyLinkBtn.addEventListener('click', async () => {
      const url = buildTaskUrl(taskId, seed);
      const ok = await copyText(url, section);
      copyLinkBtn.textContent = ok ? '링크 복사 완료!' : '아래 주소 복사';
      announce(ok ? '같은 판 링크를 복사했어요.' : '아래 상자에서 링크를 복사해 주세요.');
    });

    const copyResBtn = el('button', 'lab-btn lab-btn-soft', '결과 복사');
    copyResBtn.addEventListener('click', async () => {
      const ok = await copyText(summaryText, section);
      copyResBtn.textContent = ok ? '결과 복사 완료!' : '아래 글 복사';
      announce(ok ? '결과를 복사했어요.' : '아래 상자에서 복사해 주세요.');
    });

    const clearBtn = el('button', 'lab-btn lab-btn-soft', '기록 지우기');
    clearBtn.addEventListener('click', () => {
      clearHistory(taskId);
      clearBtn.disabled = true;
      clearBtn.textContent = '기록 삭제됨';
      strip.replaceChildren(el('li', 'history-chip', '기록을 지웠어요.'));
      announce('이 기기의 기록을 지웠어요.');
      if (onCleared) onCleared();
    });

    actions.append(sameBtn, newBtn, copyLinkBtn, copyResBtn, clearBtn);
    section.append(actions);

    // 군산여상 학과 연결 카드
    if (deptHook) {
      const hook = el('div', 'dept-hook');
      hook.append(el('p', '', deptHook.text));
      const a = el('a', 'lab-btn lab-btn-warm', deptHook.label);
      a.href = deptHook.href;
      hook.append(a);
      section.append(hook);
    }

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
