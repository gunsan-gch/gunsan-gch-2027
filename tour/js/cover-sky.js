/* 첫 화면 3D의 하늘: 군산 시각(아침·낮·노을·밤)과 실제 날씨(맑음·흐림·비·눈)를 3D 모형에 입힙니다 (js/ai-cover.js에서 씀).
   - 시간대: 군산(북위 35.97°, 동경 126.71°)의 오늘 해 뜨는·지는 시각을 계산해서 고름. 인터넷이 없어도 됨.
   - 날씨: Open-Meteo(키 없는 무료 날씨, https://open-meteo.com, CC BY 4.0)에서 군산 현재 날씨 한 번만 받음.
     3초 안에 안 오거나 실패하면 날씨 없이 시간대만. 받은 날씨는 이 탭에서 20분 동안 다시 씀(sessionStorage, 개인정보 없음).
   - 모형 재질은 빛을 받지 않는(unlit) 구운 그림이라, 재질 색에 시간대·날씨 색을 곱해서 물들입니다. 하늘은 3D 뒤 배경, 비·눈은 3D 위 얇은 캔버스.
   - 미리보기: ?sky=morning|day|dusk|night  &weather=clear|cloudy|rain|snow (검토용, 둘 다 생략 가능)
   - 움직임 줄이기 설정이면 비·눈 애니메이션은 끄고 색만 바꿈. */
