// 조리제빵실 · 카페 부스 「팬케이크 탑 쌓기」
(() => {
  'use strict';
  const SERVINGS = 12, CENTER = 108, TRAVEL = 68, TOP = 35;
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(x, hi));
  const stars = height => height >= 10 ? 3 : height >= 6 ? 2 : 1;
  const order = (assist = false) => ({ assist, used: 0, layers: [], points: 0, combo: 0, longest: 0, perfects: 0 });

  // 첫 장은 넓은 접시가 받아 준다. 이후엔 맨 위의 팬케이크가 기준점이다.
  function target(s) {
    const n = s.layers.length;
    return {
      x: s.layers.at(-1)?.x ?? CENTER, y: 193 - n * 11,
      reach: n ? Math.max(20, 36 - 2*n) : TRAVEL, center: (s.assist ? 15 : 12) - Math.floor(n / 3)
    };
  }
  // 같은 순서로 완급을 바꿔 별을 보고 맞추게 합니다. 다시 해도 같은 순서예요.
  const tempo = [1, 1, 1, 1.24, .67, .8, 1.35, .95, 1.28, .7, .8, 1.18];
  function glide(s, ms) {
    const speed = (80 + s.layers.length * 10) * (tempo[s.used] || 1);
    const path = ms * speed / 1000 % (TRAVEL * 4);
    return CENTER + (s.used % 2 ? 1 : -1) * (Math.abs(path - TRAVEL * 2) - TRAVEL);
  }
  const bonus = combo => combo ? 100 + 20 * Math.min(combo - 1, 5) + (combo % 3 ? 0 : 120) : 0;
  const maxPoints = Array.from({length: SERVINGS}, (_,i) => 100 + bonus(i+1)).reduce((a,b) => a+b, 0);
  const flavor = used => [0,1,0,2,0,3][used % 6];

  // 입력 순간의 그림으로 판정하고 떨어졌다가 안착할 때만 결과를 반영한다.
  function aim(s, x) {
    if (s.used === SERVINGS) return null;
    const goal = target(s), distance = Math.abs(x - goal.x);
    const hit = distance <= goal.reach;
    const combo = distance <= goal.center ? s.combo + 1 : 0;
    const special = combo > 0 && combo % 3 === 0;
    const points = hit ? 100 + bonus(combo) : 0;
    // 위쪽이 옆으로 쏠려도 다음 정중앙은 항상 양쪽에서 접근할 수 있다.
    const rest = combo ? goal.x : clamp(Math.round((goal.x+x)/2), CENTER-21, CENTER+21);
    return { turn: s.used, x, rest, y: goal.y - 11, hit, combo, special, points,
      topping: special ? 2 : flavor(s.used) };
  }
  function land(s, shot) {
    if (!shot || shot.turn !== s.used || s.used === SERVINGS) return;
    s.used++;
    s.points += shot.points;
    s.combo = shot.combo;
    s.longest = Math.max(s.longest, shot.combo);
    if (shot.combo) s.perfects++;
    if (shot.hit) s.layers.push({ x: shot.rest, topping: shot.topping });
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SERVINGS, maxPoints, order, stars, target, glide, aim, land };
    return;
  }

  const IMG = 'img/games/stack/';
  const fmt = n => n.toLocaleString('ko-KR');
  const ready = im => im.complete && im.naturalWidth > 0;
  const star = [
    '......d......','.....dyd.....','.....dyd.....','....dyyyd....','ddddyyyyydddd',
    'dywyyyyyyyyyd','.dywyyyyyyyd.','..dyyyyyyyd..','...dyyyyyd...','..dyyyoyyyd..',
    '..dyodddoyd..','.dodd...ddod.','.dd.......dd.'
  ];
  function drawStar(ctx,x,y,lit) {
    const colors = { d:'#722d29', o:'#e58d29', y:lit?'#fff7ad':'#ffc53b', w:'#fff' };
    star.forEach((row,j) => {
      for(let i=0;i<row.length;i++) if(row[i]!=='.') {
        ctx.fillStyle = colors[row[i]]; ctx.fillRect(x+i-6,y+j-6,1,1);
      }
    });
  }

  function start(container, api) {
    const s=order(!!api.buddy);
    container.innerHTML = `
      <section class="stack-game" aria-label="팬케이크 열두 장 쌓기">
        <div class="stack-hud">
          <span><b class="stack-height">0</b>층</span>
          <span><b class="stack-score">0</b>점</span>
          <span><b class="stack-left">${SERVINGS}</b>장 남음</span>
        </div>
        <button type="button" class="stack-drop" aria-label="팬케이크 내려놓기" aria-describedby="stack-hint">
          <canvas width="432" height="464" aria-hidden="true"></canvas>
          <span class="stack-tip" id="stack-hint">별 위에서 톡! 4장째부터 속도 변화</span>
          <span class="stack-key">내려놓기 <kbd>Space</kbd></span>
        </button>
        <div class="stack-rules">
          <span>6층 ★★　10층 ★★★</span>
          <span>${api.bestScore == null ? '3콤보마다 +120점' : '내 최고 ' + fmt(api.bestScore) + '점'}</span>
        </div>
      </section>`;
    const $ = name => container.querySelector(name);
    const button = $('.stack-drop'), canvas = $('canvas'), ctx = canvas.getContext('2d');
    const tip = $('.stack-tip'), score = $('.stack-score'), height = $('.stack-height'), left = $('.stack-left');
    const images = ['cafe','toppings','cheese'].map(name => {
      const image = new Image(); image.src = IMG + name + '.png'; return image;
    });
    const [room,food,cat] = images;
    const calm = api.reducedMotion;
    const fallMs = calm ? 0 : 205, settleMs = calm ? 210 : 135;
    let raf=0, previous=null, clock=0, phase='glide', elapsed=0, x=glide(s,0);
    let shot=null, landed=null, lastHit=-Infinity;

    function cake(px,py,topping,scale=1) {
      // 충돌할 때 아랫면을 고정하고 위만 살짝 눌렀다 편다.
      const w=80+(1-scale)*28;
      if (ready(food)) {
        ctx.drawImage(food,0,topping*40,80,40,px-w/2,py+20-37*scale,w,40*scale);
      } else {
        ctx.fillStyle='#893f20';ctx.fillRect(px-37,py-5,74,20);
        ctx.fillStyle='#ffd783';ctx.fillRect(px-36,py-3,72,16);
        ctx.fillStyle='#dc7d28';ctx.fillRect(px-35,py-2,70,7);
      }
    }

    function backdrop() {
      if (ready(room)) ctx.drawImage(room,0,0);
      else {
        ctx.fillStyle='#b2e2f4';ctx.fillRect(0,0,216,232);
        ctx.fillStyle='#ffd0b3';ctx.fillRect(0,170,216,62);
        ctx.fillStyle='#fffcf2';ctx.fillRect(49,181,118,29);
      }
      if (ready(cat)) {
        const pose = calm ? 0 : clock-lastHit<390 ? landed.hit ? 2 : 3 : clock%2900>2750 ? 1 : 0;
        ctx.drawImage(cat,pose*56,0,56,56,0,108,56,56);
      }
    }

    function tower() {
      const age=clock-lastHit;
      for(let i=0;i<s.layers.length;i++) {
        const piece=s.layers[i];
        const press = !calm && age<200 && landed.hit && i===s.layers.length-1;
        const scale = press ? 1-.12*Math.sin(Math.PI * age/100) * (1-age/200) : 1;
        cake(piece.x,182-i*11,piece.topping,scale);
      }
      if(s.used===SERVINGS && ready(food)) {
        const p=target(s);
        if(stars(s.layers.length)===3) ctx.drawImage(food,0,160,80,40,p.x-40,p.y-25,80,40);
        else cake(p.x,p.y,stars(s.layers.length)===2?1:2);
      }
    }

    function guide() {
      const p=target(s), aligned=Math.abs(x-p.x)<=p.center;
      const gx=Math.round(x);
      for(let j=63;j<p.y-10;j+=7) {
        ctx.fillStyle='#6b4b60';ctx.fillRect(gx-1,j,2,3);
        ctx.fillStyle='#fffdf0';ctx.fillRect(gx-1,j,1,2);
      }
      const col=aligned?'#2c715c':'#80403e';
      // 정중앙에 가까울수록 화살표가 별에 맞물린다.
      ctx.fillStyle=col;
      for(let i=0;i<6;i++)ctx.fillRect(gx-5+i,56+i,11-2*i,1);
      ctx.fillStyle=aligned?'#aeffd4':'#fff0b9';
      for(let i=0;i<4;i++)ctx.fillRect(gx-3+i,57+i,7-2*i,1);
      ctx.fillStyle=col;ctx.fillRect(p.x-p.center-1,p.y-1,p.center*2+3,5);
      ctx.fillStyle=aligned?'#a7ffd9':'#fff1ae';ctx.fillRect(p.x-p.center,p.y,p.center*2+1,3);
      drawStar(ctx,p.x,p.y,aligned);
      cake(x,TOP,flavor(s.used));
    }

    function falling() {
      const t=elapsed/fallMs;
      const dy=(shot.y-TOP)*t*t;
      // 빗나간 장은 탑 옆으로 미끄러진다.
      const flip=shot.hit ? 0 : Math.sign(shot.x-target(s).x);
      const dx=shot.hit ? (shot.rest-shot.x) * t**3 : 80 * flip * t**3;
      ctx.save();ctx.translate(shot.x+dx,TOP+dy+flip*flip*36*t*t);
      ctx.rotate(flip*t*t*1.6);
      cake(0,0,flavor(s.used));ctx.restore();
    }
    function sparkle() {
      const t=(clock-lastHit)/460;
      if(calm || t>=1 || !landed.hit) return;
      const radius=landed.special ? 67 : 49;
      const dots=landed.combo ? 14 : 6;
      for(let i=0;i<dots;i++){
        const a=i*Math.PI*2/dots, dx=Math.cos(a)*(27+t*radius);
        const x=Math.round(landed.rest+dx), y=Math.round(landed.y+Math.sin(a)*(10+20*t)-38*t+26*t*t);
        const size=Math.ceil((1-t)*(i%3 ? 2 : 4));
        ctx.fillStyle= ['#fffbea','#ffbf22','#ea4166','#88e6e2'][i%4];
        ctx.fillRect(x-1,y-size,2,2*size+1);ctx.fillRect(x-size,y-1,2*size+1,2);
      }
    }
    function paint(){
      ctx.setTransform(2,0,0,2,0,0);
      ctx.imageSmoothingEnabled=false;
      backdrop();tower();
      if (phase==='glide') guide();
      if (phase==='fall') falling();
      sparkle();
    }

    function settle(){
      land(s,shot);
      phase='rest';elapsed=0;lastHit=clock;landed=shot;
      const end=s.used===SERVINGS;
      const text = !shot.hit ? (end ? '마지막 한 장이 아깝다!' : '아차! 별을 보고 한 번 더') :
        shot.special ? `딸기 보너스! ${shot.combo}콤보` :
        shot.combo>1 ? `정중앙! ${shot.combo}콤보` :
        shot.combo ? '정중앙!' : '폭신하게 착지!';
      tip.textContent = text + (shot.hit ? '  +'+shot.points+'점' : '');
      tip.dataset.tone = !shot.hit ? 'miss' : shot.combo ? 'perfect':'good';
      score.textContent=fmt(s.points); height.textContent=s.layers.length; left.textContent=SERVINGS-s.used;
      if(end) {
        $('.stack-key').textContent=s.layers.length+'층 완성!';
        button.setAttribute('aria-disabled','true');
      }
      api.cue?.(!shot.hit ? 'bump' : shot.special ? 'ribbon' : 'merge', shot.combo+1);
      api.announce(`${text}. ${s.layers.length}층, ${s.points}점, ${SERVINGS-s.used}장 남음`);
    }

    function finish(){
      phase='done';
      const extra=document.createElement('div');
      extra.className='stack-summary';
      const n=s.layers.length, rank=stars(n);
      const dessert = n===12 ? '치즈의 스페셜' : rank===3 ? '생크림 베리 탑' : rank===2 ? '메이플 버터 탑' : '미니 딸기 탑';
      extra.innerHTML=`<b>${n}층 ${dessert}</b><span>정중앙 ${s.perfects}번 · 최고 ${s.longest}콤보</span>`;
      const image = document.createElement('canvas');
      image.width=canvas.width;image.height=canvas.height;
      image.setAttribute('aria-hidden','true');image.getContext('2d').drawImage(canvas,0,0);
      extra.prepend(image);
      api.done({stars:rank, points:s.points, hints:0, extra});
    }

    function tick(now) {
      if (phase==='done') return;
      const dt=previous===null ? 0 : clamp(now-previous,0,50);
      previous=now;elapsed+=dt;clock+=dt;
      if (phase==='fall' && elapsed>=fallMs) settle();
      if (phase==='rest') {
        if (s.used===SERVINGS) {
          if (elapsed>=850) return finish();
        } else if (elapsed>=settleMs) { phase='glide'; elapsed=0; }
      }
      if(phase==='glide') x=glide(s,elapsed*(calm ? .75 : 1));
      paint();
      raf=requestAnimationFrame(tick);
    }
    function drop(){
      if(phase!=='glide' || document.hidden) return;
      api.engage?.();
      shot=aim(s,x);
      phase='fall';elapsed=0;
      if(calm) settle();
      paint();
    }
    const events=new AbortController();
    const options={signal:events.signal};
    button.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0)return;
      e.preventDefault();
      button.focus({preventScroll:true});drop();
    },options);
    button.addEventListener('keydown',e=>{
      if(e.key!==' ' && e.key!=='Enter')return;
      e.preventDefault();if(!e.repeat)drop();
    },options);
    // 키보드·보조기기에서 포인터 없이 발생한 활성화도 한 번만 처리한다.
    button.addEventListener('click',e=>{if(e.detail===0)drop();},options);
    document.addEventListener('visibilitychange',()=>{
      cancelAnimationFrame(raf);previous=null;
      if(!document.hidden && phase!=='done')raf=requestAnimationFrame(tick);
    },options);
    paint();
    button.focus({preventScroll:true});
    api.announce('별 위를 지날 때 화면을 누르거나 스페이스바를 눌러요. 네 장째부터 속도가 달라져요. 열두 장으로 열 층을 쌓으면 별 세 개예요.');
    raf=requestAnimationFrame(tick);
    return () => {phase='done';cancelAnimationFrame(raf);events.abort();};
  }

  window.TOUR_GAMES = window.TOUR_GAMES || {};
  window.TOUR_GAMES.stack = {
    title:'팬케이크 탑 쌓기', button:'팬케이크 탑 쌓기', room:'조리제빵실', naver:'Stack',
    maxStars:3, maxPoints, stamp:'팬케이크 탑 도장 획득!',
    message:'카페비즈과에서는 디저트와 잘 어울리는 음료를 함께 만들어요.',
    cta:{href:'../index.html#cafe',label:'카페비즈과 알아보기 →'},
    start
  };
})();
