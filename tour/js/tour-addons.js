/* Optional mission and wardrobe. This module never awards or edits a game stamp. */
(() => {
  if (!window.tourAddonHost || !window.TourCostumes || !window.tourGame || !window.TourStarProgress || !document.querySelector('#festival-dialog')) return;
  const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
  const KEY='gch-tour-addons-v1';
  const rewards=window.TourCostumes.items;
  const rules=window.TourStarProgress;
  const { slots } = rules;
  const slotNames = { head:'머리', back:'등 소품', face:'얼굴', trail:'효과', jacket:'의상' };
  const { collection, departments, matchingSet, sets } = window.TourCostumes;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const fixedMark = [[10, 33]];
  const score=()=>window.tourGame.progress();
  const sheets = [
    { id: 'poster', slot: 'posters', name: '예술제 포스터', where: '3층 송현 선배' },
    { id: 'schedule', slot: 'events', name: '행사 일정표', where: '2층 교무실 앞' },
    { id: 'career', slot: 'careers', name: '취업 현황표', where: '2층 취업지원부실 앞' }
  ];
  const clean = () => ({
    wardrobe: rules.emptyWardrobe(), equip: rules.loadEquip(null, rewards),
    started: false, ribbon: false, bread: false, poster: false, complete: false,
    board: { collected: [], pinned: [] }
  });
  // 첫 미션을 마친 저장본만 게시판 진행을 이어받습니다.
  function loadBoard(board) {
    const ids = sheets.map(sheet => sheet.id);
    const valid = list => ids.filter(id => Array.isArray(list) && list.includes(id));
    const collected = valid(board?.collected);
    return {
      collected: collected.includes('poster') ? collected : [],
      pinned: collected.length === sheets.length ? valid(board?.pinned) : []
    };
  }
  function loadState(){
    let s={};try{s=JSON.parse((window.TourStorage || localStorage).getItem(KEY))||{};}catch{}
    const next={...clean(),started:!!s.started,ribbon:!!s.ribbon,bread:!!s.bread,poster:!!s.poster,complete:!!s.complete,
      wardrobe:rules.wardrobe(s.wardrobe,score(),rewards),
      equip:rules.loadEquip(s.equip, rewards)};
    if(!(next.ribbon&&next.bread&&next.poster))next.complete=false;
    if (next.complete) next.board = loadBoard(s.board);
    return next;
  }
  let state=loadState();
  const has=r=>state.wardrobe.unlocked.includes(r.id);
  const host=window.tourAddonHost;
  const sprite=new Image();
  let spriteReady=false;
  function save(){try{(window.TourStorage || localStorage).setItem(KEY,JSON.stringify(state));return true;}catch{toast('이 브라우저에서는 추가 기능의 진행 기록을 저장할 수 없어요.');return false;}}
  let toastTimer;
  function toast(message){const el=$('#addon-toast');el.textContent=message;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,4200)}
  const colors={ink:'#233c50',pink:'#ed7988',darkpink:'#c2546b',cream:'#fff2c9',gold:'#f4ca63',green:'#70ac91',darkgreen:'#367966',blue:'#78b7cc'};
function rect(c,x,y,w,h,color){c.fillStyle=colors[color]||color;c.fillRect(x,y,w,h)}
function art(c,id){c.clearRect(0,0,32,32);const r=(...a)=>rect(c,...a);if(id==='ribbon'){r(4,9,9,13,'ink');r(19,9,9,13,'ink');r(6,11,7,9,'pink');r(19,11,7,9,'pink');r(12,13,8,7,'ink');r(14,14,4,5,'darkpink');r(7,11,3,3,'#ffb6bf');r(22,11,3,3,'#ffb6bf');r(9,22,5,4,'pink');r(18,22,5,4,'pink');}else if(id==='bread'){r(5,11,22,14,'ink');r(8,8,16,3,'ink');r(7,12,18,11,'#ce843e');r(9,10,14,10,'#edb866');r(11,12,3,3,'cream');r(18,12,3,3,'cream');r(7,24,18,3,'cream');}else if(id==='poster'){r(6,4,20,25,'ink');r(8,6,16,21,'cream');r(8,6,16,5,'pink');r(12,14,8,8,'gold');r(15,12,2,12,'gold');r(10,17,12,2,'gold');r(10,25,12,1,'green');}else if(id==='bag'){r(11,4,10,5,'ink');r(13,6,6,3,'cream');r(6,9,20,19,'ink');r(8,11,16,15,'green');r(10,18,12,7,'darkgreen');r(14,13,4,3,'cream');r(11,20,10,1,'cream');}else if(id==='beret'){r(8,7,18,11,'ink');r(4,11,24,9,'ink');r(6,12,20,6,'blue');r(10,9,14,5,'blue');r(19,8,3,9,'gold');r(16,11,9,3,'gold');r(7,20,19,3,'ink');}else if(id==='cape'){r(11,4,10,6,'gold');r(9,10,14,3,'ink');r(7,13,18,7,'ink');r(5,20,22,8,'ink');r(11,12,10,14,'pink');r(8,19,16,7,'pink');r(7,26,18,2,'gold');r(15,14,2,8,'cream');r(12,17,8,2,'cream');}else{r(9,3,14,3,'gold');r(5,6,22,5,'gold');r(3,11,26,11,'gold');r(5,22,22,4,'gold');r(9,26,14,3,'gold');r(14,8,4,15,'ink');r(9,13,14,4,'ink');r(11,19,10,2,'ink');}}
function drawAvatar(c,dir='down',frame=1,equip=state.equip,who='player',marks){
  const outfit={...equip};if(who==='yuna')outfit.head='ribbon';
  window.TourCostumes.draw(c,sprite,dir,frame,outfit,marks);
}

  // 플레이어와 같은 32×40 칸을 걸음 3열 × 방향 4행으로 배치합니다.
  const npcSheets={yuna:'img/npcs/sheets/yuna.png?v=20261214-areum5',songhyeon:'img/npcs/sheets/songhyeon.png?v=20261118'};
  const npcImages=Object.fromEntries(Object.entries(npcSheets).map(([id,src])=>{const im=new Image();im.onload=()=>paint();im.src=src;return [id,im];}));
  function drawNpc(c, id, row = 0, frame = 1) {
    const im = npcImages[id];
    if (im?.complete && im.naturalWidth) {
      // 지도 버튼의 표시 크기와 발 위치는 유지하고, 캔버스만 원화 해상도에 맞춥니다.
      const width = im.naturalWidth / 3, height = im.naturalHeight / 4;
      if (c.canvas.width !== width || c.canvas.height !== height) {
        c.canvas.width = width;
        c.canvas.height = height;
      }
      c.clearRect(0, 0, width, height);
      c.imageSmoothingEnabled = false;
      c.drawImage(im, frame * width, row * height, width, height, 0, 0, width, height);
    } else if (spriteReady) drawAvatar(c, 'down', 1, {}, id);
  }
  function paint(root=document){root.querySelectorAll('[data-addon-art]').forEach(c=>art(c.getContext('2d'),c.dataset.addonArt));root.querySelectorAll('[data-addon-npc]').forEach(c=>drawNpc(c.getContext('2d'),c.dataset.addonNpc));}
  const icon=id=>`<canvas width="32" height="32" data-addon-art="${id}" aria-hidden="true"></canvas>`;
  const portrait=id=>`<canvas width="32" height="40" data-addon-npc="${id}" aria-hidden="true"></canvas>`;
  const dialog=$('#festival-dialog'),body=$('#festival-body');
  let view='',opener=null,questTicket=0,previewEquip=null,previewDir='down',closetFilter='all',previewWalking=false,previewTick=0,previewTimer=null,renderCloset=null,lastPose=host.position();
  function stopPreview(){clearInterval(previewTimer);previewTimer=null;renderCloset=null;}
  function close(){stopPreview();dialog.close();view='';previewEquip=null;opener?.focus?.({preventScroll:true});}
  function show(type,title,html,eyebrow='탐험 미션'){stopPreview();host.stop();dialog.classList.toggle('is-wardrobe',type==='wardrobe');view=type;$('#festival-title').textContent=title;$('#festival-eyebrow').textContent=eyebrow;body.innerHTML=html;paint(body);if(!dialog.open){opener=document.activeElement;dialog.showModal();}$('#festival-close').focus({preventScroll:true});}
  $('#festival-close').onclick=close;
  dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
  dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()});
  const locations = {
    yuna: { floor: 'outdoor', p: [59, 51], approach: [56, 50], name: '아름 선배', npc: 'yuna' },
    ribbon: { floor: '1', p: [44.3, 22], name: '예술제 리본' },
    poster: { floor: '3', p: [54, 25], approach: [51, 25], name: '송현 선배', npc: 'songhyeon' },
    board: { floor: '2', p: [71.8, 32], approach: [70.6, 32], name: '게시판' },
    schedule: { floor: '2', p: [40.6, 19], name: '행사 일정표' },
    career: { floor: '2', p: [83.1, 19], name: '취업 현황표' }
  };
  const hasSheet = id => state.board.collected.includes(id);
  const boardReady = () => state.board.collected.length === sheets.length;
  const boardDone = () => state.board.pinned.length === sheets.length;
  const isPickup = id => id === 'schedule' || id === 'career';

  function mapFigure(id, place) {
    if (place.npc) return portrait(place.npc);
    if (id === 'board') {
      const name = boardDone() ? 'filled' : 'empty';
      return `<img src="img/board/${name}.png" width="36" height="27" alt="">`;
    }
    return sheetIcon(id);
  }

  function sheetIcon(id) {
    if (!isPickup(id)) return icon(id);
    return `<span class="board-sheet sheet-${id}" aria-hidden="true"></span>`;
  }
  async function visit(id){close();const p=locations[id];const ticket=++questTicket;const reached=await host.go(p.floor,p.approach||p.p,p.name);if(reached&&ticket===questTicket)talk(id);}
  // 이름표를 가리키면 아름 선배가 학생 쪽으로 돌아서서 두 걸음 마중 나옵니다.
  // 버튼의 실제 위치와 길찾기 기준점은 고정합니다.
  let greeting = null;
  function greet(canvas) {
    if (!canvas || reducedMotion.matches || !npcImages.yuna?.naturalWidth || greeting) return;
    const button = canvas.parentElement;
    const pose = host.position(), [x,y] = locations.yuna.p;
    const dx = pose.x - x, dy = (pose.y - y) / 2;
    const row = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 3 : 1) : (dy < 0 ? 2 : 0);
    const ctx = canvas.getContext('2d');
    const start = performance.now();
    const frames = [1,0,1,2,1,1,0,1,2,1];
    const step = time => {
      const n = Math.floor(Math.max(0, time - start) / 115);
      if (!canvas.isConnected || n >= frames.length || reducedMotion.matches) {
        button.style.removeProperty('--greeting-offset');
        drawNpc(ctx, 'yuna');
        greeting = null;
        return;
      }
      const offset = Math.min(n, 9 - n) * 1.6;
      const facing = n < 5 ? row : (row + 2) % 4;
      button.style.setProperty('--greeting-offset', [`0 ${offset}px`, `${offset}px 0`, `0 -${offset}px`, `-${offset}px 0`][row]);
      drawNpc(ctx, 'yuna', facing, frames[n]);
      greeting = requestAnimationFrame(step);
    };
    greeting = requestAnimationFrame(step);
  }
  function points() {
    const stage = $('#scene-stage');
    stage.querySelectorAll('.addon-point').forEach(n => n.remove());
    for (const [id, place] of Object.entries(locations)) {
      if (place.floor !== host.scene()) continue;
      if (id === 'ribbon' && (!state.started || state.ribbon)) continue;
      if (isPickup(id) && (!hasSheet('poster') || hasSheet(id))) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'addon-point' + (place.npc ? '' : ' is-item');
      button.classList.toggle('board-pickup', isPickup(id));
      button.classList.toggle('wall-board', id === 'board');
      button.style.left = place.p[0] + '%';
      button.style.top = place.p[1] + '%';
      button.dataset.addonPoint = id;
      const action = place.npc ? ' 만나러 가기' : ' 찾으러 가기';
      button.setAttribute('aria-label', id === 'board' ? '군산여상 게시판 열기' : place.name + action);
      const alert = id === 'poster'
        ? (state.started && !state.poster) || (state.complete && !hasSheet('poster'))
        : id === 'board' ? boardReady() && !boardDone() : !state.complete;
      const figure = mapFigure(id, place);
      button.innerHTML = figure + `<span class="addon-npc-name">${place.name}</span>` +
        (alert ? '<span class="addon-alert" aria-hidden="true">!</span>' : '');
      if (id === 'yuna') {
        const welcome = () => greet(button.querySelector('canvas'));
        button.addEventListener('pointerenter', welcome);
        button.addEventListener('focus', welcome);
      }
      button.onclick = () => visit(id);
      stage.append(button);
    }
    paint(stage);
  }
  const costume=document.createElement('canvas');costume.width=48;costume.height=52;costume.className='addon-outfit-layer';costume.setAttribute('aria-hidden','true');$('#scene-walker').append(costume);
  const footprintInterval = 150;
  const footprintLifetime = 1500;
  const maxFootprints = Math.ceil(footprintLifetime / footprintInterval);
  const footprints = new Set();
  let nextFootprint = 0, stride = 0;
  function clearFootprints() {
    for (const mark of footprints) mark.remove();
    footprints.clear();
    nextFootprint = 0;
  }
  function leaveFootprint(p) {
    const now = performance.now();
    if (now < nextFootprint) return;
    if (footprints.size >= maxFootprints) {
      const oldest = footprints.values().next().value;
      oldest.remove();
      footprints.delete(oldest);
    }
    nextFootprint = now + footprintInterval;
    const mark = document.createElement('canvas');
    mark.width = mark.height = 5;
    mark.className = 'addon-footprint';
    mark.setAttribute('aria-hidden', 'true');
    mark.style.setProperty('--footprint-life', footprintLifetime + 'ms');
    mark.style.left = p.x + '%';
    mark.style.top = p.y + '%';
    mark.style.setProperty('--step-x', stride++ % 2 ? '10%' : '-110%');
    window.TourCostumes.trailMark(mark.getContext('2d'), state.equip.trail, 0, 0);
    footprints.add(mark);
    mark.addEventListener('animationend', () => {
      mark.remove();
      footprints.delete(mark);
    }, { once:true });
    $('#scene-stage').append(mark);
  }
  function paintPlayer(p = lastPose, refresh = true) {
    const moved = p.moving && (p.x !== lastPose.x || p.y !== lastPose.y);
    const trail = state.equip.trail;
    if (trail && moved && !reducedMotion.matches) leaveFootprint(lastPose);
    const sameFrame = lastPose.frame === p.frame && lastPose.facing === p.facing;
    lastPose = p;
    if (!refresh && sameFrame) return;
    const wearing = slots.some(slot => state.equip[slot]);
    $('#scene-walker').classList.toggle('has-addon-outfit', wearing);
    costume.hidden = !wearing;
    if (wearing && spriteReady) {
      const marks = reducedMotion.matches ? fixedMark : [];
      drawAvatar(costume.getContext('2d'), p.facing, p.frame, state.equip, 'player', marks);
    }
  }
  reducedMotion.addEventListener('change', () => {
    clearFootprints();
    paintPlayer();
    renderCloset?.();
  });
  document.addEventListener('tour:scene', clearFootprints);
  document.addEventListener('tour:avatar', e => paintPlayer(e.detail, false));
  let atBoard = false;
  document.addEventListener('tour:avatar', ({ detail: pose }) => {
    const [x, y] = locations.board.approach;
    const near = host.scene() === '2' && Math.abs(pose.x - x) < 0.65 && Math.abs(pose.y - y) < 2;
    const arrived = near && !atBoard && pose.moving;
    atBoard = near;
    if (arrived && !document.querySelector('dialog[open]')) openBoard();
  });
  document.addEventListener('tour:scene',()=>points());
  function sync(notify=true){
    const previous=state.wardrobe;
    state.wardrobe=rules.wardrobe(previous,score(),rewards);
    const unlocked=notify?rewards.filter(r=>has(r)&&!previous.unlocked.includes(r.id)):[];
    const title=notify&&state.wardrobe.title&&!previous.title;
    let changed=JSON.stringify(previous)!==JSON.stringify(state.wardrobe);
    for(const r of rewards){if(!has(r)&&state.equip[r.slot]===r.id){state.equip[r.slot]=null;changed=true;}}
    if(state.started&&!state.bread&&window.tourGame.stamps().bakery){state.bread=true;changed=true;}
    if(changed)save();
    window.TourUI.label($('#wardrobe-open'), 'closet', '내 옷장');
    window.TourUI.label($('#festival-open'), 'mission', missionLabel());
    paintPlayer();
    points();
    return { items: unlocked, title };
  }
  function missionLabel() {
    if (boardDone()) return '미션 완료';
    if (state.complete) return `게시판 미션 ${state.board.collected.length}/3`;
    if (!state.started) return '탐험 미션';
    return `탐험 미션 ${supplies.filter(item => state[item.id]).length}/3`;
  }
  const supplies = [
    { id: 'ribbon', name: '예술제 리본', where: '1층 · 정보처리실 앞' },
    { id: 'bread', name: '갓 구운 빵', where: '1층 · 조리제빵실' },
    { id: 'poster', name: '초대 포스터', where: '3층 · 송현 선배' }
  ];
  // 아름 선배 말풍선: 한 줄씩 말하듯이
  const yunaSays = (lines, compact = false) => `
    <div class="senior-card is-talk${compact ? ' is-compact' : ''}"><div class="addon-portrait"><img class="songhyeon-portrait" src="img/npcs/portraits/yuna.png?v=20261214-areum5" width="104" height="104" alt=""></div>
      <div><strong>아름 선배 · 전교회장</strong>${lines.map(line => `<p>${line}</p>`).join('')}</div>
    </div>`;
  // 준비물 3칸 (찾을 곳 표시는 미션 시작 전 안내에서만)
  function inventory(showWhere = false) {
    return `<div class="addon-inventory">${supplies.map(item => `
      <div class="addon-supply ${state[item.id] ? 'is-got' : ''}">
        ${icon(item.id)}<span>${item.name}</span>
        ${showWhere && !state[item.id] ? `<small>${item.where}</small>` : ''}
        ${state[item.id] ? '<b class="addon-check" aria-label="수집 완료">✓</b>' : ''}
      </div>`).join('')}</div>`;
  }
  function quest() {
    sync(false);
    if (state.complete) { boardQuest(); return; }
    if (!state.started) {
      show('quest', '녹원예술제 준비 대작전', `
        ${yunaSays(['마침 잘 왔다! 예술제 준비 좀 도와줄래?', '잔디마당에서 기다릴게.'])}
        ${inventory(true)}
        <div class="addon-actions"><button class="btn btn-primary" id="addon-meet">아름 선배 만나기</button></div>`);
      $('#addon-meet').onclick = () => visit('yuna');
      return;
    }
    const ready = state.ribbon && state.bread && state.poster;
    show('quest', '녹원예술제 준비 대작전', `
      ${yunaSays([ready ? '다 모았네! 잔디마당으로 와 줘.'
        : `아직 ${supplies.filter(item => !state[item.id]).length}개 남았어. 천천히 와!`], true)}
      ${inventory()}
      <ul class="addon-tasks">${supplies.map(item => `
        <li class="${state[item.id] ? 'is-got' : ''}">
          <div class="addon-task-copy"><strong>${item.name}</strong>
            <small>${state[item.id] ? '✓ 준비 완료' : item.where}</small>
          </div>
          ${state[item.id] ? '' : `<button class="btn" data-addon-task="${item.id}">${item.id === 'bread' ? '빵 굽기' : '찾아가기'}</button>`}
        </li>`).join('')}</ul>
      <div class="addon-actions">
        <button class="btn" id="addon-quest-reset">미션 다시하기</button>
        ${state.poster ? pressAction : ''}
        ${ready ? '<button class="btn btn-primary" id="addon-deliver-go">선배에게 전달하기</button>' : ''}
      </div>`);
    $$('[data-addon-task]').forEach(button => button.onclick = () => {
      if (button.dataset.addonTask === 'bread') {
        close();
        host.room('조리제빵실', $('#festival-open'));
      } else visit(button.dataset.addonTask);
    });
    bindPress();
    $('#addon-quest-reset').onclick = resetQuest;
    if (ready) $('#addon-deliver-go').onclick = () => visit('yuna');
  }
  function talk(id) {
    if (id === 'board') { openBoard(); return; }
    if (isPickup(id)) { pickUpSheet(id); return; }
    if (id === 'poster') { talkSonghyeon(); return; }
    if (id === 'yuna') {
      if (state.complete) { completeView(); return; }
      if (!state.started) {
        show('talk', '우리 예술제, 같이 준비할래?', `
          ${yunaSays(['안녕? 나는 군산여상 전교회장 아름이라고 해.', '예술제 준비물 세 개만 같이 챙겨 줄래?',
            '리본은 1층 정보처리실 앞,', '빵은 조리제빵실 빵 굽기에서!',
            '포스터는 3층 드림스페이스의 송현이(부회장)한테 받아 와.'])}
          ${inventory(true)}
          <div class="addon-actions"><button class="btn btn-primary" id="addon-start">좋아, 같이 준비하자!</button></div>`, '전교회장 · 아름 선배');
        $('#addon-start').onclick = () => { state.started = true; save(); sync(false); quest(); };
        return;
      }
      if (state.ribbon && state.bread && state.poster) {
        show('talk', '준비물을 전부 챙겨 왔네!', `
          ${yunaSays(['와, 진짜 다 챙겨 왔네!', '포스터 예쁘다. 송현이 솜씨 좋지?', '덕분에 예술제 준비 끝!'])}
          ${inventory()}
          <div class="addon-actions"><button class="btn btn-primary" id="addon-finish">준비물 전달하기</button></div>`, '전교회장 · 아름 선배');
        $('#addon-finish').onclick = () => { state.complete = true; save(); sync(false); completeView(); };
        return;
      }
      quest();
      return;
    }
    if (!state.started) { quest(); return; }
    if (state[id]) { toast('이미 챙긴 준비물이에요.'); return; }
    if (id === 'ribbon') {
      show('collect', '예술제 리본을 찾았어요!', `
        ${inventory()}
        <div class="addon-actions"><button class="btn btn-primary" id="addon-collect">리본을 가방에 넣기</button></div>`);
      $('#addon-collect').onclick = () => collect('ribbon');
    }
  }
  const pressAction = '<button type="button" class="btn" id="addon-press">수빈 선배와 예술제 취재하기</button>';
  function bindPress() {
    const button = $('#addon-press');
    if (!button) return;
    button.onclick = () => {
      dialog.addEventListener('close', () => window.tourGame.practice('press', $('#festival-open')), {once: true});
      close();
    };
  }
  function talkSonghyeon() {
    if (state.complete) { boardQuest(true); return; }
    let title, line, action, next;
    if (!state.started) {
      title = '포스터 색을 고르는 중이야';
      line = '초대 포스터를 그리고 있어. 아름 선배와 같이 준비할래?';
      action = '잔디마당의 아름 선배 만나기';
      next = () => visit('yuna');
    } else if (!state.poster) {
      title = '아름 선배가 보냈구나!';
      line = '포스터 완성! 아름 선배에게 전해 줘.';
      action = '초대 포스터 받기';
      next = () => collect('poster');
    } else if (state.ribbon && state.bread) {
      title = '이제 아름 선배에게 가자!';
      line = '준비 완료! 잔디마당의 아름 선배에게 전해 줘.';
      action = '아름 선배에게 전달하러 가기';
      next = () => visit('yuna');
    } else {
      title = '초대 포스터는 네 가방에 있어';
      line = state.ribbon ? '리본도 찾았네. 1층 조리제빵실에서 예술제 빵을 구워 볼래?'
        : state.bread ? '빵 냄새가 좋다! 이제 1층 정보처리실 앞 리본을 찾으면 돼.'
        : '1층에서 리본과 빵을 챙겨 줘!';
      action = '준비물 확인하기';
      next = quest;
    }
    show('talk', title, `<div class="senior-card"><div class="addon-portrait"><img class="songhyeon-portrait" src="img/npcs/portraits/songhyeon.png" width="104" height="104" alt=""></div><div><strong>송현 선배 · 전교부회장</strong><p>${line}</p></div></div>
      <div class="addon-actions"><button class="btn btn-primary" id="addon-songhyeon-next">${action}</button>${state.poster ? pressAction : ''}</div>`, '전교부회장 · 송현 선배');
    $('#addon-songhyeon-next').onclick = next;
    bindPress();
  }
  function collect(id){state[id]=true;save();sync(false);quest();toast('가방에 챙겼어요! 남은 준비물도 찾아보세요.');}

  function songSays(lines) {
    return `<div class="senior-card is-talk"><div class="addon-portrait">
      <img class="songhyeon-portrait" src="img/npcs/portraits/songhyeon.png" alt="">
      </div><div><strong>송현 선배 · 전교부회장</strong>
      ${lines.map(line => `<p>${line}</p>`).join('')}</div></div>`;
  }

  function sheetInventory() {
    return `<div class="addon-inventory board-inventory">${sheets.map(sheet => `
      <div class="addon-supply ${hasSheet(sheet.id) ? 'is-got' : ''}">
        ${sheetIcon(sheet.id)}<strong>${sheet.name}</strong><small>${sheet.where}</small>
        ${hasSheet(sheet.id) ? '<b class="addon-check" aria-label="수집 완료">✓</b>' : ''}
      </div>`).join('')}</div>`;
  }

  function boardQuest(withSong = false) {
    const started = hasSheet('poster');
    const ready = boardReady();
    let lines = ['3층 드림스페이스로 와 줘.', '게시판에 붙일 게 있어.'];
    if (withSong) lines = ['예술제가 끝났으니 게시판을 정리하자.', '2층 직업교육부실 옆에 있어.',
      '행사 일정표랑 취업 현황표를 받아 와 줘.', '포스터는 내가 줄게.'];
    if (started) lines = [ready ? '다 모았네. 게시판에 붙이자.' : '2층에서 나머지 자료를 받아 와 줘.'];
    if (boardDone()) lines = ['이제 복도에서 학교 소식을 볼 수 있겠어.', '정리해 줘서 고마워.'];
    const action = !started && withSong ? '포스터 받고 시작하기' : !started ? '송현 선배 만나기' : '게시판으로 가기';
    show('board-quest', '게시판을 채워 줘!', `
      ${songSays(lines)}${boardDone() ? keeperTitle : ''}
      ${sheetInventory()}
      <div class="addon-actions">
        ${!started || ready ? `<button class="btn btn-primary" id="board-next">${action}</button>` : sheetTrips()}
        <button class="btn" id="addon-quest-reset">미션 다시하기</button>${pressAction}
      </div>`, '전교부회장 · 송현 선배');
    const button = $('#board-next');
    if (button) button.onclick = () => {
      if (started) return visit('board');
      if (!withSong) return visit('poster');
      takeSheet('poster');
    };
    $$('[data-board-trip]').forEach(b => b.onclick = () => visit(b.dataset.boardTrip));
    $('#addon-quest-reset').onclick = resetQuest;
    bindPress();
  }

  function sheetTrips() {
    return sheets.filter(s => !hasSheet(s.id)).map(s =>
      `<button class="btn" data-board-trip="${s.id}">${s.name} 찾으러 가기</button>`
    ).join('');
  }

  function takeSheet(id) {
    if (!state.complete || hasSheet(id) || (id !== 'poster' && !hasSheet('poster'))) return;
    state.board.collected.push(id);
    save();
    sync(false);
    boardQuest();
  }

  function pickUpSheet(id) {
    if (!hasSheet('poster') || hasSheet(id)) return;
    const sheet = sheets.find(item => item.id === id);
    show('board-pickup', sheet.name, `<p>${sheet.where}에 준비되어 있어요.</p>
      <div class="addon-actions"><button class="btn btn-primary" id="board-take">가방에 넣기</button></div>`);
    $('#board-take').onclick = () => takeSheet(id);
  }

  const keeperTitle = '<p class="board-title">칭호 · 게시판 지킴이</p>';
  const boardData = window.TourBoardData;
  const slotKeys = ['events', 'posters', 'careers', 'instagram', 'meals'];
  const koreanDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
  function escapeText(value) {
    return String(value).replace(/[&<>"']/g, c =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  }

  function boardLink(url, text) {
    return `<a class="btn" href="${escapeText(url)}">${text}</a>`;
  }

  function eventList(rows) {
    if (!rows.length) return '<p>등록된 행사가 없어요.</p>';
    return `<ul class="board-dates">${rows.map(([date, name]) =>
      `<li><b>${escapeText(date)}</b> ${escapeText(name)}</li>`).join('')}</ul>`;
  }

  // 같은 이름이 이어지는 날짜(예: 시험 4일)는 「23~26일」 한 줄로 묶기
  function mergeEventDays(events) {
    const merged = [];
    for (const event of events) {
      const day = Number(event.date.slice(-2)), last = merged[merged.length - 1];
      if (last && last.name === event.name && day - last.end <= 1) last.end = day;
      else merged.push({ name: event.name, start: day, end: day });
    }
    return merged.map(e => [e.start === e.end ? e.start + '일' : `${e.start}~${e.end}일`, e.name]);
  }

  function upcomingEvents(events, today) {
    // 토요휴업일처럼 게시판에 굳이 안 써도 되는 일정은 빼기 (board-data.js events.skip)
    const skip = boardData.events.skip || [];
    const sorted = events.filter(e => !skip.some(word => e.name.includes(word)))
      .sort((a, b) => a.date.localeCompare(b.date));
    const remaining = sorted.filter(event => event.date >= today);
    return eventList(mergeEventDays(remaining.length ? remaining : sorted).slice(0, 4));
  }

  function lunchMenu(months, today) {
    const available = Object.values(months).flatMap(month => Object.entries(month.meals))
      .filter(([date, meals]) => date >= today && meals.lunch?.length)
      .sort(([a], [b]) => a.localeCompare(b));
    if (!available.length) return '<p>예정된 중식이 없어요.</p>';
    const [date, { lunch }] = available[0];
    const [, month, day] = date.split('-').map(Number);
    const weekday = '일월화수목금토'[new Date(date + 'T00:00:00Z').getUTCDay()];
    return `<p><b>${date === today ? '오늘 중식' : '다음 급식'}: ${month}/${day}(${weekday})</b></p>
      <ul>${lunch.slice(0, 6).map(name => `<li>${escapeText(name)}</li>`).join('')}</ul>`;
  }

  async function readBoardFeed() {
    try {
      const response = await fetch('data/school-feed.json', { cache: 'no-cache' });
      if (!response.ok) return null;
      const feed = await response.json();
      const today = koreanDate.format(new Date());
      const current = feed.months[today.slice(0, 7)];
      return {
        events: upcomingEvents(current.events, today),
        meals: lunchMenu(feed.months, today)
      };
    } catch {
      return null;
    }
  }

  async function fillBoard(grid, request) {
    const feed = await request;
    if (!grid.isConnected) return;
    for (const slot of grid.querySelectorAll('[data-feed-slot]')) {
      const key = slot.dataset.feedSlot;
      slot.innerHTML = feed ? feed[key] : key === 'events'
        ? eventList(boardData.events.rows) : `<p>${escapeText(boardData.meals.fallback)}</p>`;
    }
  }

  function slotContent(key) {
    const data = boardData[key];
    if (key === 'events' || key === 'meals') return `<div data-feed-slot="${key}"><p>불러오는 중…</p></div>
      <a class="btn" href="${escapeText(data.url)}" target="_blank" rel="noopener">${escapeText(data.link)}</a>`;
    if (key === 'posters') return `<div class="board-posters">${data.images.map(image =>
      // full 이 있으면 누르면 큰 포스터를 새 창으로
      `<figure class="${image.photo ? 'is-photo' : ''}">${image.full
        ? `<a href="${escapeText(image.full)}" target="_blank" rel="noopener" aria-label="${escapeText(image.title)} 크게 보기"><img src="${escapeText(image.src)}" alt=""></a>`
        : `<img src="${escapeText(image.src)}" alt="">`}<figcaption>${escapeText(image.title)}</figcaption></figure>`
    ).join('')}</div>`;
    if (key === 'careers') return `<small>${escapeText(data.date)}</small>
      <ul>${data.rows.map(row => `<li>${escapeText(row)}</li>`).join('')}</ul>
      ${boardLink(data.url, '홈페이지에서 보기')}`;
    // 인스타 계정마다 새 창 버튼 (주소 없는 계정은 「곧 열려요」)
    const accounts = data.accounts || [{ name: data.name, url: data.url || '' }];
    return `<ul class="board-sns">${accounts.map(({ name, url = '' }) => `<li><span>${escapeText(name)}</span>${
      /^https?:\/\//i.test(url.trim())
        ? `<a class="btn" href="${escapeText(url.trim())}" target="_blank" rel="noopener">인스타 보기</a>`
        : '<small>곧 열려요</small>'}</li>`).join('')}</ul>`;
  }

  function boardSlot(key, pinning, fresh) {
    const sheet = sheets.find(s => s.slot === key);
    const pinned = state.board.pinned.includes(sheet?.id);
    const title = escapeText(boardData[key].title);
    const target = pinning && sheet && !pinned;
    return `<section class="board-slot ${pinned ? 'is-pinned' : ''} ${fresh === key ? 'just-pinned' : ''}">
      <h3>${title}</h3>${target
        ? `<button class="board-target" data-board-slot="${key}" aria-label="${title} 칸에 붙이기">여기에 붙이기</button>`
        : slotContent(key)}</section>`;
  }

  function openBoard(pinning = false, fresh = '', request = readBoardFeed()) {
    pinning = pinning && boardReady() && !boardDone();
    const remaining = sheets.filter(s => !state.board.pinned.includes(s.id));
    const finished = fresh && boardDone();
    show('school-board', boardData.title, `
      ${finished ? songSays(['세 장 다 제자리에 붙었네.', '이제 학교 소식을 한눈에 볼 수 있겠다. 고마워.']) : ''}
      ${boardDone() ? keeperTitle : ''}
      ${pinning ? sheetTray(remaining) : ''}
      <div class="board-grid">${slotKeys.map(key => boardSlot(key, pinning, fresh)).join('')}</div>
      ${!pinning && boardReady() && !boardDone() ? `<div class="addon-actions">
        <button class="btn btn-primary" id="board-pin">붙이기</button></div>` : ''}`, '2층 · 직업교육부실 옆');
    fillBoard($('.board-grid'), request);
    if (pinning) bindPins(remaining[0], request);
    if ($('#board-pin')) $('#board-pin').onclick = () => openBoard(true, '', request);
  }

  function sheetTray(remaining) {
    return `<p class="board-instruction" role="status" id="board-feedback">붙일 자료와 알맞은 칸을 눌러 주세요.</p>
      <div class="board-tray">${remaining.map((s, i) =>
        `<button class="btn" data-board-sheet="${s.id}" aria-pressed="${i === 0}">${s.name}</button>`
      ).join('')}</div>`;
  }

  function bindPins(selected, request) {
    const papers = $$('[data-board-sheet]');
    papers[0].focus({ preventScroll: true });
    papers.forEach(button => button.onclick = () => {
      selected = sheets.find(s => s.id === button.dataset.boardSheet);
      papers.forEach(b => b.setAttribute('aria-pressed', String(b === button)));
      $('#board-feedback').textContent = `${selected.name} · 붙일 칸을 눌러 주세요.`;
    });
    $$('[data-board-slot]').forEach(button => button.onclick = () => {
      const card = button.closest('.board-slot');
      if (button.dataset.boardSlot !== selected.slot) {
        card.classList.remove('wrong-slot');
        void card.offsetWidth;
        card.classList.add('wrong-slot');
        $('#board-feedback').textContent = selected.name + '에 맞는 칸을 다시 골라 주세요.';
        return;
      }
      if (!boardReady() || state.board.pinned.includes(selected.id)) return;
      state.board.pinned.push(selected.id);
      save();
      sync(false);
      openBoard(true, selected.slot, request);
    });
  }
  function completeView() {
    show('complete', '예술제 준비 완료!', `
      ${yunaSays(['도와줘서 고마워.', '예술제 날 꼭 놀러 와!'])}
      ${inventory()}
      <div class="addon-actions">
        <button class="btn" id="addon-quest-reset">미션 다시하기</button>${pressAction}
        <button class="btn btn-primary" id="addon-open-closet">내 옷장</button>
        <button class="btn" id="board-meet">송현 선배 만나기</button>
      </div>`);
    $('#board-meet').onclick = () => visit('poster');
    $('#addon-quest-reset').onclick = resetQuest;
    $('#addon-open-closet').onclick = () => wardrobe();
    bindPress();
  }
  function resetQuest() {
    show('reset', '두 탐험 미션을 다시 할까요?', `<p>두 미션의 준비물과 붙인 자료, 게시판 지킴이 칭호를 지워요.</p>
      <div class="addon-actions"><button class="btn btn-primary" id="addon-reset-no">이어서 하기</button>
      <button class="btn" id="addon-reset-yes">미션 다시 시작</button></div>`);
    $('#addon-reset-no').onclick = quest;
    $('#addon-reset-yes').onclick = () => {
      const { equip, wardrobe } = state;
      state = { ...clean(), equip, wardrobe };
      save();
      sync(false);
      quest();
    };
    $('#addon-reset-no').focus();
  }
  function requirement(item) {
    return item.dept ? item.theme + ' 미션 2개' : '★ ' + item.at;
  }
  function departmentSets(progress) {
    const played = id => progress.games.some(game => game.id === id && game.played);
    return departments.map(group => {
      const missing = group.requires.filter(id => !played(id));
      const ready = has(rewards.find(r => r.id === group.pieces[0]));
      const practice = !ready && missing.length ? `<button type="button" data-addon-practice="${missing[0]}">${window.TOUR_GAMES[missing[0]].title} 시작</button>` : '';
      return `<div class="addon-dept-set">
        <strong>${group.name} · ${ready ? '획득' : (2 - missing.length) + '/2'}</strong>
        <button type="button" data-addon-set="${group.dept}">세트 입어보기</button>${practice}
      </div>`;
    }).join('');
  }
  function outfitTile(item) {
    const unlocked = has(item), equipped = state.equip[item.slot] === item.id;
    return `<button type="button" class="addon-outfit ${unlocked ? 'is-unlocked' : ''} ${equipped ? 'is-equipped' : ''}"
      data-addon-card="${item.id}" data-addon-equip="${item.id}">
      <span class="addon-item-art">
        <canvas width="48" height="52" data-addon-costume="${item.id}" aria-hidden="true"></canvas>
        ${equipped ? '<span class="addon-item-chip">착용 중</span>' : unlocked ? '' :
          `<span class="addon-item-chip"><i class="addon-lock" aria-hidden="true"></i>${item.dept ? '학과 미션' : requirement(item)}</span>`}
      </span>
      <span class="addon-item-copy"><strong>${item.name}</strong></span>
    </button>`;
  }
  function previewMarks() {
    if (reducedMotion.matches) return fixedMark;
    if (!previewWalking) return [];
    const [dx, dy] = {down:[0,-1], up:[0,1], right:[-1,0], left:[1,0]}[previewDir];
    const marks = [];
    for (let age = 0; age < Math.min(5, previewTick + 1); age++) {
      const foot = (previewTick - age) % 2 ? 11 : 18;
      marks.push([foot + dx * age * 2, 31 + dy * age, 1 - age * 0.18]);
    }
    return marks;
  }
  function setList() {
    const rows = sets.map(set => {
      const names = set.pieces.map(id => rewards.find(item => item.id === id).name);
      return `<li><strong>${set.name} · ${set.title}</strong><br>${names.join(' + ')}</li>`;
    });
    return `<details class="addon-sets"><summary>세트 보기</summary><ul>${rows.join('')}</ul></details>`;
  }
  function wardrobe(keepPreview = false, preset = null) {
    sync(false);
    if (!keepPreview) { previewEquip = { ...state.equip, ...(preset || {}) }; previewWalking = false; }
    if (!previewEquip) previewEquip = { ...state.equip };
    const progress = score(), n = progress.stars, next = rewards.find(item => !has(item));
    const practice = progress.games.filter(game => game.stars < game.maxStars).sort((a, b) => a.stars - b.stars);
    const visible = rewards.filter(item => closetFilter === 'all' ||
      (closetFilter === 'new' ? collection.includes(item) : closetFilter === 'dept' ? item.dept : item.slot === closetFilter));
    show('wardrobe', '내 옷장', `
      <section class="addon-star-progress" aria-label="옷장 해금 진행">
        <div class="addon-star-total"><strong>★ ${n}/${progress.maxStars}</strong>
          <span>옷 ${state.wardrobe.unlocked.length}/${rewards.length}</span>
        </div>
        <progress value="${n}" max="${progress.maxStars || 78}" aria-label="모은 최고 별 ${n}개"></progress>
        <p class="addon-next-reward">${next?.dept ? '다음 보상 · ' + requirement(next) : next ? `다음 보상까지 <b>★ ${Math.max(0, next.at - n)}</b>` : '모든 옷을 열었어요!'}</p>
        ${window.TourStorage?.temporary ? `<p class="campus-notice">${window.TourStorage.notice}</p>` : ''}
        ${state.wardrobe.title ? `<p class="addon-star-title">칭호 · ${rules.TITLE}</p>` : ''}
      </section>
      ${setList()}
      ${practice.length ? `
        <details class="addon-practice">
          <summary>별 더 모으기 · ${practice.length}개 게임</summary>
          <ul>${practice.map(game => `
            <li><div><strong>${game.title}</strong><small>${game.floor} · ★ ${game.stars}/${game.maxStars}</small></div>
              <button class="btn" data-addon-practice="${game.id}" aria-label="${game.title} ${game.played ? '다시 도전' : '시작'}">${game.played ? '다시 도전' : '시작'}</button>
            </li>`).join('')}
          </ul>
        </details>` : ''}
      <div class="addon-closet">
        <div class="addon-avatar-preview">
          <div class="addon-fitting-stage">
            <canvas id="addon-avatar" width="48" height="52" aria-label="캐릭터 꾸미기 미리보기"></canvas>
            <span class="addon-fitting-floor"></span>
          </div>
          <div class="addon-preview-controls">
            <div class="addon-turns" aria-label="바라보는 방향">${[['down', '앞'], ['up', '뒤'], ['left', '왼쪽'], ['right', '오른쪽']].map(([direction, label]) => `
              <button type="button" data-addon-turn="${direction}" aria-pressed="${previewDir === direction}">${label}</button>`).join('')}
            </div>
            <button class="btn addon-walk-toggle" id="addon-preview-walk" aria-pressed="${previewWalking}">${previewWalking ? '멈춰 보기' : '걸어 보기'}</button>
            <p id="addon-preview-label" class="addon-preview-label" role="status"></p>
            <p class="addon-equipped-names" id="addon-equipped-names"></p>
            <p id="addon-set-title" class="addon-set-title" role="status"></p>
            <div class="addon-clear-slots">
              ${slots.map(slot => `<button type="button" data-addon-clear="${slot}">${slotNames[slot]} 비우기</button>`).join('')}
            </div>
            <button class="btn btn-primary" id="addon-apply-outfit" aria-describedby="addon-apply-help">이 코디로 입기</button>
            <p id="addon-apply-help" class="addon-apply-help"></p>
            <button class="btn" id="addon-show-equipped">현재 착용으로 되돌리기</button>
          </div>
        </div>
        <div class="addon-collection">
          <div class="addon-filters" aria-label="아이템 종류">${[['all', '전체'], ['new', '컬렉션'], ['dept', '학과별'], ...Object.entries(slotNames)].map(([value, label]) => `
            <button type="button" data-addon-filter="${value}" aria-pressed="${closetFilter === value}">${label}</button>`).join('')}
          </div>
          ${closetFilter === 'dept' ? departmentSets(progress) : ''}
          <div class="addon-closet-list">${visible.map(outfitTile).join('')}</div>
        </div>
      </div>
      <div class="addon-actions">
        <button class="btn" id="addon-games">도장판 열기</button>
        <button class="btn" id="addon-back-map">투어로 돌아가기</button>
      </div>`, '나만의 픽셀 코디');
    const outfit=()=>previewEquip||state.equip;
    const renderAvatar = () => {
      if (!spriteReady) return;
      const frame = previewWalking ? [0,1,2,1][previewTick % 4] : 1;
      drawAvatar($('#addon-avatar').getContext('2d'), previewDir, frame, outfit(), 'player', previewMarks());
    };
    const paintPreview=()=>{
      renderAvatar();const selected=outfit(),changed=slots.some(slot=>selected[slot]!==state.equip[slot]);
      const locked=rewards.filter(r=>Object.values(selected).includes(r.id)&&!has(r));
      $('#addon-preview-label').textContent = changed ? '미리보는 중' : '현재 착용';
      $('#addon-preview-label').classList.toggle('is-preview',changed);
      const names = rewards.filter(item => selected[item.slot] === item.id).map(item => item.name);
      $('#addon-equipped-names').textContent = names.join(' + ') || '기본 모습';
      const set = matchingSet(selected);
      $('#addon-set-title').textContent = set ? `세트 칭호 · ${set.title}` : '';
      $('#addon-apply-outfit').hidden = !changed || locked.length > 0;
      $('#addon-show-equipped').hidden = !changed;
      $('#addon-apply-help').textContent = locked.length ? '필요한 조건 · ' +
        [...new Set(locked.map(requirement))].join(', ') : '';
      $$('[data-addon-clear]').forEach(button => button.hidden = !selected[button.dataset.addonClear]);
      $$('[data-addon-card]').forEach(card=>card.classList.toggle('is-selected',Object.values(selected).includes(card.dataset.addonCard)));
      $$('[data-addon-equip]').forEach(button => {
        const item = rewards.find(item => item.id === button.dataset.addonEquip);
        const chosen = selected[item.slot] === item.id;
        const label = chosen ? '빼기' : '입어보기';
        const lockedLabel = has(item) ? '' : `, 잠김, 필요 조건 ${requirement(item)}`;
        button.setAttribute('aria-label', item.name + lockedLabel + ', ' + label);
        button.setAttribute('aria-pressed', String(chosen));
      });
    };
    const paintCards=()=>{if(spriteReady)$$('[data-addon-costume]').forEach(c=>{const r=rewards.find(r=>r.id===c.dataset.addonCostume);drawAvatar(c.getContext('2d'),r.slot==='back'?'up':'down',1,{[r.slot]:r.id});});};
    renderCloset=()=>{paintCards();paintPreview();};
    $$('[data-addon-turn]').forEach(b=>b.onclick=()=>{previewDir=b.dataset.addonTurn;$$('[data-addon-turn]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));paintPreview();});
    $$('[data-addon-filter]').forEach(b=>b.onclick=()=>{closetFilter=b.dataset.addonFilter;wardrobe(true);$(`[data-addon-filter="${closetFilter}"]`).focus({preventScroll:true});});
    $$('[data-addon-set]').forEach(button => button.onclick = () => {
      const dept = button.dataset.addonSet;
      const pieces = rewards.filter(item => item.dept === dept);
      previewEquip = { ...outfit(), ...Object.fromEntries(pieces.map(item => [item.slot,item.id])) };
      paintPreview();
      $('#addon-avatar').scrollIntoView({block:'nearest'});
    });
    $$('[data-addon-equip]').forEach(b=>b.onclick=()=>{const r=rewards.find(r=>r.id===b.dataset.addonEquip);previewEquip={...outfit(),[r.slot]:outfit()[r.slot]===r.id?null:r.id};paintPreview();});
    $$('[data-addon-clear]').forEach(b=>b.onclick=()=>{previewEquip={...outfit(),[b.dataset.addonClear]:null};paintPreview();});
    $('#addon-preview-walk').onclick=()=>{previewWalking=!previewWalking;$('#addon-preview-walk').setAttribute('aria-pressed',String(previewWalking));$('#addon-preview-walk').textContent=previewWalking?'■ 멈춰 보기':'▶ 걸어 보기';previewTick=0;paintPreview();};
    $('#addon-show-equipped').onclick=()=>{previewEquip={...state.equip};paintPreview();};
    $('#addon-apply-outfit').onclick=()=>{
      sync(false);const next={...outfit()};
      if(slots.some(slot=>next[slot]&&!rewards.some(r=>r.id===next[slot]&&r.slot===slot&&has(r)))){paintPreview();toast('아직 열리지 않은 아이템이 있어요.');return;}
      const before=state.equip;state.equip=next;
      if(!save()){state.equip=before;paintPreview();return;}
      clearFootprints();
      paintPlayer();
      close();
      const set = matchingSet(next);
      const message = slots.some(slot => next[slot]) ? '새 코디를 입었어요!' : '기본 모습으로 돌아왔어요.';
      toast(set ? `세트 칭호 · ${set.title}` : message);
    };
    $$('[data-addon-practice]').forEach(b=>b.onclick=()=>{const id=b.dataset.addonPractice;dialog.addEventListener('close',()=>window.tourGame.practice(id,$('#wardrobe-open')),{once:true});close();});
    $('#addon-back-map').onclick=close;
    $('#addon-games').onclick=()=>{dialog.addEventListener('close',()=>window.tourGame.openBoard(),{once:true});close();};
    renderCloset();previewTimer=setInterval(()=>{if(view==='wardrobe'&&dialog.open&&previewWalking){previewTick++;renderAvatar();}},170);
  }
  function showNewRewards({ items: unlocked, title }) {
    const game = $('#game');
    if ((!unlocked.length && !title) || game.querySelector('.addon-unlock-result')) return;
    const panel = document.createElement('section');
    panel.className = 'addon-unlock-result';
    const special = unlocked.find(item => item.dept);
    const featured = special ? unlocked.filter(item => item.dept) : unlocked;
    panel.setAttribute('aria-label', '새 꾸미기 보상');
    panel.innerHTML = `
      <div class="addon-reward-copy">
        ${special ? `<strong>${special.theme} 전용 코디 획득!</strong>` : unlocked.length ? `<strong>새 옷 ${unlocked.length}개 열림</strong>` : ''}
        ${title ? `<span title="${rules.TITLE}">칭호 · ${rules.TITLE}</span>` : ''}
      </div>
      <div class="addon-reward-thumbs" aria-hidden="true">${featured.slice(0, 3).map(item => `
        <canvas width="48" height="52" data-addon-reward="${item.id}"></canvas>`).join('')}
        ${unlocked.length > 3 ? `<span>+${unlocked.length - 3}</span>` : ''}
      </div>
      <button class="btn" id="addon-reward-try">입어보기</button>`;
    const actions = game.querySelector('.game-result-actions');
    if (actions) actions.after(panel);
    else $('#game-body').append(panel);
    if (spriteReady) panel.querySelectorAll('[data-addon-reward]').forEach(canvas => {
      const item = rewards.find(item => item.id === canvas.dataset.addonReward);
      drawAvatar(canvas.getContext('2d'), item.slot === 'back' ? 'up' : 'down', 1, { [item.slot]: item.id });
    });
    panel.querySelector('#addon-reward-try').onclick = () => {
      const preset = { ...state.equip };
      for (const item of featured) preset[item.slot] = item.id;
      game.addEventListener('close', () => {
        closetFilter = special ? 'dept' : 'all';
        wardrobe(false, preset);
        opener = $('#wardrobe-open');
      }, { once: true });
      game.close();
    };
  }
  $('#festival-open').onclick=quest;$('#wardrobe-open').onclick=()=>wardrobe();
  document.addEventListener('tour:game-result',()=>{const game=$('#game');const unlocked=sync();showNewRewards(unlocked);if(state.started&&$('#game-title').textContent===window.TOUR_GAMES.bakery.title&&!game.querySelector('.addon-game-note')){const note=document.createElement('p');note.className='addon-game-note';window.TourUI.label(note,'mission','탐험 미션: 갓 구운 빵을 가방에 챙겼어요.');$('#game-body').append(note);}});
  $('#game').addEventListener('close',()=>sync());
  function resetWardrobe() {
    clearFootprints();
    state.wardrobe = rules.emptyWardrobe();
    state.equip = rules.loadEquip(null, rewards);
    previewEquip = { ...state.equip };
    save();
    sync(false);
    if (view === 'wardrobe') wardrobe();
  }
  document.addEventListener('tour:stamps-reset',resetWardrobe);
  window.addEventListener('storage',e=>{
    if(e.key==='gch-tour-stamps'&&e.newValue===null){resetWardrobe();return;}
    if(e.key===KEY){
      clearFootprints();
      state=loadState();
      if (view === 'school-board') openBoard();
      if (view === 'board-quest' || view === 'board-pickup') quest();
    }
    if(e.key===KEY||e.key==='gch-tour-stamps'){sync(false);if(view==='wardrobe')wardrobe(true);}
  });
  // Persist the migration even if the player never opens the wardrobe.
  save();
  sprite.onload=()=>{spriteReady=true;sync(false);paint();renderCloset?.();};sprite.src='img/walker.png';
})();
