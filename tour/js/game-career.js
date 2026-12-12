/* 픽셀 학교 투어 — 4층 커리어존 「내 취향 찾기」
 * 학과별 활동 중 하나씩 골라 3문항 또는 5문항을 채점합니다.
 * 자세히 보기의 6·7번은 안내용입니다. 동점이면 학생이 첫 부스를 직접 고릅니다.
 */
(() => {
  const DEPT_NAMES = { erp: 'ERP비즈니스과', marketing: 'AI마케팅과', fintech: 'AI핀테크과', cafe: '카페비즈과' };
  const DEPT_ACTIVITY = {
    erp: '가상 회사의 매출과 재고를 정리하고 ERP와 엑셀로 보고서를 만들어요.',
    marketing: '군산의 상품을 소개하는 카드뉴스와 짧은 영상을 만들고 홍보 효과를 살펴봐요.',
    fintech: 'AI가 쓴 금융·회계 보고서 초안을 원자료와 대조해 틀린 수치를 고쳐요.',
    cafe: '음료와 디저트를 개발하고 원가표를 만들어 모의 매장을 운영해요.'
  };
  const BOOTH_TASK = { erp: '매점 계산하기', marketing: '광고 문구 고르기', fintech: '수상한 문자 찾기', cafe: '주문 음료 만들기' };
  const DEPT_EMOJI = { erp: '📊', marketing: '📣', fintech: '📈', cafe: '☕' };

  // 채점 문항에는 학과별 보기 1개씩. 뒤의 guide는 학과 소개 링크에만 사용합니다.
  const QUESTIONS = [
    { id: 'q1', text: '축제를 준비한다면 어떤 일을 맡을래요?', choices: [
      { id: 'stock', emoji: '📦', text: '물품 수량 정리하기', dept: 'erp', reply: 'ERP비즈니스과에서는 부스별 준비물과 남은 수량을 재고표에 정리해요.' },
      { id: 'poster', emoji: '🎨', text: '홍보 포스터 만들기', dept: 'marketing', reply: 'AI마케팅과에서는 어떤 그림과 문구가 사람들의 눈길을 끌지 고민해요.' },
      { id: 'payment', emoji: '🧾', text: '결제 오류 점검하기', dept: 'fintech', reply: 'AI핀테크과에서는 영수증과 결제 내역을 맞춰 빠진 금액을 찾아요.' },
      { id: 'tasting', emoji: '🥤', text: '시음 메뉴 개발하기', dept: 'cafe', reply: '카페비즈과에서는 재료의 비율을 바꿔 가며 새로운 음료를 만들어요.' }
    ] },
    { id: 'q2', text: '친구의 부탁 중 가장 반가운 건?', choices: [
      { id: 'video', emoji: '🎬', text: '짧은 영상 편집해 주기', dept: 'marketing', reply: 'AI마케팅과에서는 짧은 영상에 상품의 매력을 담는 방법을 배워요.' },
      { id: 'snack', emoji: '🍪', text: '간식 만들기', dept: 'cafe', reply: '카페비즈과에서는 반죽부터 굽기까지 디저트를 직접 만들어요.' },
      { id: 'budget', emoji: '🗒️', text: '모임 예산 짜기', dept: 'erp', reply: 'ERP비즈니스과에서는 예산과 실제로 쓴 돈을 비교해 정리해요.' },
      { id: 'transfer', emoji: '💸', text: '송금 내역 대조하기', dept: 'fintech', reply: 'AI핀테크과에서는 거래 기록을 비교해 돈이 제대로 오갔는지 확인해요.' }
    ] },
    { id: 'q3', text: '하루 동안 해 보고 싶은 일은?', choices: [
      { id: 'bank', emoji: '🏦', text: '은행에서 금융 상품 설명하기', dept: 'fintech', reply: 'AI핀테크과에서는 예금과 적금의 차이 등 금융의 기본을 배워요.' },
      { id: 'office', emoji: '🏢', text: '회사에서 경영 자료 정리하기', dept: 'erp', reply: 'ERP비즈니스과에서는 인사·총무·회계 업무를 배워요.' },
      { id: 'cafe_owner', emoji: '☕', text: '카페에서 주문 음료 만들기', dept: 'cafe', reply: '카페비즈과에서는 주문에 맞춰 음료를 만들고 손님을 응대해요.' },
      { id: 'creator', emoji: '📱', text: 'SNS에서 새 상품 소개하기', dept: 'marketing', reply: 'AI마케팅과에서는 상품을 알릴 콘텐츠를 기획하고 제작해요.' }
    ] },
    { id: 'q4', text: '어떤 분야의 자격증에 도전해 볼래요?', choices: [
      { id: 'barista', emoji: '🥐', text: '바리스타·제과제빵', dept: 'cafe', reply: '카페비즈과에서는 커피를 추출하고 빵을 굽는 실습을 해요.' },
      { id: 'finance_cert', emoji: '📈', text: '금융·투자', dept: 'fintech', reply: 'AI핀테크과에서는 금융 상품의 수익과 위험을 비교해요.' },
      { id: 'gtq', emoji: '🖌️', text: '그래픽 디자인·영상 편집', dept: 'marketing', reply: 'AI마케팅과에서는 사진을 편집하고 홍보 이미지를 만들어요.' },
      { id: 'erp_cert', emoji: '📊', text: '전산회계·ERP', dept: 'erp', reply: 'ERP비즈니스과에서는 회계 프로그램으로 거래를 기록해요.' }
    ] },
    { id: 'q5', text: '수업에서 가장 해 보고 싶은 체험은?', choices: [
      { id: 'company', emoji: '🏭', text: '가상 회사 운영하기', dept: 'erp', reply: 'ERP비즈니스과에서는 물건을 사고판 뒤 장부와 재고가 어떻게 바뀌는지 확인해요.' },
      { id: 'ai_report', emoji: '🤖', text: 'AI 보고서 검토하기', dept: 'fintech', reply: 'AI핀테크과에서는 AI가 쓴 보고서의 숫자와 설명이 맞는지 검토해요.' },
      { id: 'ad_response', emoji: '📣', text: '광고 반응 비교하기', dept: 'marketing', reply: 'AI마케팅과에서는 두 광고를 본 사람들의 반응을 비교해요.' },
      { id: 'store', emoji: '🧋', text: '카페 매장 운영하기', dept: 'cafe', reply: '카페비즈과에서는 메뉴 가격을 정하고 모의 매장을 운영해요.' }
    ] },
    { id: 'q6', text: '통학할 때 무엇이 가장 궁금해요?', kind: 'commute', choices: [
      { id: 'time', emoji: '🕘', text: '학교까지 걸리는 시간', reply: '집에서 학교까지 걸리는 시간과 교통편을 함께 확인해 보세요.' },
      { id: 'bus', emoji: '🚌', text: '버스 노선과 배차 간격', reply: '평일 아침 버스 시간과 정류장에서 학교까지 걷는 시간을 함께 확인해 보세요.' },
      { id: 'unsure', emoji: '🤔', text: '아직 모르겠어요', reply: '등교 시간에 맞춰 집에서 학교까지 오는 길을 미리 살펴보세요.' }
    ] },
    { id: 'q7', text: '그 밖에 관심 있는 분야가 있나요?', kind: 'elsewhere', choices: [
      { id: 'beauty', emoji: '💄', text: '뷰티·메이크업', guide: 'marketing', reply: '뷰티 제품을 소개하는 영상을 만들어 볼까요? AI마케팅과의 콘텐츠 제작과 연결돼요.' },
      { id: 'cooking', emoji: '🍜', text: '조리·음식', guide: 'cafe', reply: '재료와 조리법에 관심이 많다면 카페비즈과의 제과제빵과 음료 실습을 살펴보세요.' },
      { id: 'nursing', emoji: '🏥', text: '간호·보건', guide: 'erp', reply: '병원에서 일하는 여러 직업 중 행정 업무는 ERP비즈니스과의 문서·회계 실습과 연결돼요.' },
      { id: 'game_it', emoji: '🎮', text: '게임·IT 개발', guide: 'fintech', reply: '데이터를 다루는 일에도 관심이 있다면 AI핀테크과의 금융 데이터 활용 수업을 살펴보세요.' },
      { id: 'none', emoji: '👍', text: '지금 고른 활동만 볼래요', reply: '앞의 다섯 활동 중에서 어떤 학과와 접점이 많았는지 확인해 봐요.' }
    ] }
  ];
  const QUICK = ['q1', 'q2', 'q5'];
  const DONE_KEY = 'gch-tour-career-done';
  const PICK_KEY = 'gch-tour-story-pick';
  const DEFAULT_CTA = { href: '../index.html#departments', label: '4개 학과 알아보기 →' };

  function score(answers) {
    const counts = Object.fromEntries(Object.keys(DEPT_NAMES).map(id => [id, 0]));
    let total = 0;
    for (const { question, choice } of answers) {
      if (question.kind || !choice.dept) continue;
      counts[choice.dept]++;
      total++;
    }
    const highest = Math.max(...Object.values(counts));
    const leaders = Object.keys(counts).filter(dept => counts[dept] === highest);
    return { counts, total, highest, leaders };
  }

  /* ---------- 도우미 ---------- */
  const el = (tag, className, text = '') => {
    const node = document.createElement(tag);
    node.className = tag === 'button' ? 'btn ' + className : className;
    node.textContent = text;
    return node;
  };

  function readRepeat() {
    try { return localStorage.getItem(DONE_KEY) === '1' ? 'yes' : 'no'; }
    catch (e) { return 'no'; }
  }

  function picture(dept) {
    const img = el('img', 'career-picture');
    img.alt = '';
    img.width = 96;
    img.height = 96;
    img.addEventListener('error', () => {
      const fallback = el('span', 'career-picture career-emoji', DEPT_EMOJI[dept]);
      fallback.setAttribute('aria-hidden', 'true');
      img.replaceWith(fallback);
    }, { once: true });
    img.src = 'img/games/departments/' + dept + '.png';
    return img;
  }

  function deptLink(dept) {
    const link = el('a', 'career-link', DEPT_NAMES[dept] + ' 알아보기 ↗');
    link.href = '../index.html#' + dept;
    link.target = '_blank';
    link.rel = 'noopener';
    const track = e => {
      if (e.type === 'auxclick' && e.button !== 1) return;
      tourTrack('tour_game_cta', { game_id: 'career', cta: 'dept_' + dept, stage: 'answer', dept }, ['TourGame', 'CareerDept']);
    };
    link.addEventListener('click', track);
    link.addEventListener('auxclick', track);
    return link;
  }

  function summary(dept, { counts, total, leaders }, api) {
    const box = el('section', 'career-summary');
    const heading = el('div', 'career-match');
    const description = el('div', 'career-description');
    description.append(el('p', 'career-progress', leaders.length > 1 ? '동점 학과 중 내가 고른 첫 부스' : '내가 고른 활동과 가장 가까운 학과'),
      el('h3', 'career-title', DEPT_NAMES[dept]));
    heading.append(picture(dept), description);
    box.append(heading, el('p', 'career-activity', DEPT_ACTIVITY[dept]));
    if (api.playDept) {
      const play = el('button', 'btn-primary career-play', BOOTH_TASK[dept] + ' →');
      play.type = 'button';
      play.addEventListener('click', () => api.playDept(dept));
      box.append(play);
    }
    box.append(el('p', 'career-count-help', '활동 ' + total + '개 중 각 학과와 연결된 선택 수'));
    const bars = el('div', 'career-bars');
    Object.keys(DEPT_NAMES).forEach(id => {
      const row = el('div', 'career-bar-row' + (leaders.includes(id) ? ' is-leading' : ''));
      row.setAttribute('role', 'img');
      row.setAttribute('aria-label', DEPT_NAMES[id] + ' 연결 문항 ' + counts[id] + '개');
      const track = el('div', 'career-bar-track');
      const fill = el('div', 'career-bar-fill');
      fill.style.width = (counts[id] / Math.max(1, total) * 100) + '%';
      track.append(fill);
      row.append(el('span', 'career-bar-label', DEPT_NAMES[id]), track, el('span', 'career-count', counts[id] + '개'));
      bars.append(row);
    });
    box.append(bars);
    return box;
  }

  /* ---------- 게임 ---------- */
  function start(container, api) {
    const repeat = readRepeat();   // 재플레이도 모두 집계하며, 이번 플레이 동안 같은 표시를 씁니다.
    const answers = [];
    let round = 0;
    let locked = false;
    let finished = false;
    let asked = QUESTIONS;
    let mode = 'full';
    window.TOUR_GAMES.career.cta = { ...DEFAULT_CTA };
    container.innerHTML = `
      <div class="career-game">
        <section class="career-intro">
          <h3 class="career-title">내 취향 찾기</h3>
          <p>축제에서 가장 먼저 도울 부스를 찾아봐요.<br>어떤 활동이 끌리는지 골라 주세요.</p>
          <button type="button" class="btn btn-primary career-start" data-mode="quick">빠르게 3문항 · 부스 고르기</button>
          <button type="button" class="btn career-start" data-mode="full">자세히 7문항 · 활동 5개와 추가 안내</button>
        </section>
        <section class="career-question" aria-live="polite" aria-atomic="true"></section>
        <div class="career-choices" role="group" aria-labelledby="career-question-title" hidden></div>
        <section class="career-reply" role="status" aria-live="polite" aria-atomic="true" hidden></section>
        <button type="button" class="btn btn-primary career-next" hidden>다음 →</button>
      </div>`;
    const $ = selector => container.querySelector(selector);
    const choices = $('.career-choices');
    const reply = $('.career-reply');
    const next = $('.career-next');

    function showQuestion() {
      locked = false;
      const question = asked[round];
      const title = el('h3', 'career-title', question.text);
      title.id = 'career-question-title';
      const label = question.kind ? '안내용 · 추천 점수에 포함되지 않아요' : '활동 고르기';
      $('.career-question').replaceChildren(el('p', 'career-progress', `${round + 1} / ${asked.length} · ${label}`), title);
      choices.hidden = false;
      choices.replaceChildren();
      question.choices.forEach(choice => {
        const button = el('button', 'career-choice');
        button.type = 'button';
        button.setAttribute('aria-pressed', 'false');
        const emoji = el('span', 'career-choice-emoji', choice.emoji);
        emoji.setAttribute('aria-hidden', 'true');
        button.append(emoji, el('span', 'career-choice-text', choice.text));
        button.addEventListener('click', () => pick(question, choice, button));
        choices.append(button);
      });
      reply.hidden = true;
      reply.replaceChildren();
      next.hidden = true;
      container.scrollTop = 0;
      choices.firstElementChild.focus({ preventScroll: true });
    }

    function pick(question, choice, button) {
      if (locked || finished || question !== asked[round]) return;
      locked = true;
      tourTrack('tour_career_pick', {
        question_id: question.id, choice_id: choice.id, dept: choice.dept || 'none', repeat, mode, quiz_version: 'v2'
      }, ['TourCareer', question.id + '_' + choice.id]);
      answers.push({ question, choice });
      for (const item of choices.children) item.disabled = true;
      button.setAttribute('aria-pressed', 'true');
      const lead = choice.dept || choice.guide;   // 답 카드에서 안내할 학과
      reply.classList.toggle('career-reply-other', !lead && question.kind !== 'commute' && choice.id !== 'none');
      reply.classList.toggle('career-reply-animate', !api.reducedMotion);
      reply.append(el('p', 'career-reply-text', choice.emoji + ' ' + choice.reply));
      if (lead) reply.append(deptLink(lead));
      reply.hidden = false;
      next.textContent = round + 1 === asked.length ? '결과 보기 →' : '다음 →';
      next.hidden = false;
      next.focus();
    }

    function complete(result, dept) {
      if (finished || !result.leaders.includes(dept)) return;
      finished = true;
      const selected = kind => answers.find(answer => answer.question.kind === kind)?.choice.id || 'none';
      window.TOUR_GAMES.career.cta = { href: '../index.html#' + dept, label: DEPT_NAMES[dept] + ' 알아보기 →' };
      tourTrack('tour_career_result', {
        dept, commute: selected('commute'), elsewhere: selected('elsewhere'), repeat, mode,
        quiz_version: 'v2', leader_count: result.leaders.length
      }, ['TourCareer', 'Result_' + dept]);
      try {
        localStorage.setItem(DONE_KEY, '1');
        localStorage.setItem(PICK_KEY, dept);
      } catch (e) { /* 기기에 저장할 수 없어도 추천과 부스 체험을 이어갑니다. */ }
      api.done({ stars: 3, hints: 0, extra: summary(dept, result, api) });
      container.scrollTop = 0;
    }

    function showResult() {
      const result = score(answers);
      if (result.leaders.length === 1) return complete(result, result.leaders[0]);

      // 동점에서는 순서로 결정하지 않습니다. 고른 뒤에만 저장하고 도장을 줍니다.
      const title = el('h3', 'career-title', '어느 부스부터 도울래요?');
      title.id = 'career-question-title';
      title.tabIndex = -1;
      $('.career-question').replaceChildren(
        el('p', 'career-progress', `${result.leaders.length}개 학과가 공동 1위예요 · 활동 ${result.highest}개씩`), title);
      reply.hidden = next.hidden = true;
      choices.replaceChildren();
      choices.classList.add('career-tie');
      result.leaders.forEach(dept => {
        const button = el('button', 'career-choice career-booth');
        button.type = 'button';
        const label = el('span', 'career-choice-text');
        label.append(el('strong', '', DEPT_NAMES[dept]), el('small', '', BOOTH_TASK[dept]));
        button.append(picture(dept), label);
        button.addEventListener('click', () => complete(result, dept));
        choices.append(button);
      });
      container.scrollTop = 0;
      title.focus({ preventScroll: true });
    }

    function begin(selectedMode) {
      mode = selectedMode;
      asked = mode === 'quick' ? QUESTIONS.filter(q => QUICK.includes(q.id)) : QUESTIONS;
      $('.career-intro').remove();
      showQuestion();
    }

    next.addEventListener('click', () => {
      if (!locked || finished || round >= asked.length) return;
      if (++round < asked.length) showQuestion();
      else showResult();
    });
    if (api.source === 'invite_quick') {
      begin('quick');
    } else {
      container.querySelectorAll('.career-start').forEach(button => {
        button.addEventListener('click', () => begin(button.dataset.mode), { once: true });
      });
      $('.career-start').focus({ preventScroll: true });
    }
    return () => { finished = true; };
  }

  window.TOUR_GAMES = window.TOUR_GAMES || {};
  window.TOUR_GAMES.career = {
    title: '내 취향 찾기', button: '🧭 내 취향 찾기', room: '커리어존', naver: 'Career', maxStars: 3,
    stamp: '커리어존 도장 획득!',
    message: '집에서 학교까지 걸리는 시간과 교통편을 함께 확인해 보세요.',
    cta: { ...DEFAULT_CTA },
    start
  };
})();
