/* =========================================================================
   C02 카페 원가·재고 경영 — 수업용 데이터 (1일 입문 + 5일 심화)
   ※ 교사 편집 전용 파일입니다. 가격·원가·고정비·예보 범위만 수정해 난이도를 조절할 수 있습니다.
   ※ 아래 단가와 고정비는 원가·손익분기 학습을 위한 수업용 가정값이며 실제 시세가 아닙니다.
   ========================================================================= */
(function (root) {
  'use strict';
  const cafes = (root.LAB_CAFE = root.LAB_CAFE || {});

  const BASE_INGREDIENTS = {
    bean: {
      name: '원두',
      unit: 'g',
      pack: 500,
      packCost: 12500,       // g당 25원
      life: null,            // 유통기한 없음
      maxOrder: 4,
      wasteFeePerUnit: 0,
      icon: '../tour/img/games/cafe/shot.png'
    },
    milk: {
      name: '우유',
      unit: 'ml',
      pack: 1000,
      packCost: 3000,        // ml당 3원
      life: 2,               // 2일 유통기한 (구매일+다음날 사용, 이후 폐기)
      maxOrder: 10,
      wasteFeePerUnit: 0.5,  // 폐기 처리비 팩당 500원(ml당 0.5원)
      icon: '../tour/img/games/cafe/milk.png'
    },
    cup: {
      name: '컵·포장재',
      unit: '개',
      pack: 50,
      packCost: 5000,        // 개당 100원
      life: null,
      maxOrder: 4,
      wasteFeePerUnit: 0,
      icon: '../tour/img/games/cafe/cup-ice.png'
    }
  };

  const BASE_MENUS = {
    americano: {
      name: '아메리카노',
      price: 3000,
      yield: 1,
      recipe: { bean: 18, cup: 1 }, // 재료원가 550원 · 공헌이익 2,450원
      icon: '../tour/img/games/cafe/drink-americano.png'
    },
    latte: {
      name: '카페라떼',
      price: 4000,
      yield: 1,
      recipe: { bean: 18, milk: 200, cup: 1 }, // 재료원가 1,150원 · 공헌이익 2,850원
      icon: '../tour/img/games/cafe/drink-iced-latte.png'
    }
  };

  const FORECAST_POOL = [
    { text: '월요일 · 맑음 · 등교 수요 보통', americano: [24, 32], latte: [18, 24] },
    { text: '화요일 · 흐림 · 따뜻한 라떼 선호', americano: [20, 28], latte: [22, 30] },
    { text: '수요일 · 비 · 방문객 감소 예상', americano: [16, 24], latte: [14, 22] },
    { text: '목요일 · 맑음 · 동아리 발표회', americano: [28, 36], latte: [20, 28] },
    { text: '금요일 · 화창 · 축제·하교 인파 증가', americano: [30, 38], latte: [24, 32] },
    { text: '토요일 · 맑음 · 교내 행사 방문객', americano: [26, 36], latte: [22, 30] }
  ];

  const NEXT_OPTIONS = [
    '예상 수요의 중앙값에 맞춰 1잔 소요량(원두 18g·우유 200ml)을 곱해 발주한다',
    '유통기한이 짧은 우유는 이틀 이상 남지 않게 보수적으로 발주한다',
    '공헌이익이 더 큰 라떼(2,850원)를 먼저 판매하도록 우선순위를 둔다',
    '마지막 날에는 기말 재고 손실이 나지 않도록 남은 재고를 최대한 소진한다'
  ];

  cafes['cafe-1day'] = {
    id: 'cafe-1day',
    ver: 1,
    dept: '카페비즈과 · ERP비즈니스과',
    title: '카페 원가 경영 (1일 입문)',
    subtitle: '하루 팝업 카페를 운영하며 레시피 소요량, 한계재료, 손익분기점, 폐기 손실이 영업이익에 미치는 영향을 확인하세요.',
    days: 1,
    capacity: 75,
    fixedCost: 90000,
    dailyBudgetCap: 120000,
    endValue: 0.65,
    ingredients: BASE_INGREDIENTS,
    menus: BASE_MENUS,
    forecasts: FORECAST_POOL,
    nextOptions: NEXT_OPTIONS
  };

  cafes['cafe-5days'] = {
    id: 'cafe-5days',
    ver: 1,
    dept: '카페비즈과 · ERP비즈니스과',
    title: '카페 원가·재고 경영 (5일 심화)',
    subtitle: '5일 동안 날씨 예보와 우유 유통기한(2일)을 관리하며 품절 기회손실과 과잉 발주 폐기 사이에서 최대 영업이익을 찾으세요.',
    days: 5,
    capacity: 75,
    fixedCost: 90000,
    dailyBudgetCap: 120000,
    endValue: 0.70,
    ingredients: BASE_INGREDIENTS,
    menus: BASE_MENUS,
    forecasts: FORECAST_POOL,
    nextOptions: NEXT_OPTIONS
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
