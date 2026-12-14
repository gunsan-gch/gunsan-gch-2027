/* 한 페이지 안에서만 쓰는 저장 대체 수단. 브라우저의 다른 저장소에는 복사하지 않습니다. */
(() => {
  'use strict';
  const memory = new Map();
  let temporary = false;
  window.TourStorage = {
    get temporary() { return temporary; },
    get notice() { return '이 창에서만 기록을 유지해요. 새로고침하거나 창을 닫으면 새 기록이 사라져요.'; },
    getItem(key) {
      if (memory.has(key)) return memory.get(key);
      try { return localStorage.getItem(key); }
      catch { temporary = true; return null; }
    },
    setItem(key, value) {
      if (!temporary) {
        try { localStorage.setItem(key, value); return; }
        catch { temporary = true; }
      }
      // 도장이 임시로 저장되면 그 도장에서 파생된 보상도 임시로 유지합니다.
      memory.set(key, String(value));
    },
    removeItem(key) {
      let previous;
      try { previous = localStorage.getItem(key); }
      catch { temporary = true; }
      // 기존에 저장한 값의 삭제가 거부되면 호출자가 사용자에게 알립니다.
      if (previous != null) localStorage.removeItem(key);
      memory.delete(key);
    }
  };

  const friends = [
    ['cheese', '치즈', 'rush', '붕어빵을 더 멀리서 모아요'],
    ['danpung', '단풍', 'stack', '정중앙 판정이 넓어져요'],
    ['kkamang', '까망', 'phishing', '문자마다 2초 추가'],
    ['eunbyeol', '은별', 'ai', '손님마다 5초 추가'],
    ['bora', '보라', 'art', '첫 조합 힌트 무료'],
    ['hodu', '호두', 'cashier', '영업시간 10초 추가'],
    ['nabi', '나비', 'cafe', '첫 힌트는 별 차감 없이 사용']
  ].map(([id, name, game, skill]) => ({ id, name, game, skill }));
  const collected = () => {
    let ids;
    try { ids = JSON.parse(window.TourStorage.getItem('gch-tour-cats')); } catch {}
    return friends.filter(cat => Array.isArray(ids) && ids.includes(cat.id));
  };
  function active(game, challenge) {
    // 도전 링크는 보낸 사람과 같은 조건으로 한 판만 진행하고 도감에는 넣지 않습니다.
    return challenge ? friends.find(cat => cat.game === game && cat.id === challenge.buddy)
      : collected().find(cat => cat.game === game);
  }
  window.TourBuddies = { friends, collected, active };
})();
