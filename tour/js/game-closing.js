/* 축제 마감반 · 한 판의 세 장이 같은 가상 매출 자료를 공유합니다.
   기기 안에서 만든 예제이며 실제 장부나 외부 AI 서비스를 사용하지 않습니다. */
(() => {
  'use strict';
  const pick = choices => choices[Math.floor(Math.random() * choices.length)];
  const money = amount => amount + '만 원';
  const show = (value, field) => field.percent ? value + '%' : money(value);
  let lastMorning;

  function makeReport() {
    const am = pick([10, 20, 30, 40].filter(n => n !== lastMorning));
    lastMorning = am;
    // 조작 단위(1만 원, 5%p)로 항상 정확하게 고칠 수 있는 금액만 사용합니다.
    const rate = pick([10, 20, 25, 30, 40, 50].filter(n => am * n % 100 === 0));
    const increase = am * rate / 100;
    const pm = am + increase;
    const gross = am + pm;
    const refund = pick([2, 3, 4, 5, 6, 7]);
    const net = gross - refund;
    const sales = [['오전', am], ['오후', pm]];
    const pages = [
      {
        title: '오전과 오후의 결제액은?', source: '시간대별 결제 기록', bars: sales,
        fields: [{ name: '오전 결제', value: am }, { name: '오후 결제', value: pm }],
        error: pick([0, 1]), hint: '막대 끝에 적힌 금액과 초안의 숫자를 비교해 봐요.',
        explain: '오전 ' + money(am) + '과 오후 ' + money(pm) + '을 합치면 총 ' + money(gross) + '이에요.'
      },
      {
        title: '오후에 얼마나 늘었을까?', source: '시간대별 결제 기록', bars: sales,
        fields: [{ name: '증가액', value: increase }, { name: '증가율', value: rate, percent: true }],
        error: pick([0, 1]), hint: '오후 금액에서 오전 금액을 빼요. 증가율은 그 차이를 오전 금액으로 나누고 100을 곱해요.',
        explain: '오후에 ' + money(increase) + ' 늘었어요. 오전이 기준이니 증가율은 ' + increase + ' ÷ ' + am + ' × 100 = ' + rate + '%예요.'
      },
      {
        title: '환불을 빼면 얼마일까?', source: '카페 부스 마감 내역', bars: [['총결제', gross], ['환불', refund]],
        fields: [{ name: '총결제액', value: gross }, { name: '환불액', value: refund }, { name: '순매출', value: net }],
        error: 2, hint: '총결제액에서 손님에게 돌려준 금액을 빼면 순매출이에요.',
        explain: money(gross) + '에서 환불액 ' + money(refund) + '을 빼면 순매출은 ' + money(net) + '이에요.'
      }
    ];
    return { am, pm, increase, rate, gross, refund, net, pages };
  }

  function element(tag, name, text) {
    const node = document.createElement(tag);
    node.className = 'closing-' + name;
    if (text !== undefined) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  }
  function picture(file) {
    const img = element('img', 'art');
    img.src = 'img/games/' + file + '.png';
    img.alt = '';
    return img;
  }
  function receipt({ am, pm, increase, rate, gross, refund, net }) {
    const sheet = element('section', 'receipt');
    const heading = element('h3', 'caption', '축제 카페 마감 보고서');
    heading.append(picture('stamps/closing'));
    const list = element('dl', 'totals');
    const rows = [
      ['오전 결제', money(am)], ['오후 결제', money(pm)],
      ['오전 대비 증가', money(increase) + ' (' + rate + '%)'],
      ['총결제액', money(gross)], ['환불액', '−' + money(refund)], ['순매출', money(net)]
    ];
    for (const [label, value] of rows) {
      const row = element('div', 'row');
      row.append(element('dt', 'label', label), element('dd', 'amount', value));
      list.append(row);
    }
    sheet.append(heading, list, element('p', 'foot', '가상 매출 자료 · 오류 3건 정정 완료'));
    return sheet;
  }

  function start(container, api) {
    const report = makeReport();
    let index = 0, stars = 0, closed = false;

    function paint() {
      const current = index;
      const page = report.pages[current];
      const target = page.fields[page.error];
      const step = target.percent ? 5 : 1;
      const delta = pick([-3, -2, -1, 1, 2, 3].filter(n => target.value + n * step > 0));
      // 마지막 장은 환불을 빼지 않은 초안입니다.
      let value = current === 2 ? report.gross : target.value + delta * step;
      let mode = 'find', clean = true, retries = 0;
      const active = phase => !closed && current === index && mode === phase;
      const root = element('section', 'desk');
      const head = element('header', 'head');
      const title = element('h3', 'title', page.title);
      title.tabIndex = -1;
      const badge = element('span', 'stars');
      badge.setAttribute('role', 'img');
      function updateStars() {
        badge.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
        badge.setAttribute('aria-label', '모은 별 ' + stars + '개');
      }
      updateStars();
      head.append(element('span', 'step', (index + 1) + ' / 3'), title, badge);

      const sheets = element('div', 'sheets');
      const source = element('section', 'source');
      const caption = element('h4', 'caption', page.source);
      caption.append(element('small', 'tag', '가상 자료'));
      source.append(caption);
      const max = Math.max(...page.bars.map(row => row[1]));
      for (const [label, amount] of page.bars) {
        const bar = element('div', 'bar'), track = element('div', 'track'), fill = element('i', 'fill');
        track.setAttribute('aria-hidden', 'true');
        fill.style.width = (amount / max * 100) + '%';
        track.append(fill);
        bar.append(element('span', 'period', label), track, element('strong', 'amount', money(amount)));
        source.append(bar);
      }
      const draft = element('section', 'draft');
      const heading = element('h4', 'caption');
      const status = element('small', 'status', '오류 1건');
      heading.append(picture('ai/ai-bot'), element('span', 'name', 'AI 보고서 초안'), status);
      const fields = element('div', 'fields');
      draft.append(heading, fields);
      sheets.append(source, draft);

      const note = element('p', 'note', '한 번에 찾아 고치면 별 1개와 300점! 다시 시도해도 150점을 받아요.');
      note.setAttribute('role', 'status');
      note.setAttribute('aria-atomic', 'true');
      const say = (message, tone) => {
        note.className = 'closing-note' + (tone ? ' is-' + tone : '');
        note.textContent = message;
      };
      const controls = element('div', 'controls');
      controls.hidden = true;
      const minus = element('button', 'minus', '−'), plus = element('button', 'plus', '＋');
      const unit = target.percent ? '5퍼센트포인트' : '1만 원';
      minus.setAttribute('aria-label', unit + ' 줄이기');
      plus.setAttribute('aria-label', unit + ' 늘리기');
      const output = element('output', 'value');
      output.setAttribute('aria-label', target.name + ' 정정값');
      const confirm = element('button', 'confirm', '정정 도장');
      controls.append(minus, output, plus, confirm);
      const next = element('button', 'next', current === 2 ? '마감 보고서 제출하기' : '다음 장 검토하기 →');
      next.hidden = true;
      function adjust(by) {
        if (!active('edit')) return;
        value = Math.max(0, Math.min(100, value + by));
        output.textContent = show(value, target);
        minus.disabled = value === 0;
        plus.disabled = value === 100;
      }
      minus.onclick = () => adjust(-step);
      plus.onclick = () => adjust(step);

      const choices = page.fields.map((field, i) => {
        const button = element('button', 'field');
        const amount = element('strong', 'number', show(i === page.error ? value : field.value, field));
        button.append(element('span', 'label', field.name), amount);
        fields.append(button);
        button.onclick = () => {
          if (!active('find') || button.disabled) return;
          if (i !== page.error) {
            clean = false;
            button.disabled = true;
            button.className += ' is-correct';
            say(field.name + ' 값은 맞아요. ' + page.hint, 'retry');
            choices.find(choice => !choice.button.disabled).button.focus({ preventScroll: true });
            return;
          }
          mode = 'edit';
          button.className += ' is-selected';
          choices.forEach(choice => { choice.button.disabled = true; });
          controls.hidden = false;
          adjust(0);
          say(field.name + ' 고치기 · ' + page.hint);
          minus.focus({ preventScroll: true });
          controls.scrollIntoView({ block: 'nearest' });
        };
        return { button, amount };
      });

      confirm.onclick = () => {
        if (!active('edit')) return;
        if (value !== target.value) {
          clean = false;
          retries++;
          const help = retries >= 2 ? '정답은 ' + show(target.value, target) + '이에요.' : page.hint;
          say((value < target.value ? '조금 더 올려 봐요. ' : '조금 더 내려 봐요. ') + help, 'retry');
          (value < target.value ? plus : minus).focus({ preventScroll: true });
          return;
        }
        mode = 'checked';
        if (clean) stars++;
        updateStars();
        const corrected = choices[page.error];
        corrected.amount.textContent = show(value, target);
        corrected.button.className = 'closing-field is-fixed';
        status.textContent = '검토 완료';
        status.className += ' is-done';
        controls.hidden = true;
        say((clean ? '★ 별 1개 · 300점! ' : '정정 성공 · 150점! ') + page.explain, 'done');
        next.hidden = false;
        next.focus({ preventScroll: true });
        next.scrollIntoView({ block: 'nearest' });
      };
      next.onclick = () => {
        if (!active('checked')) return;
        if (++index < report.pages.length) return paint();
        closed = true;
        window.TourFestivalDisplay?.keep('closing', report.net);
        api.done({ stars, points: 150 * (3 + stars), extra: receipt(report) });
      };
      root.append(head, element('p', 'guide', '카페 부스 기록을 보고 AI 초안에서 틀린 숫자를 눌러요.'), sheets, note, controls, next);
      container.replaceChildren(root);
      container.scrollTop = 0;
      title.focus({ preventScroll: true });
    }
    paint();
    return () => { closed = true; };
  }
  window.TOUR_GAMES.closing = {
    title: '축제 마감반', button: '축제 마감반', icon: 'receipt',
    room: '전산회계3실', naver: 'Closing', maxStars: 3, maxPoints: 900,
    stamp: '축제 마감반 도장 획득!',
    message: 'AI핀테크과에서는 금융·회계 자료로 AI 보고서 초안을 만들고, 숫자와 설명이 맞는지 직접 확인해요.',
    cta: { href: '../index.html#fintech', label: 'AI핀테크과 알아보기 →' },
    start
  };
})();
