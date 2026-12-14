/* 로컬 HTTP 서버와 Playwright로 입학 화면 → 오락실 → 체험 → 학과까지 확인합니다.
 * TOUR_URL=http://localhost:8080/tour/ node tour/tools/check_arcade.cjs
 */
const assert = require('node:assert/strict');
const engine = process.env.TOUR_BROWSER || 'chromium';
const browserType = require('playwright')[engine];
const base = new URL(process.env.TOUR_URL || 'http://localhost:8080/tour/');
const errors = [];
const widths = [[320,568], [390,844], [740,360], [1280,800]];

async function pageFor(browser, width, height) {
  const p = await browser.newPage({
    viewport: { width, height }, hasTouch: true, reducedMotion: 'reduce', locale: 'ko-KR'
  });
  p.setDefaultTimeout(6000);
  p.on('pageerror', e => errors.push(e.message));
  p.on('response', r => {
    const u = new URL(r.url());
    if (u.origin === base.origin && r.status() >= 400) errors.push(r.status() + ' ' + u.pathname);
  });
  await p.route('**/*', r => {
    const u = new URL(r.request().url());
    return u.origin === base.origin || ['data:', 'blob:'].includes(u.protocol) ? r.continue() : r.abort();
  });
  return p;
}
async function only(p, selector) {
  await p.locator(selector).waitFor();
  assert.equal(await p.locator('dialog[open]').count(), 1, selector);
}
async function shelf(browser, width, height) {
  const p = await pageFor(browser, width, height);
  try {
    await p.goto(new URL('?arcade=1',base).href);
    await only(p, '#arcade[open]');
    for (const [tab, size] of [['quick',6],['dept',15],['all',26]]) {
      await p.locator('[data-shelf="'+tab+'"]').tap();
      const list = await p.locator('#arcade').evaluate(el => ({
        ids: [...el.querySelectorAll('[data-play]')].map(c => c.dataset.play),
        overflow: [...el.querySelectorAll('.arc-list,.arc-card,.arc-nav,.arc-head,.arc-foot')].some(c => c.scrollWidth > c.clientWidth+1),
        small: [...el.querySelectorAll('button')].filter(b => Math.min(b.offsetWidth, b.offsetHeight) < 44).map(b => b.className),
        schools: [...el.querySelectorAll('.arc-group')].map(h => h.textContent)
      }));
      assert.equal(new Set(list.ids).size, size);
      assert.equal(list.ids.length, size);
      assert.equal(list.overflow, false, 'width '+width+' '+tab);
      assert.deepEqual(list.small, [], 'touch targets '+width);
      if (tab === 'dept') assert.deepEqual(list.schools.sort(), ['카페비즈과','AI마케팅과','ERP비즈니스과','AI핀테크과'].sort());
      if (tab === 'all') assert.deepEqual(list.ids.sort(), await p.evaluate(() => tourGame.progress().games.map(g => g.id).sort()));
    }
    await p.locator('[data-play=cafe]').tap();
    await only(p, '.cafe-ing.is-next');
    await p.keyboard.press('Escape');
    await only(p, '#arcade[open]');
    assert.equal(await p.evaluate(()=>document.activeElement?.dataset.play), 'cafe');
    await p.locator('.arc-pick').tap();
    await only(p, '#game[open]');
    assert.notEqual(await p.locator('#game-title').innerText(), '음료 만들기 체험');
    await p.locator('#game-close').tap();
    await only(p, '#arcade[open]');
    await p.locator('.arc-map').tap();
    await p.locator('#arcade').waitFor({ state: 'hidden' });
    await p.locator('#arcade-open').tap();
    await only(p, '#arcade[open]');
    assert.deepEqual(await p.evaluate(() => tourGame.stamps()), {});
  } finally { await p.close(); }
}

