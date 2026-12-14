/* 야외 잔디마당 · 치즈의 쉬는 시간 */
(() => {
  'use strict';

  // 게임의 좌표 단위는 그림의 원본 픽셀. 점프 높이는 발바닥부터 잰다.
  const STEP = 1 / 120, DURATION = 25, LAST = DURATION / STEP;
  const X = 64, FLOOR = 197, WIDTH = 352, HEIGHT = 236;
  const distance = t => 148 * t + 1.6 * t * t;
  const stages = ['잔디마당', '카페 부스', '예술제 무대'];
  const stageAt = progress => progress < .31 ? 0 : progress < .71 ? 1 : 2;
  const hurdles = [1.81, 3.55, 5.22, 6.86, 8.36, 9.98, 11.36, 12.82, 14.26, 15.63, 17, 18.44, 19.8, 21.18, 22.55, 24.04];
  const courses = [[3, 7, 10, 14], [3, 6, 9, 13], [3, 7, 11, 15]];
  const count = (hurdles.length + 1) * 3;
  // 6콤보부터 15점, 12콤보부터 20점. 장애물은 하나에 20점.
  const maxPoints = 5*10 + 6*15 + (count-11)*20 + hurdles.length*20;
  const stars = points => points >= 800 ? 3 : points >= 400 ? 2 : points >= 100 ? 1 : 0;
  let previous = -1;
  function chooseCourse() {
    previous = previous < 0 ? Math.floor(Math.random() * courses.length)
      : (previous + 1 + Math.floor(Math.random() * (courses.length - 1))) % courses.length;
    return previous;
  }

  function create(course, assist = false) {
    const fish = [], obstacles = [];
    const arc = (t, high) => {
      for (let i=-1; i<=1; i++) {
        fish.push({
          x: distance(t + i*.22) + 7,
          y: high ? [75,124,104][i+1] : [56,83,56][i+1],
          state: 'ahead'
        });
      }
    };
    arc(.37, false);  // 첫 터치로 바로 붕어빵 세 개를 먹는다.
    hurdles.forEach((when, i) => {
      const high = courses[course].includes(i);
      const t = i < 4 ? when : when + [.08, 0, -.08][(i+course) % 3];
      obstacles.push({x:distance(t), t, signal:Math.ceil((t-.55)/STEP), high, bag:(i+course)%3===1, state:'ahead'});
      arc(t, high);
    });
    return {
      fish, obstacles, reach:assist ? 30 : 24, ticks:0, y:0, vy:0, jumps:0, buffered:0,
      caught:0, points:0, combo:0, peak:0, cleared:0, bump:0
    };
  }

  function jump(run) {
    if (run.ticks >= LAST) return false;
    // 이미 두 번 뛴 뒤, 착지 직전의 터치도 다음 점프로 받아 준다.
    if (run.jumps >= 2) {
      if (run.vy < 0 && run.y < 25) run.buffered = 12;
      return false;
    }
    run.vy = run.jumps ? 303 : 334;
    run.jumps++;
    run.bump = 0;
    return true;
  }

  function advance(run, cue) {
    if (run.ticks >= LAST) return;
    const d = distance(++run.ticks * STEP);
    if (run.bump > 0) run.bump--;
    if (run.jumps) {
      run.y += (run.vy - 450*STEP)*STEP;
      run.vy -= 900*STEP;
      if (run.y <= 0) {
        run.jumps = run.y = run.vy = 0;
        cue('land');
        if (run.buffered) jump(run);
        run.buffered = 0;
      }
    }
    if (run.buffered) run.buffered--;
    for (const o of run.obstacles) {
      if (o.state !== 'ahead') continue;
      if (o.signal === run.ticks) cue('signal',o);
      const dx = o.x - d;
      if (dx > 18) break;
      // 귀·꼬리·발끝이 살짝 스쳐도 넘어갈 수 있게 몸통 안쪽만 판정.
      if (dx < -18) {
        o.state = 'over';
        run.cleared++; run.points += 20;
        cue('over');
      } else if (run.y < (o.bag ? 24 : 19)) {
        o.state = 'hit';
        run.combo = 0; run.bump = 43;
        cue('hit');
      }
    }
    for (const f of run.fish) {
      if (f.state !== 'ahead') continue;
      const dx = f.x - d - 7;
      if (dx > run.reach) break;
      if (dx < -run.reach) {
        f.state = 'missed';
        run.combo = 0;
      } else if ((dx/run.reach)**2 + ((f.y - run.y - 23)/(run.reach+4))**2 <= 1) {
        f.state = 'caught';
        run.caught++; run.combo++;
        run.peak = Math.max(run.peak, run.combo);
        const points = run.combo >= 12 ? 20 : run.combo >= 6 ? 15 : 10;
        run.points += points;
        cue('fish', f, points);
      }
    }
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {jump,create,advance,stars,LAST,STEP,chooseCourse,maxPoints,courses:courses.length};
    return;
  }

  // 학교, 바닥, 고양이는 정수 좌표에 각각 얹는다.
  function drawField(c, art, run, mode, motion, effects, celebration) {
    const {width, height} = c.canvas;
    const t = run.ticks*STEP, d = distance(t), progress=d/distance(DURATION);
    const zone = stageAt(progress);
    const still = !motion;
    const finish = mode==='finish';
    const moving = mode !== 'ready' && !finish;
    c.save();
    c.imageSmoothingEnabled = false;
    c.fillStyle = '#72c9ef'; c.fillRect(0,0,width,height);
    c.translate(0,height-HEIGHT);
    const offset = (WIDTH-width)/2;
    const view = still ? [0,.49,1][zone] : progress;
    c.drawImage(art.sky, -Math.round(view*340)-offset, 0);
    c.drawImage(art.campus, -Math.round(view*1024)-offset, 0);
    const shift = still ? 0 : Math.round(d)%WIDTH;
    c.drawImage(art.field,-shift,160);
    if (shift) c.drawImage(art.field,WIDTH-shift,160);
    // 짙은 외곽선의 치즈와 먹을 것이 먼저 보이도록 먼 풍경만 밝힌다.
    c.fillStyle='rgba(255,252,234,.19)';
    c.fillRect(0,0,width,160);

    const round = Math.round;
    function spot(x,y,w,h,color) {
      c.fillStyle=color;
      c.fillRect(round(x)-w,round(y)-h,w*2+1,h*2+1);
    }
    function sparkle(x,y,color,r) {
      spot(x,y,0,r,color);spot(x,y,r,0,color);
      if(r>=3) spot(x,y,1,1,color);
    }
    function icon(i,x,y) {
      c.drawImage(art.sprites,40*i,50,40,40,round(x)-20,round(y)-20,40,40);
    }
    for (const o of run.obstacles) {
      const dx = o.x-d;
      if (dx < -X-24 || dx > width+45) continue;
      const px = X + distance(o.t-.41)-d;
      if(px > -20) {
        c.drawImage(art.sprites,120,50,40,40,round(px)-11,FLOOR-6,22,18);
      }
      const x = X+round(dx);
      spot(x,FLOOR,16,1,'#719949');
      if(o.state==='hit') c.globalAlpha=.55;
      icon(o.bag?2:1,x,FLOOR-19);
      c.globalAlpha=1;
    }
    for (const f of run.fish) {
      const x = X+round(f.x-d);
      if (f.state==='caught' || x < -22 || x > width+22) continue;
      const y=FLOOR-f.y;
      icon(0,x,y);
      const size = still ? 2 : 2+round(Math.sin(8*t+f.x)*1.5);
      sparkle(x+10,y-12,'#fffec7',size);
      sparkle(x-10,y+11,'#fffec7',2);
    }

    // 마지막에는 치즈가 무대 앞으로 뛰어든다. 동작 줄이기를 켜면 제자리에 멈춘다.
    const end = finish && motion ? Math.min(celebration*1.6,1) : 0;
    const cx = X+round(end*(width/2-X));
    const lift = run.bump && motion ? 10*Math.sin(Math.PI*run.bump/43) : 0;
    const h = finish && still ? 0 : round(run.y*(1-end)+lift+38*4*end*(1-end));
    if(finish && motion) {
      for(let i=0;i<25;i++) {
        const u = (celebration + i*.071)%1;
        const x = i*width/25+8*Math.sin(8*u);
        spot(x, -20+u*HEIGHT, 1, 2, ['#fff3b0','#f67482','#78ecbb','#ffbb42'][i%4]);
      }
    }
    spot(cx,FLOOR,Math.max(8,21-round(h/8)),1,'#749947');
    let frame;
    if (finish && motion && end<1) frame=end<.55 ? 10 : 12;
    else if (run.bump) frame=13;
    else if (!moving) frame=finish ? 1 : 0;
    else if (run.jumps) frame=run.vy< -100 ? 12 : run.jumps===2 ? 11 : 10;
    else frame=still ? 0 : 2+Math.floor(d/8)%8;
    if (motion && !run.jumps && moving && !run.bump) {
      // 발구름과 함께 흩어지는 작은 흙먼지
      for(let i=0;i<3;i++){
        const u=(d/52+i/3)%1;
        spot(X-23-28*u,FLOOR-2-6*u,round(2*(1-u)),round(2*(1-u)),'#fff4b2');
      }
    }
    if (motion && run.combo>=6 && moving) {
      for(let i=0;i<6;i++) {
        const u=(t*2+i/6)%1;
        sparkle(X-24-u*48,FLOOR-h-18+7*Math.sin(t*17+i),run.combo>=12?'#ffef46':'#fffde6',round((1-u)*3));
      }
    }
    c.drawImage(art.sprites,68*frame,0,68,50,cx-38,FLOOR-48-h,68,50);
    for(const fx of effects){
      const u=(run.ticks-fx.at)/fx.life;
      if (u>=1) continue;
      const x=fx.x+u*fx.dx, y=fx.y+u*fx.dy+u*u*fx.fall;
      if (fx.text) {
        c.font='900 15px "Elice DX Neolli", sans-serif';
        c.textAlign='center'; c.lineWidth=3;
        c.strokeStyle='#533339'; c.strokeText(fx.text,round(x),round(y));
        c.fillStyle='#fff9c8'; c.fillText(fx.text,round(x),round(y));
      } else sparkle(x,y,fx.color,round((1-u)*fx.r));
    }
    c.restore();
  }

  // 완주한 예술제 무대와 결승선을 한 장에 담는다. 미리 읽은 그림만 이용한다.
  function keepsake(art,run) {
    const photo=document.createElement('canvas');
    photo.width=352; photo.height=80;
    photo.setAttribute('role','img');
    photo.setAttribute('aria-label','붕어빵을 물고 예술제 무대 앞 결승선을 넘는 치즈');
    const c=photo.getContext('2d');
    c.imageSmoothingEnabled=false;
    c.drawImage(art.sky,0,0,704,160,0,-22,352,80);
    c.drawImage(art.campus,700,0,704,160,0,-22,352,80);
    c.drawImage(art.field,0,0,352,76,0,58,352,23);
    c.fillStyle='rgba(255,252,234,.23)';c.fillRect(0,0,352,58);
    c.fillStyle='#699b4e';c.fillRect(151,65,48,3);
    for(let i=0;i<2;i++)c.drawImage(art.sprites,160+i*352,50,352,40,0,i*40,352,40);
    c.drawImage(art.sprites,14*68,0,68,50,137,14,68,50);
    c.drawImage(art.sprites,0,50,40,40,180,27,32,32);
    if(run.caught>=30) c.drawImage(art.sprites,0,50,40,40,103,2,40,40);
    if(run.caught===count) c.drawImage(art.sprites,0,50,40,40,205,2,40,40);
    return photo;
  }

  function start(container,api) {
    const course = Number.isInteger(api.course) && courses[api.course] ? api.course : chooseCourse();
    const run = create(course, !!api.buddy);
    const motion = !api.reducedMotion;
    const best = Number.isInteger(api.bestScore) ? api.bestScore : null;
    container.innerHTML = `
      <section class="rush">
        <div class="rush-hud">
          <strong class="rush-points">0점</strong>
          <span class="rush-count"><i aria-hidden="true"></i><span>붕어빵 0개</span></span>
          <b class="rush-chain">0콤보</b>
        </div>
        <div class="rush-scene">
          <canvas width="352" height="236" aria-hidden="true"></canvas>
          <span class="rush-zone">잔디마당</span>
          <span class="rush-clock">25초</span>
          <span class="rush-notice" hidden></span>
          <span class="rush-time"><i></i></span>
        </div>
        <div class="rush-controls">
          <button type="button" class="btn btn-primary rush-jump" aria-describedby="rush-help" aria-keyshortcuts="Space ArrowUp Enter">그림 준비 중…</button>
          <button type="button" class="btn rush-pause" aria-keyshortcuts="P" disabled>멈춤</button>
        </div>
        <p id="rush-help">터치·스페이스로 점프! 높이 뜨려면 두 번 톡톡.</p>
        <p class="rush-best"></p>
      </section>`;
    const $ = selector => container.querySelector(selector);
    const canvas = $('canvas'), c = canvas.getContext('2d');
    const score = $('.rush-points'), combo = $('.rush-chain'), collected = $('.rush-count span');
    const note = $('.rush-notice'), zone = $('.rush-zone'), clock = $('.rush-clock');
    const meter = $('.rush-time i'), action = $('.rush-jump'), pauseButton = $('.rush-pause');
    const tip = $('.rush-best');
    const controller = new AbortController();
    const on = (node, event, fn) => node.addEventListener(event, fn, {signal:controller.signal});
    const art = {}, effects = [];
    let mode='loading', frame=0, previousTime=0, carry=0, queued=false;
    let notice='', noticeUntil=0, endedAt=0, celebration=0;

    function show(text,ticks=60) {
      notice=text; noticeUntil=run.ticks+ticks;
    }

    function burst(x,y,colors,n=6,power=22) {
      if (!motion) return;
      for (let i=0;i<n;i++) {
        const a=i*2*Math.PI/n;
        effects.push({at:run.ticks,life:42,x,y,dx:Math.cos(a)*power,dy:Math.sin(a)*power-12,
          fall:18,color:colors[i%colors.length],r:2+i%3});
      }
    }

    function cue(event,f,amount) {
      if(event==='signal') {
        // 색을 보지 않고도 점프할 시점을 알 수 있게, 높은 줄에는 더 높은 신호음.
        api.cue?.(f.high?'ribbon':'roll');
      } else if(event==='fish') {
        const x=X+f.x-distance(run.ticks*STEP),y=FLOOR-f.y;
        burst(x,y,['#fff6b1','#ffdd35','#fff']);
        if(motion) effects.push({at:run.ticks,life:36,x:x+5,y:y-5,dx:8,dy:-32,fall:0,text:'+'+amount});
        if (run.combo===6) show('6콤보! 붕어빵 15점');
        if (run.combo===12) show('12콤보! 붕어빵 20점');
        api.cue?.('merge',1+(run.combo-1)%6);
      } else if(event==='land') burst(X,FLOOR-3,['#ffeba8','#fff4b2'],5,10);
      else if(event==='hit') {
        burst(X,FLOOR-32,['#ffadbc','#fff5ae','#fff'],8,26);
        api.cue?.('bump'); show('앗! 다시 뛰자',54);
      } else if(event==='over') {
        if(motion) effects.push({at:run.ticks,life:40,x:X-30,y:FLOOR-21,dx:0,dy:-18,fall:0,text:'+20'});
      }
    }

    function refresh() {
      const t=run.ticks*STEP, progress=distance(t)/distance(DURATION);
      const zoneName=stages[stageAt(progress)];
      if (zone.textContent!==zoneName) {
        zone.textContent=zoneName;
        api.announce(zoneName+' 도착. '+run.points+'점');
      }
      function write(el,txt) { if(el.textContent!==txt) el.textContent=txt; }
      write(score,run.points+'점');
      write(collected,'붕어빵 '+run.caught+'개');
      write(combo,run.combo+'콤보');
      combo.classList.toggle('is-hot',run.combo>=6);
      write(clock,Math.ceil(DURATION-t)+'초');
      meter.style.transform='scaleX('+(1-t/DURATION)+')';
      const obstacle=run.obstacles.find(o=>o.state==='ahead');
      const eta=obstacle ? obstacle.t-t : Infinity;
      const double=run.jumps===1 && obstacle?.high && eta<.37 && eta>0;
      const now=run.jumps===0 && !!obstacle && run.ticks>=obstacle.signal && eta>.2;
      const prompt = mode==='paused' ? '잠깐 쉬는 중' :
        mode==='finish' ? '완주!' : mode==='ready' ? '' :
        double ? '한 번 더!' : now ? (obstacle.high ? '두 번 톡톡!' : '점프!') :
        run.ticks<noticeUntil ? notice : '';
      note.hidden=!prompt;
      write(note,prompt);
      action.classList.toggle('is-go',mode==='play' && (now || double));
      drawField(c,art,run,mode,motion,effects,celebration);
    }

    function layout() {
      const portrait=matchMedia('(max-aspect-ratio: 3/5) and (max-width: 520px) and (min-height: 620px)').matches;
      canvas.width=portrait ? 284 : WIDTH;
      canvas.height=portrait ? 268 : HEIGHT;
      if (mode!=='loading' && mode!=='error') refresh();
    }

    function finish() {
      mode='done';
      const extra=document.createElement('div');
      extra.className='rush-summary';
      const detail=document.createElement('p');
      detail.className='rush-result';
      const earned=stars(run.points);
      const headline=run.caught===count ? '모두 모았어요!' : earned===3 ? '' :
        ['첫 별','별 두 개','별 세 개'][earned]+'까지 '+([100,400,800][earned]-run.points)+'점!';
      const food=document.createElement('span');
      food.textContent=(headline?headline+' ':'')+'붕어빵 '+run.caught+'/'+count+'개';
      const obstacles=document.createElement('span');
      obstacles.textContent='장애물 '+run.cleared+'/'+hurdles.length+'개 통과 · 최고 '+run.peak+'콤보';
      detail.append(food,' ',obstacles);
      extra.append(keepsake(art,run),detail);
      api.done({stars:earned,points:run.points,course,extra});
    }

    function tick(time) {
      if (mode==='finish') {
        celebration=(time-endedAt)/880;
        if (celebration>=1) finish();
        else {
          if(motion)drawField(c,art,run,mode,motion,effects,celebration);
          frame=requestAnimationFrame(tick);
        }
        return;
      }
      if(mode!=='play')return;
      if(previousTime) carry+=Math.min(.1,(time-previousTime)/1000);
      previousTime=time;
      while(carry+1e-9>=STEP && run.ticks<LAST){
        advance(run,cue); carry-=STEP;
      }
      for (let i=effects.length-1;i>=0;i--) {
        if (run.ticks-effects[i].at>=effects[i].life) effects.splice(i,1);
      }
      if(run.ticks===LAST) {
        mode='finish'; endedAt=time;
        effects.length=0;
        pauseButton.disabled=true;
        action.textContent='완주!';
        api.cue?.('clear');
      }
      refresh();
      frame=requestAnimationFrame(tick);
    }

    function play() {
      if (mode==='loading') {queued=true;return;}
      if (mode==='error') {load();return;}
      if (document.hidden) return;
      if (mode==='ready' || mode==='paused') {
        const resume=mode==='paused';
        mode='play'; previousTime=0;
        pauseButton.disabled=false;
        action.textContent='점프!';
        action.focus({preventScroll:true});
        frame=requestAnimationFrame(tick);
        if (resume) { refresh(); return; }
        api.engage?.('play');
      }
      if(mode==='play' && jump(run)) {
        burst(X,FLOOR-run.y,['#fff3c2','#fff'],6,13);
      }
    }
    function pause() {
      queued=false;
      if(mode!=='play')return;
      mode='paused'; cancelAnimationFrame(frame);
      pauseButton.disabled=true; action.textContent='이어서 달리기';
      action.focus({preventScroll:true});refresh();
    }
    for(const target of [canvas,action]) {
      on(target,'pointerdown',e=>{
        if(e.button!==0 || e.isPrimary===false)return;
        e.preventDefault(); play();
      });
    }
    // 키보드와 보조기기로 만든 click은 pointerdown과 중복 집계하지 않는다.
    on(action,'click',e=>{ if(!e.detail)play(); });
    on(pauseButton,'click',pause);
    on(document,'keydown',e=>{
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.code==='KeyP' && (mode==='play' || mode==='paused')) {
        e.preventDefault();
        if (!e.repeat) mode==='paused' ? play() : pause();
        return;
      }
      if (e.target.closest?.('button') && e.target!==action) return;
      if (e.code==='Space' || e.key===' ' || e.key==='ArrowUp' || e.key==='Enter') {
        e.preventDefault(); if(!e.repeat)play();
      }
    });
    on(window,'blur',pause);
    on(document,'visibilitychange',()=>{ if(document.hidden)pause(); });
    on(window,'resize',layout);
    function load() {
      mode='loading';
      action.textContent='그림 준비 중…';
      const images=['sky','campus','field','sprites'];
      Promise.all(images.map(name=>new Promise((resolve,reject)=>{
        const img=new Image();
        img.onload=()=>resolve(img);img.onerror=reject;
        img.src='img/games/rush/'+name+'.png';
      }))).then(loaded=>{
        if(controller.signal.aborted)return;
        images.forEach((name,i)=>{art[name]=loaded[i];});
        mode='ready';
        action.textContent='점프해서 출발!';
        tip.textContent=best===null ? '점프 버튼이 노랗게 바뀔 때 뛰어 보세요.' : '내 최고 기록 '+best.toLocaleString('ko-KR')+'점';
        refresh();
        if (queued)play();
      },()=>{
        if(controller.signal.aborted)return;
        mode='error'; queued=false;
        action.textContent='그림 다시 불러오기';
        tip.textContent='연결을 확인하고 다시 눌러 주세요.';
      });
    }
    layout(); load();
    action.focus({preventScroll:true});
    return () => { controller.abort();cancelAnimationFrame(frame); };
  }

  window.TOUR_GAMES = window.TOUR_GAMES || {};
  window.TOUR_GAMES.rush = {
    title:'치즈의 쉬는 시간',button:'치즈의 쉬는 시간', room:'잔디마당',
    naver:'Rush',maxStars:3,maxPoints,courses:courses.length,
    stamp:'치즈와 잔디마당 완주!',message:'다음엔 카페 부스에서 간식을 직접 만들어 볼까요?', start
  };
})();
