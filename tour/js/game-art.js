/* 5층 미술실 · 「물감 섞기 미션」
   목표 색을 보고 물감 방울을 떨어뜨려 같은 색을 만듭니다. 색 3개를 만들면 끝.
   - 색만 보고 고르지 않아도 되도록, 지금 색이 목표와 얼마나 가까운지와 '무엇을 더 넣으면 좋을지'를 글로 함께 알려 줍니다.
   - 한 방울 되돌리기, 처음부터 다시, 조합 힌트(힌트 수는 결과에 기록)를 쓸 수 있습니다.
   - 아래 TARGETS의 recipe(방울 수)만 바꾸면 목표 색이 바뀝니다. 목표 색은 recipe를 섞은 결과로 계산하므로 항상 만들 수 있습니다. */
(() => {
  'use strict';
  const PAINTS = [
    { id: 'r', name: '빨강', ryb: [1, 0, 0] },
    { id: 'y', name: '노랑', ryb: [0, 1, 0] },
    { id: 'b', name: '파랑', ryb: [0, 0, 1] },
    { id: 'w', name: '흰색' }
  ];
  const TARGETS = [
    { name: '교정 단풍잎 주황', recipe: { r: 1, y: 1 } },
    { name: '잔디마당 연두', recipe: { y: 2, b: 1 } },
    { name: '벚꽃 분홍', recipe: { r: 1, w: 2 } },
    { name: '맑은 하늘색', recipe: { b: 1, w: 2 } },
    { name: '포도 보라', recipe: { r: 1, b: 1 } },
    { name: '은행잎 노랑', recipe: { r: 1, y: 3 } },
    { name: '바닷물 청록', recipe: { y: 1, b: 2 } },
    { name: '라일락 연보라', recipe: { r: 1, b: 1, w: 1 } },
    { name: '복숭아 살구색', recipe: { r: 1, y: 1, w: 2 } }
  ];
  const AREAS = ['풍선', '리본', '하늘'];
  const ROUNDS = AREAS.length, MAX_DROPS = 8;
  const imageUrl = file => 'img/games/art/' + file + '.png?v=20261214';

  /* RYB 물감 섞기 → 화면 색(RGB). 정육면체 8꼭짓점 사이를 보간 (Gossett·Chen 방식) */
  const CORNERS = [
    [255, 255, 255], [255, 255, 0], [255, 0, 0], [255, 128, 0],     // 없음, 노랑, 빨강, 빨강+노랑
    [40, 110, 200], [60, 165, 70], [130, 40, 150], [60, 40, 30]      // 파랑, 노랑+파랑, 빨강+파랑, 셋 다
  ];
  function rybToRgb([r, y, b]) {
    return [0, 1, 2].map(i => {
      const c = k => CORNERS[k][i];
      const x0 = c(0) + (c(2) - c(0)) * r, x1 = c(1) + (c(3) - c(1)) * r;
      const x2 = c(4) + (c(6) - c(4)) * r, x3 = c(5) + (c(7) - c(5)) * r;
      const y0 = x0 + (x1 - x0) * y, y1 = x2 + (x3 - x2) * y;
      return y0 + (y1 - y0) * b;
    });
  }
  /** 방울 수 {r,y,b,w} → [R,G,B]. 색 물감은 비율대로 섞고, 흰색은 그만큼 밝게 */
  function mix(counts) {
    const colored = PAINTS.filter(p => p.ryb).reduce((sum, p) => sum + (counts[p.id] || 0), 0);
    const white = counts.w || 0, total = colored + white;
    if (!total) return [255, 255, 255];
    let rgb = [255, 255, 255];
    if (colored) {
      const ryb = [0, 1, 2].map(i => PAINTS.filter(p => p.ryb).reduce((s, p) => s + p.ryb[i] * (counts[p.id] || 0), 0));
      const top = Math.max(...ryb);
      rgb = rybToRgb(ryb.map(v => v / top));
    }
    const t = white / total;
    return rgb.map(v => Math.round(v + (255 - v) * t * 0.85));
  }
  const css = rgb => `rgb(${rgb.join(',')})`;
  /** 두 색이 얼마나 가까운지 0~100 */
  function closeness(a, b) {
    const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    return Math.max(0, Math.round(100 - d / 2.2));
  }
  function shuffle(list) {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // 세 판이면 아홉 가지 색을 모두 만납니다.
  let deck = [];
  function drawTargets() {
    if (deck.length < ROUNDS) deck = shuffle(TARGETS);
    return deck.splice(0, ROUNDS);
  }

  const recipeText = recipe => PAINTS.filter(p => recipe[p.id])
    .map(p => p.name + ' ' + recipe[p.id] + '방울').join(' + ');

  // 잘못 넣은 물감과 더 필요한 물감은 이름으로도 안내합니다.
  function advice(drops, counts, recipe, score, hinted) {
    if (score === 100) return '딱 맞았어요! 이 색으로 칠해 볼까요?';
    if (hinted) return recipeText(recipe);
    if (drops.length === MAX_DROPS) return '가득 찼어요. 한 방울 빼거나 이대로 칠해요.';
    if (!drops.length) return '물감 통을 눌러 왼쪽 색을 만들어 봐요.';
    const extra = PAINTS.find(p => counts[p.id] && !recipe[p.id]);
    if (extra) {
      return extra.id === drops.at(-1) ? extra.name + '을 한 방울 빼 볼까요?' :
        extra.name + ' 없이 다시 섞어 볼까요?';
    }
    // 같은 비율로 완성할 수 있는 가장 적은 방울 수를 찾습니다.
    const parts = Object.keys(recipe);
    const times = Math.max(...parts.map(id => Math.ceil((counts[id] || 0) / recipe[id])));
    const total = times * parts.reduce((sum, id) => sum + recipe[id], 0);
    if (total > MAX_DROPS) return '더 가깝게 만들려면 한 방울 빼 봐요.';
    const missing = PAINTS.find(p => recipe[p.id] && (counts[p.id] || 0) < recipe[p.id] * times);
    return missing ? missing.name + '을 조금 더 넣어 봐요.' : '좋아요! 칠해 볼까요?';
  }

  function el(tag, className, text = '') {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }

  // 원화의 투명한 부분에 실제로 섞은 색을 칠합니다. 아직 비어 있는 곳은 줄무늬로 표시합니다.
  function drawPoster(canvas, image, colors, crowned) {
    const ctx = canvas.getContext?.('2d');
    if (!ctx) return;
    const fill = (index, fallback) => {
      ctx.fillStyle = colors[index] ? css(colors[index]) : fallback;
      ctx.fillRect(0, 0, 192, 96);
      if (colors[index]) return;
      ctx.strokeStyle = 'rgba(255,255,255,.5)';
      ctx.beginPath();
      for (let x=-96; x<192; x+=7) {
        ctx.moveTo(x,0);
        ctx.lineTo(x+96,96);
      }
      ctx.lineWidth = 2;
      ctx.stroke();
    };
    fill(2, '#caecfb');
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(158,30,23,27,0,0,Math.PI*2);
    ctx.clip();
    fill(0, '#e9e3f9');
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(68,70,64,26);
    ctx.clip();
    fill(1, '#ffdae2');
    ctx.restore();
    ctx.drawImage(image,0,0,192,96,0,0,192,96);
    if (crowned) ctx.drawImage(image,0,96,32,22,84,0,32,22);
  }

  // 원화와 직접 섞은 세 색만 이 기기에서 PNG 한 장으로 만듭니다.
  function postcard(picture, colors) {
    const card = document.createElement('canvas');
    card.width = 1200;
    card.height = 720;
    const ctx = card.getContext('2d');
    ctx.fillStyle = '#fff6de';
    ctx.fillRect(0,0,1200,720);
    ctx.fillStyle = '#162852';
    ctx.fillRect(18,18,1164,588);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(picture,24,24,1152,576);
    const font = getComputedStyle(document.body).fontFamily || 'sans-serif';
    ctx.font = '900 40px ' + font;
    ctx.fillText('군산여자상업고등학교',28,676,670);
    ctx.font = '700 27px ' + font;
    ctx.fillText('내가 고른 세 가지 색',706,674,244);
    colors.forEach((color,i) => {
      ctx.fillStyle = '#162852';
      ctx.fillRect(972+i*70,633,60,54);
      ctx.fillStyle = css(color);
      ctx.fillRect(976+i*70,637,52,46);
    });
    return card.toDataURL('image/png');
  }

  function summary(picture, image, results, average, hints) {
    const box = el('section', 'art-summary');
    const scores = el('ul', 'art-scores');
    const colors = results.map(s => s.color);
    const crowned = results.every(s => s.score === 100);
    results.forEach((result, i) => {
      const row = el('li', 'art-detail', AREAS[i] + ' ' + result.score + '%');
      row.style.setProperty('--paint', css(result.color));
      scores.append(row);
    });
    const save = el('a', 'art-save');
    save.hidden = true;
    save.download = '군산여상-녹원예술제-포스터.png';
    save.setAttribute('aria-label', crowned ? '왕관 치즈 포스터 PNG 저장' : '내 포스터 PNG 저장');
    const preview = el('img','art-photo');
    preview.alt = crowned ? '왕관 쓴 치즈가 있는 녹원예술제 포스터' : '내가 완성한 녹원예술제 포스터';
    preview.width = 1200;
    preview.height = 720;
    save.append(preview,el('span','btn',crowned ? '왕관 치즈 포스터 저장' : '포스터 저장'));
    const report = '평균 ' + average + '%' + (hints ? ' · 힌트 ' + hints + '번' : '');
    box.append(save, scores, el('strong', 'art-average', report));
    function prepareDownload() {
      try {
        drawPoster(picture, image, colors, crowned);
        save.href = preview.src = postcard(picture, colors);
        save.hidden = false;
      } catch { /* 그림 저장을 지원하지 않는 환경에서도 결과와 도장을 보여줍니다. */ }
    }
    if (image.complete && image.naturalWidth) prepareDownload();
    else image.addEventListener('load', prepareDownload, {once:true});
    return box;
  }

  function start(container, api) {
    const picks = drawTargets();
    const scores = [];
    let round = 0, hints = 0, drops = [], hinted = false, over = false;
    container.innerHTML = `
      <section class="art-game">
        <div class="art-header">
          <b class="art-round"></b>
          <h3 class="art-zone"></h3>
          <button class="art-hint" type="button">조합 힌트 −50점</button>
        </div>
        <figure class="art-print">
          <canvas class="art-picture" width="192" height="96" role="img"></canvas>
          <figcaption class="art-challenge"></figcaption>
        </figure>
        <div class="art-tools">
          <div class="art-swatches">
            <p>목표 <b class="art-target-name"></b></p>
            <p><span class="art-mix-label"></span> <b class="art-score"></b></p>
          </div>
          <div class="art-palette" aria-hidden="true">
            <span class="art-target"></span><span class="art-mix"></span>
          </div>
          <div class="art-paints" role="group" aria-label="물감 한 방울씩 넣기"></div>
          <div class="art-status">
            <b class="art-advice"></b>
            <span class="art-drops"></span>
          </div>
          <div class="art-actions">
            <button type="button" class="btn art-undo" aria-keyshortcuts="Backspace" title="한 방울 빼기 (Backspace)">한 방울 빼기</button>
            <button type="button" class="btn art-clear">비우기</button>
            <button type="button" class="btn btn-primary art-done"></button>
          </div>
        </div>
      </section>`;
    const $ = s => container.querySelector(s);
    const root = $('.art-game'), paints = $('.art-paints'), picture = $('.art-picture');
    const hint = $('.art-hint'), undo = $('.art-undo'), clear = $('.art-clear'), done = $('.art-done');
    const mixed = $('.art-mix'), scoreText = $('.art-score'), tip = $('.art-advice');
    const image = document.createElement('img');
    const pots = PAINTS.map((p, i) => {
      const button = el('button', 'art-paint');
      button.type = 'button';
      button.dataset.paint = p.id;
      button.setAttribute('aria-keyshortcuts', i+1);
      button.title = p.name+' 한 방울 넣기 ('+(i+1)+')';
      const jar = el('img','art-jar'), count = el('b','art-count');
      jar.src = imageUrl('paint-'+p.id);
      jar.alt = '';
      jar.width = jar.height = 96;
      button.append(jar, el('span','art-label',p.name), count);
      button.addEventListener('click', () => add(i));
      paints.append(button);
      return {button, jar, count};
    });

    function preview(color, score) {
      const crowned = round === ROUNDS-1 && score === 100 && scores.every(s => s.score === 100);
      $('.art-challenge').textContent = crowned ? '세 곳 모두 100%! 왕관 치즈 완성!' :
        !scores.length ? '세 색 다 100%면 치즈가 왕관을 써요!' :
        scores.map((s,i) => AREAS[i]+' 닮은 정도 '+s.score+'%').join(' · ');
      if (!image.complete || !image.naturalWidth) return;
      const colors = scores.map(s => s.color);
      if (color) colors.push(color);
      drawPoster(picture, image, colors, crowned);
    }

    function render() {
      const counts = {};
      for (const id of drops) counts[id] = (counts[id] || 0) + 1;
      const target = picks[round], color = mix(counts);
      const score = drops.length ? closeness(color, mix(target.recipe)) : 0;
      const full = drops.length >= MAX_DROPS;
      preview(drops.length ? color : null, score);
      mixed.style.backgroundColor = drops.length ? css(color) : '';
      mixed.classList.toggle('is-empty', !drops.length);
      $('.art-mix-label').textContent = drops.length ? '닮은 정도' : '내 팔레트';
      scoreText.textContent = drops.length ? score+'%' : '비어 있음';
      scoreText.setAttribute('aria-label', drops.length ? '닮은 정도 '+score+'%' : '아직 물감을 넣지 않았어요');
      root.classList.toggle('is-perfect', score === 100);
      $('.art-drops').textContent = drops.length + ' / ' + MAX_DROPS + '방울';
      tip.textContent = advice(drops, counts, target.recipe, score, hinted);
      undo.disabled = clear.disabled = done.disabled = !drops.length;
      hint.disabled = hinted || score === 100;
      hint.textContent = hinted ? '힌트 사용함' : api.buddy && !hints ? '보라 힌트 무료' : '조합 힌트 −50점';
      PAINTS.forEach((p, i) => {
        const {button, count} = pots[i], value = counts[p.id] || 0;
        button.disabled = full;
        button.classList.toggle('is-used', value > 0);
        button.setAttribute('aria-label', p.name+' 한 방울 넣기, 지금 '+value+'방울');
        count.textContent = String(value);
      });
      return {score,color};
    }

    function openRound() {
      drops = [];
      hinted = false;
      const target = picks[round], area = AREAS[round];
      $('.art-round').textContent = (round+1)+' / '+ROUNDS;
      $('.art-zone').textContent = area+' 색 만들기';
      $('.art-target-name').textContent = target.name;
      $('.art-target').style.backgroundColor = css(mix(target.recipe));
      picture.setAttribute('aria-label', '녹원예술제 포스터. 지금 칠할 곳은 '+area);
      done.textContent = round === ROUNDS-1 ? '포스터 완성' : area+' 칠하기';
      render();
      container.scrollTop = 0;
      pots[0].button.focus({preventScroll:true});
      api.announce?.((round+1)+'번째, '+area+' 색은 '+target.name+'. '+tip.textContent+' '+$('.art-challenge').textContent);
    }

    // 누른 물감 통에서 오른쪽 팔레트로 한 방울이 튀어 갑니다.
    function splash(index) {
      const {jar} = pots[index];
      if (api.reducedMotion || !jar.animate) return;
      const bounds = root.getBoundingClientRect();
      const center = element => {
        const rect = element.getBoundingClientRect();
        return [rect.left-bounds.left+rect.width/2, rect.top-bounds.top+rect.height/2];
      };
      const [x,y] = center(jar), [endX,endY] = center(mixed);
      const drop = el('span','art-drop');
      drop.style.background = css(mix({[PAINTS[index].id]:1}));
      root.append(drop);
      const at = (a,b,k) => `translate(${a}px,${b}px) rotate(45deg) scale(${k})`;
      const flight = drop.animate([
        {transform:at(x,y,.5)}, {transform:at((x+endX)/2,endY-14,1.25)}, {transform:at(endX,endY,.5)}
      ], {duration:210,easing:'ease-out'});
      flight.onfinish = () => drop.remove();
      jar.animate([{transform:'scale(1.08,.87)'},{transform:'none'}], {duration:180});
      mixed.animate([{transform:'scale(1)'},{transform:'scale(1.08,.94)'},{transform:'scale(1)'}], {delay:160,duration:170});
    }

    function add(i) {
      if (over || drops.length >= MAX_DROPS) return;
      const p = PAINTS[i];
      drops.push(p.id);
      const {score} = render();
      splash(i);
      api.cue?.(score === 100 ? 'ribbon' : 'merge', 1+Math.floor(score/20));
      api.announce?.(p.name+' 한 방울. 닮은 정도 '+score+'%. '+tip.textContent
        + (score === 100 ? ' '+$('.art-challenge').textContent : ''));
      if (score === 100) done.focus({preventScroll:true});
      else if (drops.length === MAX_DROPS) undo.focus({preventScroll:true});
    }

    function remove(all) {
      if (over || !drops.length) return;
      const id = drops.pop();
      if (all) drops = [];
      const {score} = render();
      if (score === 100) done.focus({preventScroll:true});
      else if (!drops.length) pots[0].button.focus({preventScroll:true});
      api.cue?.('merge');
      const name = PAINTS.find(p => p.id === id).name;
      api.announce?.((all ? '비웠어요. ' : name+' 한 방울을 뺐어요. 닮은 정도 '+score+'%. ') + tip.textContent);
    }

    undo.addEventListener('click', () => remove(false));
    clear.addEventListener('click', () => remove(true));
    hint.addEventListener('click', () => {
      if (over || hint.disabled) return;
      hints++;
      hinted = true;
      render();
      (drops.length < MAX_DROPS ? pots[0].button : undo).focus({preventScroll:true});
      api.announce?.('조합 힌트. '+recipeText(picks[round].recipe)+(api.buddy && hints === 1 ? '. 보라가 도와줬어요.' : '. 50점이 줄어요.'));
    });
    done.addEventListener('click', () => {
      if (over || !drops.length) return;
      scores.push(render());
      if (++round < ROUNDS) {
        api.cue?.('clear');
        openRound();
        return;
      }
      over = true;
      const sum = scores.reduce((n, s) => n+s.score, 0);
      const average = Math.round(sum / ROUNDS);
      window.TourFestivalDisplay?.keep('art', scores.map(s => s.color));
      const extra = summary(picture, image, scores, average, hints);
      const points = Math.max(0, sum*10 - Math.max(0, hints - (api.buddy ? 1 : 0))*50);
      api.done({stars:average >= 90 ? 3 : average >= 70 ? 2 : 1, hints, extra, points});
    });
    root.addEventListener('keydown', event => {
      if (over || event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.repeat && event.key === 'Enter') event.preventDefault();
      if (event.key === 'Backspace') {
        event.preventDefault();
        if (!event.repeat) remove(false);
      } else if (/^[1234]$/.test(event.key)) {
        event.preventDefault();
        if (!event.repeat) add(Number(event.key)-1);
      }
    });
    image.addEventListener('load', () => { if (!over) render(); }, {once:true});
    image.src = imageUrl('poster');
    openRound();
    return () => { over = true; };
  }

  window.TOUR_GAMES = window.TOUR_GAMES || {};
  window.TOUR_GAMES.art = {
    title: '물감 섞기 미션', button: '🎨 물감 섞기 미션', room: '5층 미술실',
    naver: 'Art', maxStars: 3, maxPoints: 3000, stamp: '미술실 도장 획득!',
    message: 'AI마케팅과에서는 군산의 상품을 알리는 카드뉴스와 숏폼을 만들어요.',
    cta: { href: '../index.html#marketing', label: 'AI마케팅과 알아보기 →' },
    start
  };
})();
