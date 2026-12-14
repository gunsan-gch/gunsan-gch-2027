/* =========================================================================
   ☕ 3일 카페 사장님 도전 — 중3 눈높이 초간단 카페 운영 데이터
   ※ 교사 편집 전용 파일입니다. 1개 = 1잔분, 1,000원 단위라 계산기 없이 암산할 수 있습니다.
   ※ 아래 단가와 월세는 체험용 가상 설정값입니다.
   ========================================================================= */
(function (root) {
  'use strict';
  const cafes = (root.LAB_CAFE = root.LAB_CAFE || {});

  cafes['cafe-boss'] = {
    id: 'cafe-boss',
    ver: 2,
    dept: '카페비즈과 · ERP비즈니스과',
    title: '3일 카페 사장님 도전',
    subtitle: '날씨를 보고 원두와 딸기우유를 알맞게 사서 3일 동안 순수익을 최대로 불려 보세요!',
    days: 3,
    capacity: 30,
    fixedCost: 20000,         // 하루 가게 월세 (아메리카노 10잔 팔면 본전)
    dailyBudgetCap: 60000,    // 하루 장보기 한도
    endValue: 0.5,            // 3일 끝나고 남은 원두는 반값(500원) 처분
    ingredients: {
      bean: {
        name: '원두',
        unit: '잔분',
        pack: 1,
        packCost: 1000,
        life: null,           // 안 상함 (다음 날 이월 가능)
        maxOrder: 35,
        wasteFeePerUnit: 0,
        icon: '../tour/img/games/cafe/shot.png',
        note: '안 상함 · 마지막 날 남으면 반값(500원) 처분'
      },
      milk: {
        name: '딸기우유',
        unit: '잔분',
        pack: 1,
        packCost: 1000,
        life: 2,              // 2일 유통기한 (오늘+내일만 사용, 지나면 폐기)
        maxOrder: 25,
        wasteFeePerUnit: 200, // 상한 우유 처리비 200원
        icon: '../tour/img/games/cafe/strawberry.png',
        note: '유통기한 2일 · 남아서 상하면 버려야 해요!'
      }
    },
    menus: {
      americano: {
        name: '아메리카노',
        price: 3000,
        yield: 1,
        recipe: { bean: 1 },          // 재료 1,000원 → +2,000원 남음
        icon: '../tour/img/games/cafe/drink-americano.png'
      },
      latte: {
        name: '딸기라떼',
        price: 4500,
        yield: 1,
        recipe: { bean: 1, milk: 1 }, // 재료 2,000원 → +2,500원 남음
        icon: '../tour/img/games/cafe/drink-strawberry-latte.png'
      }
    },
    // 1일차 보통 → 2일차 비(감소) → 3일차 축제(폭주) 리듬
    dayPools: [
      [
        {
          text: '☀️ 1일차 · 맑은 점심시간',
          speech: '개업 첫날이에요! 손님들이 아메리카노랑 딸기라떼를 고루 찾아요.',
          customer: '../tour/img/games/cafe/customer-1.png',
          americano: [8, 12],
          latte: [6, 10]
        },
        {
          text: '🌤️ 1일차 · 산뜻한 바람',
          speech: '카페 문 열었어요! 달콤한 딸기라떼가 은근히 인기예요.',
          customer: '../tour/img/games/cafe/customer-2.png',
          americano: [7, 11],
          latte: [7, 11]
        }
      ],
      [
        {
          text: '🌧️ 2일차 · 비가 주룩주룩',
          speech: '비가 와서 손님이 평소보다 적어요. 우유 너무 많이 사면 상할지도!',
          customer: '../tour/img/games/cafe/customer-3.png',
          americano: [5, 8],
          latte: [4, 7]
        },
        {
          text: '💨 2일차 · 쌀쌀한 흐린 날',
          speech: '오늘은 손님이 조금 한산해요. 어제 남은 재료부터 먼저 써 봐요!',
          customer: '../tour/img/games/cafe/customer-2.png',
          americano: [6, 9],
          latte: [4, 7]
        }
      ],
      [
        {
          text: '🎉 3일차 · 축제 마지막 날!',
          speech: '축제가 터졌어요! 손님이 몰려와요. 다만 오늘 끝나면 남은 우유는 다 버려요!',
          customer: '../tour/img/games/cafe/customer-1.png',
          americano: [12, 16],
          latte: [10, 14]
        },
        {
          text: '🎊 3일차 · 동아리 발표회 날!',
          speech: '공연 끝나고 손님이 우르르 와요! 하루 최대 30잔까지 만들 수 있어요.',
          customer: '../tour/img/games/cafe/customer-3.png',
          americano: [11, 15],
          latte: [11, 15]
        }
      ]
    ],
    nextOptions: [
      '예상 손님 중간쯤에 맞춰 원두와 딸기우유를 딱 알맞게 산다',
      '비 오는 2일차에는 딸기우유가 상하지 않게 덜 산다',
      '1잔당 +2,500원 남는 딸기라떼를 먼저 팔도록 고른다',
      '마지막 날에는 남은 재료를 계산해서 딱 떨어지게 산다'
    ],
    deptHook: {
      text: '이런 메뉴 원가 계산과 진짜 카페 매장 운영을 군산여상 카페비즈과·ERP비즈니스과에서 실습해요!',
      label: '카페비즈과 보러 가기 →',
      href: '../index.html#cafe'
    }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