async function flows(browser) {
  const p = await pageFor(browser, 360,740);
  const visit = query => p.goto(new URL(query,base).href);
  try {
    await visit('?view=2d');
    await p.locator('#cover-play').tap();
    await only(p, '#arcade[open]');
    await p.locator('[data-play=rush]').tap();
    await only(p, '.rush-jump');
    await p.locator('#game-close').tap();
    await only(p, '#arcade[open]');
    await visit('?invite=1');
    await p.locator('#invite-play').tap();
    await only(p, '#arcade[open]');
    for (const [room, id, control] of [['잔디마당','rush','.rush-jump'],['조리제빵실','stack','.stack-drop']]) {
      await visit('?room='+encodeURIComponent(room));
      await p.locator('#detail-bonus[data-game="'+id+'"]').tap();
      await only(p, control);
    }
    for (const [q, good] of [['rush&beat=480&course=1', true],['rush&beat=1261&course=0',false],
      ['rush&beat=110&course=99',false],['rush&beat=300',false],['stack&beat=0',false],
      ['stack&beat=100ab',false],['stack&beat=3780',true],
      ['phishing&beat=44000&buddy=kkamang',true],['ai&beat=3000&buddy=hodu',false],
      ['art&beat=3000',true],['cafe&beat=1250&buddy=nabi',true]]) {
      await visit('?game='+q);
      await only(p,'#game[open]');
      assert.equal((await p.locator('#game-room').textContent()).includes('친구 기록'), good,q);
      assert.deepEqual(await p.evaluate(() => tourGame.stamps()), {});
    }
    await visit('?game=career&mode=quick');
    for (let i=1;i<=3;i++) {
      await p.locator('.career-question .career-progress').filter({hasText:i+' / 3'}).waitFor();
      await p.locator('.career-choice').first().tap();
      await p.locator('.career-next').tap();
    }
    if (await p.locator('.career-booth').count()) await p.locator('.career-booth').first().tap();
    await only(p,'.career-summary');
    await p.locator('.career-play').first().tap();
    await p.locator('.career-summary').waitFor({state:'detached'});
    await only(p,'#game[open]');
    await visit('?game=cafe');
    for(let i=0;i<3;i++) {
      const hint = p.locator('.cafe-hint-button');
      if (!i) assert.equal(await hint.isVisible(),false);
      else { await hint.tap(); await hint.tap(); }
      for (let j=0;j<6 && await p.locator('.cafe-ing.is-next').count();j++) await p.locator('.cafe-ing.is-next').tap();
      await p.locator('.cafe-serve.is-next').tap();
      await p.locator('.cafe-serve').tap();
    }
    await only(p,'#game.is-result');
    assert.equal(await p.evaluate(()=>tourGame.stamps().cafe.stars),2);
    assert.equal(await p.locator('.game-result a[href$="#cafe"]').count(),1);
    assert.equal(await p.locator('.game-result .festival-display').count(),1);
  } finally { await p.close(); }
}

async function rematch(browser) {
  const p = await pageFor(browser,320,568);
  try {
    await p.addInitScript(() => {
      // 일부 학교·인앱 브라우저는 클립보드와 저장소를 막습니다.
      Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('no clipboard')}}});
      Object.defineProperty(window,'localStorage',{get(){throw new DOMException('blocked','SecurityError')}});
      window.finished = [];
      document.addEventListener('tour:game-result',e=>finished.push(e.detail));
    });
    await p.clock.install({time:new Date('2027-01-01T06:00:00Z')});
    await p.goto(new URL('?game=stack&beat=2000&unrelated=discard',base).href);
    await only(p,'.stack-drop');
    await p.clock.pauseAt(new Date('2027-01-01T06:01:00Z'));
    for (let i=0;i<12;i++) {
      await p.clock.runFor(870);
      await p.keyboard.press('Space');
    }
    await p.clock.runFor(1300);
    assert.equal(await p.locator('#game.is-result').count(),1);
    // 게임 막판 연타가 보이지 않는 재시작으로 연결되면 안 됩니다.
    await p.keyboard.press('Space');
    await p.clock.runFor(200);
    assert.equal(await p.locator('#game.is-result').count(),1);
    const results = await p.evaluate(()=>finished);
    assert.equal(results.length,1);
    assert(results[0].points>0);
    assert.equal(await p.locator('.arc-compare').count(),1);
    await p.clock.resume();
    await p.locator('.arc-copy').tap();
    const url = new URL(await p.locator('.arc-url').inputValue());
    assert.deepEqual([...url.searchParams.keys()], ['game','beat']);
    assert.equal(url.searchParams.get('game'),'stack');
    assert.equal(Number(url.searchParams.get('beat')),results[0].points);
    await p.locator('.game-result-actions button').first().click();
    await only(p,'.stack-drop');
    assert.match(await p.locator('#game-room').textContent(),/친구 기록 2,000점/);
    await p.locator('#game-close').tap();
    await p.locator('#arcade-open').tap();
    await p.locator('[data-play=stack]').tap();
    await only(p,'.stack-drop');
    assert.doesNotMatch(await p.locator('#game-room').textContent(), /친구 기록/);
  } finally { await p.close(); }
}

(async()=>{
  const browser = await browserType.launch({ executablePath: process.env.TOUR_EXECUTABLE || (engine === 'chromium' ? process.env.CHROMIUM_PATH : undefined) });
  try {
    for (const [width,height] of widths) await shelf(browser,width,height);
    await flows(browser);
    await rematch(browser);
    assert.deepEqual(errors,[]);
    console.log('PASS: arcade shelves at 4 sizes, return focus, cover, invite, room bonuses, challenge bounds, 3-question handoff, guided café, blocked storage & clipboard, replay keys.');
  } finally { await browser.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