(() => {
  'use strict';
  const LAT = 35.97, LON = 126.71;
  const API = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}&current=weather_code&timezone=Asia%2FSeoul`;
  const CACHE = 'gch-tour-cover-weather';
  const SKIES = ['morning', 'day', 'dusk', 'night'];
  const WEATHERS = ['clear', 'cloudy', 'rain', 'snow'];
  // 재질 색에 곱할 값 [R, G, B]. 시간대 × 날씨
  const TINT = { morning: [1, .93, .86], day: [1, 1, 1], dusk: [1, .7, .52], night: [.2, .25, .45] };
  const WEATHER_TINT = { clear: [1, 1, 1], cloudy: [.84, .86, .9], rain: [.74, .78, .86], snow: [.9, .93, 1] };
  const EXPOSURE = { morning: 1.05, day: 1.05, dusk: 1, night: .95 };
  const LABEL = { morning: '아침', day: '낮', dusk: '노을', night: '밤', clear: '맑음', cloudy: '흐림', rain: '비', snow: '눈' };

  /** 군산의 오늘 해 뜨는·지는 시각 (한국 시각 기준 하루 중 분). NOAA 간이식, 오차 몇 분 */
  function sunTimes(date) {
    const start = Date.UTC(date.getUTCFullYear(), 0, 0);
    const day = Math.floor((date - start) / 864e5);
    const g = 2 * Math.PI / 365 * (day - 1);
    const eqTime = 229.18 * (.000075 + .001868 * Math.cos(g) - .032077 * Math.sin(g) - .014615 * Math.cos(2 * g) - .040849 * Math.sin(2 * g));
    const decl = .006918 - .399912 * Math.cos(g) + .070257 * Math.sin(g) - .006758 * Math.cos(2 * g) + .000907 * Math.sin(2 * g) - .002697 * Math.cos(3 * g) + .00148 * Math.sin(3 * g);
    const lat = LAT * Math.PI / 180;
    const ha = Math.acos(Math.cos(90.833 * Math.PI / 180) / (Math.cos(lat) * Math.cos(decl)) - Math.tan(lat) * Math.tan(decl)) * 180 / Math.PI;
    const noon = 720 - 4 * LON - eqTime + 540;   // 한국 시각(UTC+9) 분
    return { rise: noon - 4 * ha, set: noon + 4 * ha };
  }
  /** 지금 군산 시각의 시간대 */
  function skyNow(now = new Date()) {
    const kst = new Date(now.getTime() + 9 * 3600e3);
    const minute = kst.getUTCHours() * 60 + kst.getUTCMinutes();
    const { rise, set } = sunTimes(kst);
    if (minute < rise - 30 || minute >= set + 30) return 'night';
    if (minute < rise + 90) return 'morning';
    if (minute >= set - 60) return 'dusk';
    return 'day';
  }
  /** Open-Meteo 날씨 코드(WMO) → 맑음·흐림·비·눈 */
  function weatherOf(code) {
    if (code == null) return null;
    if ([71, 73, 75, 77, 85, 86].includes(code)) return 'snow';
    if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95) return 'rain';
    if (code === 3 || code === 45 || code === 48) return 'cloudy';
    return 'clear';
  }
  function fetchWeather() {
    try {
      const hit = JSON.parse(sessionStorage.getItem(CACHE) || 'null');
      if (hit && Date.now() - hit.t < 20 * 60e3 && WEATHERS.includes(hit.w)) return Promise.resolve(hit.w);
    } catch (e) { /* 저장 막힘 */ }
    if (typeof fetch !== 'function') return Promise.resolve(null);
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = setTimeout(() => ctrl?.abort(), 3000);
    return fetch(API, { signal: ctrl?.signal, credentials: 'omit', referrerPolicy: 'no-referrer' })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        const w = weatherOf(data?.current?.weather_code);
        if (w) try { sessionStorage.setItem(CACHE, JSON.stringify({ t: Date.now(), w })); } catch (e) { /* 저장 막힘 */ }
        return w;
      })
      .catch(() => null)
      .finally(() => clearTimeout(timer));
  }

  /** 비·눈: 3D 위 얇은 캔버스. 휴대폰은 알갱이 수를 줄이고, 탭이 숨으면 멈춤 */
  function precipitation(stage, kind) {
    const canvas = document.createElement('canvas');
    canvas.className = 'cover-precip'; canvas.setAttribute('aria-hidden', 'true');
    stage.append(canvas);
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, raf = 0, last = 0, drops = [];
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      w = stage.clientWidth; h = stage.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(w * h / (kind === 'rain' ? 5200 : 7000), kind === 'rain' ? 110 : 80));
      drops = Array.from({ length: count }, () => spawn(true));
    };
    const spawn = anywhere => kind === 'rain'
      ? { x: Math.random() * (w + 60) - 30, y: anywhere ? Math.random() * h : -20, v: 520 + Math.random() * 260, len: 10 + Math.random() * 8 }
      : { x: Math.random() * w, y: anywhere ? Math.random() * h : -6, v: 28 + Math.random() * 30, r: 1.2 + Math.random() * 1.8, sway: Math.random() * 6.28 };
    const frame = t => {
      const dt = Math.min((t - (last || t)) / 1000, .05); last = t;
      ctx.clearRect(0, 0, w, h);
      if (kind === 'rain') {
        ctx.strokeStyle = 'rgba(214, 226, 245, .55)'; ctx.lineWidth = 1; ctx.beginPath();
        for (const d of drops) {
          d.y += d.v * dt; d.x -= d.v * dt * .12;
          if (d.y > h) Object.assign(d, spawn(false));
          ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + d.len * .12, d.y - d.len);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = 'rgba(255, 255, 255, .9)'; ctx.beginPath();
        for (const d of drops) {
          d.y += d.v * dt; d.sway += dt * 1.3; d.x += Math.sin(d.sway) * 12 * dt;
          if (d.y > h + 4) Object.assign(d, spawn(false));
          ctx.moveTo(d.x + d.r, d.y); ctx.arc(d.x, d.y, d.r, 0, 6.283);
        }
        ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    };
    const onVisible = () => { cancelAnimationFrame(raf); last = 0; if (!document.hidden) raf = requestAnimationFrame(frame); };
    resize();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
    ro?.observe(stage);
    document.addEventListener('visibilitychange', onVisible);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro?.disconnect(); document.removeEventListener('visibilitychange', onVisible); canvas.remove(); };
  }

  /** stage에 시간대를 바로 입히고, 날씨가 오면 덧입힘. 반환: { applyTo(viewer), stop() } */
  function start(stage, { reduced = false } = {}) {
    const params = new URLSearchParams(location.search);
    const sky = SKIES.includes(params.get('sky')) ? params.get('sky') : skyNow();
    const forced = WEATHERS.includes(params.get('weather')) ? params.get('weather') : null;
    let weather = forced || 'clear', viewer = null, stopPrecip = null, stopped = false;
    const originals = new Map();

    const tint = () => {
      if (!viewer?.model) return;
      const a = TINT[sky], b = WEATHER_TINT[weather];
      for (const m of viewer.model.materials) {
        const pbr = m.pbrMetallicRoughness;
        if (!originals.has(m)) originals.set(m, [...pbr.baseColorFactor]);
        const o = originals.get(m);
        pbr.setBaseColorFactor([o[0] * a[0] * b[0], o[1] * a[1] * b[1], o[2] * a[2] * b[2], o[3]]);
      }
      viewer.exposure = EXPOSURE[sky];
      viewer.shadowIntensity = sky === 'night' || weather !== 'clear' ? .35 : 1;
    };
    const paint = () => {
      if (stopped) return;
      stage.dataset.sky = sky; stage.dataset.weather = weather;
      stage.setAttribute('aria-description', `지금 군산은 ${LABEL[sky]}${weather === 'clear' ? '' : `, ${LABEL[weather]}`}`);
      tint();
      stopPrecip?.(); stopPrecip = null;
      if (!reduced && (weather === 'rain' || weather === 'snow')) stopPrecip = precipitation(stage, weather);
    };
    paint();
    if (!forced) fetchWeather().then(w => { if (w && w !== weather) { weather = w; paint(); } });
    return {
      sky, get weather() { return weather; },
      applyTo(v) { viewer = v; tint(); },
      stop() { stopped = true; stopPrecip?.(); stopPrecip = null; viewer = null; }
    };
  }

  window.TourCoverSky = { start, skyNow, sunTimes, weatherOf };
})();
