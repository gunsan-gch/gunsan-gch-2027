/* 다듬기 시안 (frontend-design 기준, 기존 틀 유지) — main.js 뒤에 읽음. 기존 화면은 그대로 두고 덧붙이기만 함 */
(function () {
  var D = window.SITE_DATA || {};
  function $(id) { return document.getElementById(id); }
  function now() {
    try { var p = new URLSearchParams(location.search).get("now"); if (p && !isNaN(new Date(p))) return new Date(p); } catch (e) {}
    return new Date();
  }
  var stamps = {};
  try { stamps = JSON.parse(localStorage.getItem("gch-tour-stamps") || "{}") || {}; } catch (e) {}
  var tourHref = (D.tourUrl || "tour/index.html").replace(/[?#].*$/, "");

  /* 1. 원서 접수가 모두 끝났으면 첫 화면·입학 안내에 알림 */
  var list = D.admissionSchedule || [], last = list[list.length - 1];
  var m = last && /~\s*(\d+)\.\s*(\d+)\.\([^)]*\)\s*(\d+):(\d+)/.exec(last.value || "");
  if (m) {
    var y = (D.admissionYear || 2027) - 1;
    var end = new Date(y + "-" + ("0" + m[1]).slice(-2) + "-" + ("0" + m[2]).slice(-2) + "T" + ("0" + m[3]).slice(-2) + ":" + m[4] + ":00+09:00");
    if (now() >= end) {
      var eb = document.querySelector(".hero-eyebrow");
      if (eb) eb.innerHTML = (D.admissionYear || 2027) + "학년도 원서 접수 마감";
      var box = document.querySelector("#admissions .container");
      var head = box && box.querySelector(".section-head, .section-title");
      if (head) {
        var note = document.createElement("p");
        note.className = "closed-note";
        note.innerHTML = "원서 접수가 모두 끝났어요. 이후 안내는 <a href=\"" + (D.admissionsNoticeUrl || "#") + "\" target=\"_blank\" rel=\"noopener\">입학 공지사항</a>에서 확인하세요.";
        (head.closest(".section-head") || head).insertAdjacentElement("afterend", note);
      }
    }
  }

  /* 2. 투어 도장이 있으면 '이어서 하기' */
  var n = Object.keys(stamps).length, tour = document.querySelector(".hero-tour");
  if (tour && n > 0) {
    var t = tour.querySelector(".hero-tour-text");
    if (t) t.insertAdjacentHTML("beforeend", '<span class="hero-tour-save">모은 도장 <b>' + n + '개</b>, 이어서 해요</span>');
    var cta = tour.querySelector(".hero-tour-cta");
    if (cta && cta.firstChild && cta.firstChild.nodeType === 3) cta.firstChild.nodeValue = "이어서";
  }

  /* 3. 학과 카드마다 해 보는 게임 두 개 (예술제 학과 부스 미션과 같은 짝) */
  var GAMES = {
    erp: [["cashier", "계산대 연습"], ["logistics", "물품 배달"]],
    marketing: [["ai", "홍보 문구"], ["art", "포스터 색"]],
    fintech: [["phishing", "가짜 문자 막기"], ["reconcile", "매출 맞추기"]],
    cafe: [["cafe", "음료 만들기"], ["bakery", "빵 굽기"]]
  };
  Array.prototype.forEach.call(document.querySelectorAll(".dept-card"), function (card) {
    var g = GAMES[card.getAttribute("data-dept")], body = card.querySelector(".dept-card-body");
    if (!g || !body) return;
    var html = g.map(function (x) {
      var s = stamps[x[0]], star = s && s.stars ? ' <span class="star">★' + s.stars + '</span>' : "";
      return '<a href="' + tourHref + '?game=' + x[0] + '" data-tour-link><img src="tour/img/games/covers/' + x[0] + '.webp" alt="" loading="lazy" width="26" height="26">' + x[1] + star + '</a>';
    }).join("");
    var more = body.querySelector(".dept-card-more");
    var wrap = document.createElement("div");
    wrap.className = "dept-card-play"; wrap.setAttribute("aria-label", "게임으로 해 보기");
    wrap.innerHTML = html;
    body.insertBefore(wrap, more || null);
  });

  /* 4. 긴 목록 접기 */
  function fold(items, keep, label, after) {
    items = Array.prototype.slice.call(items);
    if (items.length - keep < 3) return;
    var hidden = items.slice(keep);
    hidden.forEach(function (el) { el.classList.add("is-folded"); });
    var b = document.createElement("button");
    b.type = "button"; b.className = "fold-btn";
    b.textContent = label + " (" + hidden.length + "개 더)";
    b.addEventListener("click", function () {
      hidden.forEach(function (el) { el.classList.remove("is-folded"); });
      b.remove();
    });
    after.insertAdjacentElement("afterend", b);
  }
  Array.prototype.forEach.call(document.querySelectorAll(".emp-cat"), function (cat) {
    var grid = cat.querySelector(".emp-grid");
    if (grid) fold(grid.children, 6, "더 보기", grid);
  });
  var schools = document.querySelector(".college-schools");
  if (schools) fold(schools.children, 8, "대학 더 보기", schools);

  var faq = $("faq-list");
  if (faq) {
    var kids = Array.prototype.slice.call(faq.children), shown = 0, rest = [];
    kids.forEach(function (el) {
      if (el.classList.contains("faq-item")) { if (shown < 5) shown++; else rest.push(el); }
      else if (shown >= 5) rest.push(el);
    });
    if (rest.length) {
      var cnt = rest.filter(function (el) { return el.classList.contains("faq-item"); }).length;
      rest.forEach(function (el) { el.classList.add("is-folded"); });
      var b = document.createElement("button");
      b.type = "button"; b.className = "fold-btn"; b.textContent = "질문 더 보기 (" + cnt + "개)";
      b.addEventListener("click", function () { rest.forEach(function (el) { el.classList.remove("is-folded"); }); b.remove(); });
      faq.insertAdjacentElement("afterend", b);
    }
  }
  /* 5. 로드맵: 위 3칸 요약이 있으니 학년별 상세는 눌러서 펼치기 */
  var rmTitle = $("rm-detail-title"), rmTabs = $("rm-tabs"), rmPanels = $("rm-panels");
  if (rmTitle && rmTabs && rmPanels) {
    var rmParts = [rmTitle, rmTabs, rmPanels];
    rmParts.forEach(function (el) { el.classList.add("is-folded"); });
    var rb = document.createElement("button");
    rb.type = "button"; rb.className = "fold-btn"; rb.textContent = "학년별 프로그램 자세히 보기";
    var openRm = function () { rmParts.forEach(function (el) { el.classList.remove("is-folded"); }); if (rb.parentNode) rb.remove(); };
    rb.addEventListener("click", openRm);
    rmTitle.insertAdjacentElement("beforebegin", rb);
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#grade-"]');
      if (a) openRm();
    }, true);
    if (/^#grade-/.test(location.hash)) openRm();
  }
})();
