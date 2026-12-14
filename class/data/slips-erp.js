/* =========================================================================
   🕵️ 수상한 영수증 잡아라! — 축제 매점 영수증 검수 자료 (정상 10장 · 수상한 기록 8장 = 18장)
   ※ 교사 편집 전용 파일입니다. 중3 눈높이의 일상 표현으로 구성되어 있습니다.
   ※ 아래 금액·영수증 번호는 체험용 가상 사례입니다.
   ========================================================================= */
(function (root) {
  'use strict';
  const slips = (root.LAB_SLIPS = root.LAB_SLIPS || {});

  slips['slip-erp'] = {
    id: 'slip-erp',
    ver: 2,
    dept: 'AI핀테크과 · ERP비즈니스과',
    title: '수상한 영수증 잡아라!',
    subtitle: 'AI 비서가 적은 축제 매점 장부와 진짜 영수증을 쓱 비교해 보세요. 이상한 기록 2~3장이 숨어 있어요!',
    count: 6,
    errors: [2, 3],
    maxSameReason: 2,
    score: {
      passOk: 15,
      rejectOk: 25,
      wrongFix: 15,
      wrongReason: 5,
      falseAlarm: -10,
      miss: -20,
      unverified: 0
    },
    reasons: {
      amount: '🔢 금액이 달라요',
      missing: '📄 영수증이 없어요',
      duplicate: '👯 이미 낸 영수증이에요',
      category: '🏷️ 엉뚱한 곳에 적었어요'
    },
    nextOptions: [
      '통과 누르기 전에 꼭 [진짜 영수증]을 먼저 펼쳐 본다',
      '12,000원↔21,000원처럼 숫자가 바뀌거나 환불을 빼먹었는지 본다',
      '이미 돈 준 영수증 번호가 아닌지 확인한다',
      '축제용 물건인지, 개인 물건·비품인지 분류를 살펴본다'
    ],
    deptHook: {
      text: '이런 영수증 대조와 AI 보고서 검수를 군산여상 ERP비즈니스과·AI핀테크과에서 실무로 배워요!',
      label: '학과 자세히 보기 →',
      href: '../index.html#fintech'
    },
    items: [
      /* ---------- 정상 기록 10장 ---------- */
      {
        id: 'rec-n01',
        slipNo: 'NO.101',
        what: '종이컵·빨대 1묶음',
        amount: 14000,
        category: '매점 재료·소모품',
        receiptTitle: '문구마트 영수증 (#101)',
        receiptLines: [
          '품목: 종이컵 200개 + 빨대 1묶음',
          '결제 금액: 14,000원 (결제 완료)',
          '중복 확인: 처음 올라온 새 영수증'
        ],
        verdict: 'pass',
        reason: null,
        concept: '영수증 일치 확인',
        why: '장부 금액(14,000원), 물건 분류(매점 소모품), 영수증이 모두 딱 맞아요!'
      },
      {
        id: 'rec-n02',
        slipNo: 'NO.102',
        what: '붕어빵 반죽·단팥 재료',
        amount: 28000,
        category: '매점 재료·소모품',
        receiptTitle: '군산식자재 영수증 (#102)',
        receiptLines: [
          '품목: 붕어빵 믹스 2봉 + 단팥 2캔',
          '결제 금액: 28,000원 (카드 결제)',
          '중복 확인: 처음 올라온 새 영수증'
        ],
        verdict: 'pass',
        reason: null,
        concept: '재료비 확인',
        why: '붕어빵 재료 28,000원이 영수증과 정확히 일치하는 정상 기록이에요.'
      },
      {
        id: 'rec-n03',
        slipNo: 'NO.103',
        what: '축제 부스 꾸미기 색지·테이프',
        amount: 9500,
        category: '부스 꾸미기비',
        receiptTitle: '한빛문구 영수증 (#103)',
        receiptLines: [
          '품목: 색도화지 10장 + 마스킹테이프',
          '결제 금액: 9,500원 (현금 결제)',
          '중복 확인: 처음 올라온 새 영수증'
        ],
        verdict: 'pass',
        reason: null,
        concept: '증빙 확인',
        why: '금액 9,500원도 맞고, 부스 꾸미기용 소품으로 알맞게 적혀 있어요.'
      },
      {
        id: 'rec-n04',
        slipNo: 'NO.104',
        what: '부스 도우미 친구들 간식 김밥',
        amount: 24000,
        category: '도우미 간식비',
        receiptTitle: '행복김밥 영수증 (#104)',
        receiptLines: [
          '품목: 야채김밥 6줄 (축제 도우미 6명)',
          '결제 금액: 24,000원 (결제 완료)',
          '중복 확인: 처음 올라온 새 영수증'
        ],
        verdict: 'pass',
        reason: null,
        concept: '분류 확인',
        why: '함께 일한 도우미 친구들 간식으로 알맞게 분류되었고 금액도 정확해요.'
      },
      {
        id: 'rec-n05',
        slipNo: 'NO.105',
        what: '부스 홍보 포스터 컬러 출력',
        amount: 16000,
        category: '홍보·인쇄비',
        receiptTitle: '별빛프린트 영수증 (#105)',
        receiptLines: [
          '품목: 축제 홍보 포스터 A3 20장',
          '결제 금액: 16,000원 (결제 완료)',
          '중복 확인: 처음 올라온 새 영수증'
        ],
        verdict: 'pass',
        reason: null,
        concept: '홍보비 확인',
        why: '홍보 포스터 출력비 16,000원이 영수증과 똑같아요.'
      },
      {
        id: 'rec-n06',
        slipNo: 'NO.106',
        what: '매점 오전 매출 정산 (환불 뺌)',
        amount: 85000,
        category: '매점 매출 (수입)',
        receiptTitle: '오전 계산대 정산표 (#106)',
        receiptLines: [
          '손님 결제 합계: 90,000원',
          '손님 환불해 준 돈: −5,000원',
          '진짜 남은 매출: 85,000원 (일치!)'
        ],
        verdict: 'pass',
        reason: null,
        concept: '순매출 계산',
        why: '받은 돈 90,000원에서 환불 5,000원을 빼서 85,000원으로 바르게 적었어요!'
      },
      {
        id: 'rec-n07',
        slipNo: 'NO.107',
        what: '재료 배달 퀵 배송비',
        amount: 8000,
        category: '배달·운반비',
        receiptTitle: '은파배달 영수증 (#107)',
        receiptLines: [
          '품목: 식자재 학교 정문 배달 1건',
          '결제 금액: 8,000원 (계좌 이체)',
          '중복 확인: 처음 올라온 새 영수증'
        ],
        verdict: 'pass',
        reason: null,
        concept: '운반비 확인',
        why: '배달비 8,000원이 영수증과 정확히 맞고 중복도 없어요.'
      },
      {
        id: 'rec-n08',
        slipNo: 'NO.108',
        what: '동아리실 오래 쓸 소형 제빙기',
        amount: 190000,
        category: '오래 쓰는 비품 (장비)',
        receiptTitle: '가전마트 영수증 (#108)',
        receiptLines: [
          '품목: 미니 제빙기 1대 (몇 년 동안 사용)',
          '결제 금액: 190,000원 (학교 승인 완료)',
          '중복 확인: 처음 올라온 새 영수증'
        ],
        verdict: 'pass',
        reason: null,
        concept: '비품 분류',
        why: '오래 쓰는 가전제품을 「오래 쓰는 비품」에 알맞게 잘 분류했어요!'
      },
      {
        id: 'rec-n09',
        slipNo: 'NO.109',
        what: '손님 앞치마 세탁비',
        amount: 11000,
        category: '매점 운영비',
        receiptTitle: '깔끔세탁소 영수증 (#109)',
        receiptLines: [
          '품목: 부스 앞치마 5벌 세탁',
          '결제 금액: 11,000원 (결제 완료)',
          '중복 확인: 처음 올라온 새 영수증'
        ],
        verdict: 'pass',
        reason: null,
        concept: '운영비 확인',
        why: '세탁 영수증 11,000원과 장부 내용이 모두 일치해요.'
      },
      {
        id: 'rec-n10',
        slipNo: 'NO.110',
        what: '탄산수·레몬청 추가 구매',
        amount: 22000,
        category: '매점 재료·소모품',
        receiptTitle: '바다마트 영수증 (#110)',
        receiptLines: [
          '품목: 탄산수 1박스(10,000원) + 레몬청(12,000원)',
          '결제 금액: 합계 22,000원 (결제 완료)',
          '중복 확인: 처음 올라온 새 영수증'
        ],
        verdict: 'pass',
        reason: null,
        concept: '합계 검산',
        why: '10,000원 + 12,000원 = 22,000원! 더하기와 영수증이 딱 맞아요.'
      },

      /* ---------- 수상한 기록 8장 (이유 4종 × 각 2장) ---------- */
      {
        id: 'rec-e01',
        slipNo: 'NO.201',
        what: '떡볶이 컵 100개 구입',
        amount: 21000,
        category: '매점 재료·소모품',
        receiptTitle: '한빛문구 영수증 (#201)',
        receiptLines: [
          '품목: 떡볶이 컵 100개',
          '실제 결제 금액: 12,000원',
          '중복 확인: 처음 올라온 새 영수증'
        ],
        verdict: 'reject',
        reason: 'amount',
        requiresFix: true,
        fixPrompt: '잘 잡았어요! 진짜 영수증 금액으로 고쳐 주세요.',
        fixInit: 21000,
        fixAnswer: 12000,
        fixStep: 1000,
        fixMin: 8000,
        fixMax: 25000,
        concept: '숫자 자리바꿈 찾기',
        why: '영수증은 12,000원인데 AI가 숫자를 거꾸로(21,000원) 적었어요! 실무에서 가장 흔한 실수예요.'
      },
      {
        id: 'rec-e02',
        slipNo: 'NO.202',
        what: '축제 매점 오후 매출 정산',
        amount: 150000,
        category: '매점 매출 (수입)',
        receiptTitle: '오후 계산대 정산표 (#202)',
        receiptLines: [
          '손님 결제 합계: 150,000원',
          '손님 환불해 준 돈: −20,000원',
          '※ AI가 환불 금액을 안 빼고 그대로 적음!'
        ],
        verdict: 'reject',
        reason: 'amount',
        requiresFix: true,
        fixPrompt: '잘 잡았어요! 환불을 뺀 진짜 매출은 얼마일까요?',
        fixInit: 150000,
        fixAnswer: 130000,
        fixStep: 10000,
        fixMin: 100000,
        fixMax: 160000,
        concept: '환불 차감 (순매출)',
        why: '손님에게 돌려준 20,000원을 빼야 진짜 매출(130,000원)이에요!'
      },
      {
        id: 'rec-e03',
        slipNo: 'NO.203',
        what: '동아리 간식 피자 2판',
        amount: 36000,
        category: '도우미 간식비',
        receiptTitle: '영수증 봉투 (#203)',
        receiptLines: [
          '⚠️ 첨부된 영수증이 텅 비어 있어요!',
          '메모: "어제 현금으로 냈어요~ 영수증은 잃어버렸어요"'
        ],
        verdict: 'reject',
        reason: 'missing',
        requiresFix: false,
        concept: '영수증(증빙) 필수 원칙',
        why: '진짜 돈을 썼더라도 영수증이나 결제 내역 없이는 회사·학교 돈을 줄 수 없어요!'
      },
      {
        id: 'rec-e04',
        slipNo: 'NO.204',
        what: '부스 안내판 스티커 제작',
        amount: 18000,
        category: '홍보·인쇄비',
        receiptTitle: '영수증 봉투 (#204)',
        receiptLines: [
          '⚠️ 영수증도 없고, 계좌 이체 내역도 없어요!',
          '메모: "일단 18,000원부터 먼저 주세요"'
        ],
        verdict: 'reject',
        reason: 'missing',
        requiresFix: false,
        concept: '영수증(증빙) 확인',
        why: '결제 증거가 없는 지출은 바로 통과시키면 안 되고 영수증을 먼저 요청해야 해요.'
      },
      {
        id: 'rec-e05',
        slipNo: 'NO.205',
        what: '아이스 음료용 얼음 10봉지',
        amount: 15000,
        category: '매점 재료·소모품',
        receiptTitle: '편의점 영수증 (#402)',
        receiptLines: [
          '품목: 컵얼음·각얼음 10봉지 · 15,000원',
          '⚠️ 장부 기록: 영수증 #402는 어제 이미 돈 지급 완료!'
        ],
        verdict: 'reject',
        reason: 'duplicate',
        requiresFix: false,
        concept: '중복 청구 막기',
        why: '어제 이미 정산 끝난 영수증(#402)이 또 올라왔어요! 통과시키면 돈을 두 번 주게 돼요.'
      },
      {
        id: 'rec-e06',
        slipNo: 'NO.206',
        what: '축제 포토존 풍선 세트',
        amount: 12000,
        category: '부스 꾸미기비',
        receiptTitle: '파티샵 영수증 (#518)',
        receiptLines: [
          '품목: 파스텔 풍선 세트 · 12,000원',
          '⚠️ 장부 기록: 1시간 전 다른 부원이 #518로 이미 정산함!'
        ],
        verdict: 'reject',
        reason: 'duplicate',
        requiresFix: false,
        concept: '중복 청구 막기',
        why: '같은 영수증(#518)을 두 사람이 따로 올렸어요. 영수증 번호를 확인하면 바로 잡을 수 있어요!'
      },
      {
        id: 'rec-e07',
        slipNo: 'NO.207',
        what: '매점 재료 구입',
        amount: 30000,
        category: '매점 재료·소모품',
        receiptTitle: '편의점 영수증 (#207)',
        receiptLines: [
          '품목: 온라인 게임 캐시 충전 카드 30,000원',
          '결제 금액: 30,000원 · 처음 올라온 영수증'
        ],
        verdict: 'reject',
        reason: 'category',
        requiresFix: false,
        concept: '공금·분류 구분',
        why: '금액은 맞지만 개인 게임 충전 카드는 매점 재료가 아니에요! 엉뚱한 항목에 슬쩍 넣었네요.'
      },
      {
        id: 'rec-e08',
        slipNo: 'NO.208',
        what: '동아리실 대형 냉장고 1대',
        amount: 420000,
        category: '1회용 소모품',
        receiptTitle: '가전마트 영수증 (#208)',
        receiptLines: [
          '품목: 업소용 냉장고 1대 (5년 이상 사용)',
          '결제 금액: 420,000원 · 학교 승인 완료'
        ],
        verdict: 'reject',
        reason: 'category',
        requiresFix: false,
        concept: '소모품 vs 오래 쓰는 비품',
        why: '몇 년씩 쓰는 비싼 냉장고는 「1회용 소모품」이 아니라 「오래 쓰는 비품」에 적어야 해요!'
      }
    ]
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
