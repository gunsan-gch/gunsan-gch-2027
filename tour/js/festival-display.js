/* 부스 진열대. 도장이 있는 체험만 표시합니다. 저장값은 선택 번호, 색, 게임 속 가상 금액뿐입니다.
   도장과 별은 games.js에서 별도로 관리하며, 과거 도장에 없는 선택은 임의로 채우지 않습니다. */
window.TourFestivalDisplay = (() => {
  'use strict';
  const KEY = 'gch-tour-festival-display-v1';
  const games = window.TOUR_GAMES;
  let temporary = null;

  function read() {
    if (temporary) return temporary;
    try {
      const data = JSON.parse(localStorage.getItem(KEY));
      if (data && typeof data === 'object' && !Array.isArray(data)) return data;
    } catch { /* 저장소를 못 쓰거나 값이 깨졌을 때도 체험을 계속합니다. */ }
    return {};
  }
  function keep(id, value) {
    const data = { ...read(), [id]: value };
    try { localStorage.setItem(KEY, JSON.stringify(data)); temporary = null; }
    catch { temporary = data; }
  }
  function reset() {
    temporary = null;
    try { localStorage.removeItem(KEY); } catch { temporary = {}; }
  }
  const list = data => Array.isArray(data) ? data : [];
  const tiers = data => [...new Set(list(data).filter(t => games.goods?.item?.(t)))].sort((a,b) => a-b);
  function keepGoods(made, shipped) {
    const old = read().goods;
    keep('goods', {
      made: tiers([...list(old?.made), ...made]),
      shipped: tiers([...list(old?.shipped), ...shipped])
    });
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    node.className = cls;
    if (text) node.textContent = text;
    return node;
  }
  function image(src) {
    const img = el('img', 'festival-pixel');
    img.width = img.height = 40;
    img.alt = '';
    img.src = src;
    return img;
  }
  function row(box, src, title, value) {
    const line = el('div', 'festival-line');
    const words = el('div', 'festival-words');
    words.append(el('small', '', title), el('strong', '', value));
    line.append(image(src), words);
    box.append(line);
    return line;
  }
  const amount = v => Number.isSafeInteger(v) && v >= 0 ? v.toLocaleString('ko-KR') : null;
  function inventory(box, stamps, data) {
    if (stamps.cashier) {
      const sales = amount(data.cashier);
      row(box, 'img/games/stamps/cashier.png', '매점 영수증', sales ? '매출 ' + sales + '원' : '계산대 체험 완료');
    }
    if (!stamps.logistics) return;
    const route = typeof data.logistics === 'string' && /^[AB]{3}$/.test(data.logistics) ? data.logistics : '';
    const paper = el('div', 'festival-inventory');
    paper.append(el('strong', '', '재고표 · 3품목 출고'));
    ['음료', '컵', '빵'].forEach((label, i) => {
      const item = el('span', '');
      item.append(image('img/games/logistics/' + ['drink','cup','bread'][i] + '.png'),
        el('b', '', label + ' 1개'), el('small', '', route ? route[i] + '부스' : '배달 완료'));
      paper.append(item);
    });
    box.append(paper);
  }

  function marketing(box, stamps, data) {
    const post = stamps.ai && games.ai?.poster?.(data.ai);
    const palette = stamps.art && list(data.art).slice(0, 3);
    const painted = palette?.length === 3 && palette.every(rgb =>
      Array.isArray(rgb) && rgb.length === 3 && rgb.every(c => Number.isInteger(c) && c >= 0 && c <= 255));
    if (stamps.art || stamps.ai) {
      const poster = el('div', 'festival-poster');
      if (painted) palette.forEach((rgb, i) => poster.style.setProperty('--paint' + i, 'rgb(' + rgb.join(',') + ')'));
      const text = el('div', 'festival-words');
      text.append(el('small', '', '녹원예술제 · ' + (post ? post.name : '홍보 부스')),
        el('strong', '', post ? post.line : painted ? '내가 섞은 세 가지 색' : '포스터 준비 중'));
      if (!post) text.append(el('small', '', '광고 문구를 고르면 여기에 실려요.'));
      else if (!painted) text.append(el('small', '', '미술실에서 내 색을 입혀 보세요.'));
      else text.append(el('small', '', '내가 고른 문구와 직접 섞은 세 가지 색'));
      poster.append(image(post ? post.image : 'img/games/stamps/art.png'), text);
      box.append(poster);
    }
    if (!stamps.goods) return;
    const delivered = tiers(data.goods?.shipped);
    const crafted = tiers(data.goods?.made).filter(t => !delivered.includes(t));
    const shelf = el('div', 'festival-shelf');
    shelf.append(el('strong', '', '이음 굿즈 진열대'));
    for (const t of [...delivered, ...crafted]) {
      const { name, image: src } = games.goods.item(t);
      const item = el('span', '');
      item.append(image(src), el('b', '', name), el('small', '', delivered.includes(t) ? '납품' : '제작'));
      shelf.append(item);
    }
    if (!delivered.length && !crafted.length) shelf.append(el('small', '', '다시 제작하면 굿즈가 남아요.'));
    box.append(shelf);
  }

  function settlement(box, stamps, data) {
    if (stamps.phishing) row(box, 'img/games/finance/detective.png', '결제 안전 점검', '의심 문자 판별 연습');
    if (stamps.reconcile) row(box, 'img/games/reconcile/receipt.png', '정산 장부', '전표 9쌍 대조 · 누락 3건 확인');
    if (stamps.closing) {
      const net = amount(data.closing);
      const line = row(box, 'img/games/stamps/closing.png', '축제 마감 보고서',
        net ? '순매출 ' + net + '만 원' : 'AI 초안 검토 완료');
      line.append(el('b', 'festival-seal', '정정'));
    }
  }
  function menu(box, stamps, data) {
    if (!stamps.cafe && !stamps.bakery) return;
    const drinks = stamps.cafe ? list(data.cafe).slice(0, 3).map(i => games.cafe?.menu?.(i)).filter(Boolean) : [];
    const loaf = stamps.bakery && ['bread-raw','bread-burnt','bread-okay','bread-good','bread-perfect'].includes(data.bakery)
      ? data.bakery : null;
    const failed = loaf === 'bread-raw' || loaf === 'bread-burnt';
    const set = drinks.length && loaf && !failed;
    const card = el('div', 'festival-menu');
    card.append(el('strong', '', set ? '오늘의 세트 · 빵과 음료 한 잔' : '오늘의 카페 메뉴'));
    const tray = el('div', 'festival-tray');
    for (const drink of drinks) tray.append(image(drink.image));
    if (set) tray.append(el('b', '', '+'));
    if (loaf) tray.append(image('img/games/bakery/' + loaf + '.png?v=20261214-break1'));
    if (!tray.childElementCount) tray.append(image('img/games/departments/cafe.png'));
    card.append(tray);
    if (drinks.length) card.append(el('span', '', drinks.map(d => d.name).join(' · ')));
    if (failed) card.append(el('small', '', (loaf === 'bread-raw' ? '덜 익은 빵' : '탄 빵') + '은 연습용이에요. 다시 구워 봐요!'));
    else if (!loaf && !drinks.length) card.append(el('small', '', '카페 체험을 다시 하면 새 메뉴가 여기에 남아요.'));
    else if (!loaf) card.append(el('small', '', '빵을 구워 세트를 완성해요.'));
    else if (!drinks.length) card.append(el('small', '', '구운 빵에 어울리는 음료를 만들어요.'));
    box.append(card);
  }
  const booths = { erp: inventory, marketing, fintech: settlement, cafe: menu };
  function render(dept, stamps = {}) {
    if (!Object.hasOwn(booths, dept)) return null;
    const box = el('div', 'festival-display festival-' + dept);
    booths[dept](box, stamps, read());
    return box.childElementCount ? box : null;
  }
  document.addEventListener('tour:stamps-reset', reset);
  document.addEventListener('tour:game-result', event => {
    const { id } = event.detail;
    const dept = games[id]?.dept;
    if (!['cashier', 'logistics', 'ai', 'art', 'goods', 'phishing', 'reconcile', 'closing', 'cafe', 'bakery'].includes(id)) return;
    const actions = document.querySelector('#game-body .game-result-actions');
    if (!actions) return;
    // 저장소가 막혀 있어도 지금 만든 결과물은 이 화면에 표시합니다.
    const display = render(dept, { ...window.tourGame?.stamps(), [id]: true });
    if (display) actions.before(display);
  });
  return { keep, keepGoods, render, reset };
})();
