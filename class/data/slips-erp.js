/* =========================================================================
   C03 전표 검수대 — ERP 회계 전표 자료 (정상 14건 · 오류 10건 = 총 24건)
   ※ 교사 편집 전용 파일입니다. 아래 items 배열의 문구·금액·해설만 고쳐 수업에 맞게 조정하세요.
   ※ 모든 거래처·승인번호·금액은 수업용 가상 사례이며, 계정과목 처리 기준은 담당 교사 검토 후 확정하세요.
   ========================================================================= */
(function (root) {
  'use strict';
  const slips = (root.LAB_SLIPS = root.LAB_SLIPS || {});

  slips['slip-erp'] = {
    id: 'slip-erp',
    ver: 1,
    dept: 'ERP비즈니스과 · AI핀테크과',
    title: 'ERP 전표 검수대',
    subtitle: '전표의 차변·대변과 영수증·품의서를 대조해 정상 거래는 승인하고, 오류 전표는 정확한 사유로 반려하세요.',
    count: 10,
    errors: [3, 5],
    maxSameReason: 2,
    score: {
      passOk: 10,
      rejectOk: 20,
      wrongFix: 12,
      wrongReason: 5,
      falseAlarm: -8,
      miss: -15,
      unverified: 0
    },
    reasons: {
      balance: '차변·대변 합계가 다름 (대차 불일치)',
      amount: '증빙 금액과 전표 금액이 다름',
      account: '거래 성격과 계정과목이 맞지 않음',
      missing: '필수 증빙 자료가 누락됨',
      duplicate: '이미 승인·전기된 거래의 중복 전표'
    },
    nextOptions: [
      '승인하기 전에 영수증·품의서 금액부터 먼저 대조한다',
      '전표가 열리면 차변 합계와 대변 합계부터 확인한다',
      '거래 성격(직원용·거래처용·유형자산)을 보고 계정과목을 점검한다',
      '중복 처리 여부와 필수 증빙 첨부 여부를 빠짐없이 본다'
    ],
    items: [
      /* ---------- 정상 전표 14건 ---------- */
      {
        id: 'erp-n01',
        slipNo: '2026-1002-01',
        date: '2026-10-02',
        memo: '총무팀 복사지 및 필기구 구입 (현금 결제)',
        debit: [['소모품비', 34000]],
        credit: [['현금', 34000]],
        evidence: [
          { name: '현금영수증', text: '한빛문구 · A4 복사지 외 2종 · 합계 34,000원 · 승인 2026-10-02 10:15' },
          { name: '지출결의서', text: '총무팀 사무용 소모품 구입 · 결재 완료 · 기처리 이력 없음' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '증빙 대조·비용 인식',
        why: '차대 합계(34,000원), 영수증 금액, 계정과목(소모품비), 결재 증빙이 모두 일치하는 정상 전표입니다.'
      },
      {
        id: 'erp-n02',
        slipNo: '2026-1003-04',
        date: '2026-10-03',
        memo: '영업부 직원 야근 식대 지급 (보통예금 이체)',
        debit: [['복리후생비', 52000]],
        credit: [['보통예금', 52000]],
        evidence: [
          { name: '법인카드·이체내역', text: '군산국밥 · 2026-10-03 19:40 · 52,000원 출금 완료' },
          { name: '야근식대 명단', text: '영업부 직원 4명 야근 식사 · 팀장 승인 완료' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '복리후생비 구분',
        why: '사내 직원의 야근 식대는 복리후생비로 처리하며, 증빙 금액 52,000원과 차대 합계가 일치합니다.'
      },
      {
        id: 'erp-n03',
        slipNo: '2026-1005-02',
        date: '2026-10-05',
        memo: '전주 거래처 출장 기차표 구입 (현금 결제)',
        debit: [['여비교통비', 19600]],
        credit: [['현금', 19600]],
        evidence: [
          { name: '승차권 영수증', text: '코레일 군산↔전주 왕복 · 19,600원 · 2026-10-05' },
          { name: '출장신청서', text: '거래처 납품 협의 출장 · 부서장 승인' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '여비교통비 처리',
        why: '업무 출장 교통비는 여비교통비로 처리하며, 출장신청서와 승차권 금액(19,600원)이 정확히 일치합니다.'
      },
      {
        id: 'erp-n04',
        slipNo: '2026-1006-05',
        date: '2026-10-06',
        memo: '사무실 9월분 인터넷·전화 요금 자동이체',
        debit: [['통신비', 78000]],
        credit: [['보통예금', 78000]],
        evidence: [
          { name: '통신요금 청구서', text: '9월분 기업 인터넷·전화 · 청구액 78,000원 · 자동이체 완료' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '통신비·자동이체',
        why: '인터넷·전화 요금은 통신비에 해당하며, 청구서와 이체 금액 78,000원이 일치합니다.'
      },
      {
        id: 'erp-n05',
        slipNo: '2026-1007-03',
        date: '2026-10-07',
        memo: '판매 상품 고객 택배 발송 운임 지급',
        debit: [['운반비', 27000]],
        credit: [['현금', 27000]],
        evidence: [
          { name: '택배 영수증', text: '은파물류 · 고객 발송 9건 · 운임 합계 27,000원 · 운송장 EP-1007' },
          { name: '기처리 조회', text: '운송장 EP-1007 중복 전표 없음' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '매출 운반비',
        why: '상품 판매 시 회사 부담 발송 운임은 운반비(비용)로 처리하며 증빙과 중복 조회 모두 정상입니다.'
      },
      {
        id: 'erp-n06',
        slipNo: '2026-1008-01',
        date: '2026-10-08',
        memo: '가을 행사 온라인 홍보 배너 제작비 이체',
        debit: [['광고선전비', 180000]],
        credit: [['보통예금', 180000]],
        evidence: [
          { name: '전자세금계산서', text: '바다디자인 · 홍보물 제작 · 공급가액·합계 180,000원(면세 간이)' },
          { name: '이체확인증', text: '보통예금 출금 180,000원 · 2026-10-08' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '광고선전비 인식',
        why: '불특정 다수 대상 홍보물 제작비는 광고선전비로 처리하며, 세금계산서와 이체 금액이 일치합니다.'
      },
      {
        id: 'erp-n07',
        slipNo: '2026-1009-02',
        date: '2026-10-09',
        memo: '본사 사무실 10월분 월세 지급',
        debit: [['지급임차료', 550000]],
        credit: [['보통예금', 550000]],
        evidence: [
          { name: '임대차계약서 요약', text: '월 임차료 550,000원 · 매월 10일 납부' },
          { name: '이체확인증', text: '임대인 계좌 이체 550,000원 완료 (2026-10-09)' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '지급임차료·증빙 확인',
        why: '임대차계약서와 이체확인증이 모두 첨부되어 있으며 금액 550,000원이 정확합니다.'
      },
      {
        id: 'erp-n08',
        slipNo: '2026-1010-06',
        date: '2026-10-10',
        memo: '9월분 사무실 전기·수도 요금 납부',
        debit: [['수도광열비', 94000]],
        credit: [['보통예금', 94000]],
        evidence: [
          { name: '공과금 납부영수증', text: '전기요금 71,000원 + 수도요금 23,000원 = 합계 94,000원 납부 완료' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '수도광열비 합산',
        why: '전기요금과 수도요금 합계 94,000원이 수도광열비로 바르게 기입되었습니다.'
      },
      {
        id: 'erp-n09',
        slipNo: '2026-1011-02',
        date: '2026-10-11',
        memo: '주요 거래처 담당자 미팅 식사 대접 (법인카드)',
        debit: [['접대비', 86000]],
        credit: [['미지급금', 86000]],
        evidence: [
          { name: '법인카드 매출전표', text: '월명한정식 · 86,000원 · 2026-10-11' },
          { name: '지출품의서', text: '협력 거래처 (주)서해상사 담당자 업무 협의 식대 · 승인 완료' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '접대비·미지급금',
        why: '거래처 접대 식대는 접대비이며, 상품 외 법인카드 결제분은 미지급금(부채)으로 바르게 처리되었습니다.'
      },
      {
        id: 'erp-n10',
        slipNo: '2026-1012-03',
        date: '2026-10-12',
        memo: '매장 진열용 새 POS 단말기 구입 (보통예금 이체)',
        debit: [['비품', 640000]],
        credit: [['보통예금', 640000]],
        evidence: [
          { name: '거래명세서', text: '터치 POS 단말기 1대 (내용연수 5년) · 640,000원' },
          { name: '이체확인증', text: '보통예금 출금 640,000원 완료' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '유형자산(비품) 인식',
        why: '장기간 영업에 사용하는 POS 단말기는 비품(자산)으로 기록하며 증빙과 금액이 일치합니다.'
      },
      {
        id: 'erp-n11',
        slipNo: '2026-1013-01',
        date: '2026-10-13',
        memo: '거래처 (주)금강유통 외상매출금 보통예금 입금',
        debit: [['보통예금', 320000]],
        credit: [['외상매출금', 320000]],
        evidence: [
          { name: '입금확인증', text: '입금인 (주)금강유통 · 320,000원 입금 · 2026-10-13' },
          { name: '외상매출 원장', text: '9월 외상 잔액 320,000원 전액 회수 확인' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '매출채권 회수',
        why: '외상매출금을 보통예금으로 회수하면 자산(보통예금) 증가·자산(외상매출금) 감소로 정확합니다.'
      },
      {
        id: 'erp-n12',
        slipNo: '2026-1014-05',
        date: '2026-10-14',
        memo: '매입처 (주)동백상사 외상매입금 일부 상환',
        debit: [['외상매입금', 250000]],
        credit: [['보통예금', 250000]],
        evidence: [
          { name: '이체확인증', text: '수취인 (주)동백상사 · 250,000원 송금 완료' },
          { name: '매입처 원장', text: '외상매입금 잔액 400,000원 중 250,000원 상환' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '매입채무 상환',
        why: '외상매입금(부채) 감소는 차변, 보통예금(자산) 감소는 대변에 정확히 기록되었습니다.'
      },
      {
        id: 'erp-n13',
        slipNo: '2026-1015-02',
        date: '2026-10-15',
        memo: '판매용 상품 매입 (현금 일부 + 외상 일부)',
        debit: [['상품', 300000]],
        credit: [['현금', 100000], ['외상매입금', 200000]],
        evidence: [
          { name: '거래명세서', text: '상품 300,000원 입고 완료 (당일 현금 100,000원 지급, 잔액 200,000원 월말 결제)' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '복합 분개·대차 일치',
        why: '차변 상품 300,000원과 대변 현금 100,000원 + 외상매입금 200,000원(=300,000원)이 정확히 일치합니다.'
      },
      {
        id: 'erp-n14',
        slipNo: '2026-1016-01',
        date: '2026-10-16',
        memo: '매장 당일 현금 매출 정산 (환불 반영 완료)',
        debit: [['현금', 280000]],
        credit: [['상품매출', 280000]],
        evidence: [
          { name: 'POS 일일 정산표', text: '총결제 300,000원 − 당일 환불 20,000원 = 순매출 280,000원' }
        ],
        needsEvidence: true,
        verdict: 'pass',
        reason: null,
        concept: '순매출 인식',
        why: '총결제액 300,000원에서 환불액 20,000원을 차감한 순매출 280,000원이 정확히 반영되었습니다.'
      },

      /* ---------- 오류 전표 10건 (사유 5종 × 각 2건) ---------- */
      {
        id: 'erp-e01',
        slipNo: '2026-1017-01',
        date: '2026-10-17',
        memo: '사무용품 구입 및 퀵배송비 현금 지급',
        debit: [['소모품비', 18000], ['운반비', 4000]],
        credit: [['현금', 20000]],
        evidence: [
          { name: '영수증 묶음', text: '사무용품 18,000원 + 퀵배송비 4,000원 = 총 현금 지급 22,000원' }
        ],
        needsEvidence: false,
        verdict: 'reject',
        reason: 'balance',
        requiresFix: true,
        fixPrompt: '대변 현금 금액을 얼마로 정정해야 차대 합계가 맞나요?',
        fixInit: 20000,
        fixAnswer: 22000,
        fixStep: 1000,
        fixMin: 10000,
        fixMax: 40000,
        concept: '대차평균의 원리',
        why: '차변 합계는 22,000원(18,000+4,000)인데 대변 현금이 20,000원이라 2,000원 불일치합니다. 대변 현금은 22,000원이어야 합니다.'
      },
      {
        id: 'erp-e02',
        slipNo: '2026-1017-04',
        date: '2026-10-17',
        memo: '판매용 상품 매입 (현금·외상 혼합 결제)',
        debit: [['상품', 120000]],
        credit: [['현금', 50000], ['외상매입금', 60000]],
        evidence: [
          { name: '매입 거래명세서', text: '상품 합계 120,000원 (현금 50,000원 지급, 외상 70,000원)' }
        ],
        needsEvidence: false,
        verdict: 'reject',
        reason: 'balance',
        requiresFix: false,
        concept: '대차평균의 원리',
        why: '차변 합계는 120,000원인데 대변 합계는 110,000원(50,000+60,000)으로 차변과 대변이 일치하지 않습니다.'
      },
      {
        id: 'erp-e03',
        slipNo: '2026-1018-02',
        date: '2026-10-18',
        memo: '경영지원팀 사무용품 구입 (현금 결제)',
        debit: [['소모품비', 21000]],
        credit: [['현금', 21000]],
        evidence: [
          { name: '현금영수증', text: '바다문구 · 파일철 외 3종 · 합계 12,000원 · 승인 2026-10-18 11:20' }
        ],
        needsEvidence: true,
        verdict: 'reject',
        reason: 'amount',
        requiresFix: true,
        fixPrompt: '영수증 기준 올바른 전표 금액은 얼마인가요?',
        fixInit: 21000,
        fixAnswer: 12000,
        fixStep: 1000,
        fixMin: 5000,
        fixMax: 30000,
        concept: '증빙 대조·자리바꿈 오류',
        why: '차대 합계는 21,000원으로 같지만 영수증 실제 금액은 12,000원입니다. 9,000원 차이는 12↔21 자리바꿈 입력 오류입니다.'
      },
      {
        id: 'erp-e04',
        slipNo: '2026-1018-05',
        date: '2026-10-18',
        memo: '축제 부스 당일 매출 마감 정산 (AI 초안)',
        debit: [['보통예금', 450000]],
        credit: [['상품매출', 450000]],
        evidence: [
          { name: '마감 정산표', text: '오전 결제 200,000원 + 오후 결제 250,000원 = 총결제 450,000원 / 당일 환불 40,000원' }
        ],
        needsEvidence: true,
        verdict: 'reject',
        reason: 'amount',
        requiresFix: true,
        fixPrompt: '환불액을 차감한 올바른 순매출 금액은 얼마인가요?',
        fixInit: 450000,
        fixAnswer: 410000,
        fixStep: 10000,
        fixMin: 350000,
        fixMax: 500000,
        concept: '순매출·환불 차감',
        why: 'AI 초안이 총결제액 450,000원에서 환불액 40,000원을 빼지 않았습니다. 순매출은 410,000원입니다.'
      },
      {
        id: 'erp-e05',
        slipNo: '2026-1019-01',
        date: '2026-10-19',
        memo: '마케팅팀 사내 팀원 단합 회식비 지급',
        debit: [['접대비', 68000]],
        credit: [['보통예금', 68000]],
        evidence: [
          { name: '영수증', text: '청춘분식 · 68,000원 · 2026-10-19 18:30' },
          { name: '지출품의서', text: '마케팅팀 내부 직원 5명 회식 (외부 거래처 참석 없음)' }
        ],
        needsEvidence: true,
        verdict: 'reject',
        reason: 'account',
        requiresFix: false,
        concept: '복리후생비 vs 접대비',
        why: '외부 거래처가 아니라 사내 직원 회식비는 접대비가 아니라 복리후생비로 처리해야 합니다.'
      },
      {
        id: 'erp-e06',
        slipNo: '2026-1019-03',
        date: '2026-10-19',
        memo: '회계팀 업무용 노트북 1대 신규 구입',
        debit: [['소모품비', 950000]],
        credit: [['보통예금', 950000]],
        evidence: [
          { name: '세금계산서', text: '업무용 노트북 1대 (사용 예정 기간 4년) · 950,000원' },
          { name: '이체확인증', text: '보통예금 출금 950,000원 완료' }
        ],
        needsEvidence: true,
        verdict: 'reject',
        reason: 'account',
        requiresFix: false,
        concept: '유형자산(비품) vs 소모품비',
        why: '장기간 업무에 사용하는 고가 노트북은 소모품비(비용)가 아니라 비품(유형자산)으로 처리해야 합니다.'
      },
      {
        id: 'erp-e07',
        slipNo: '2026-1020-02',
        date: '2026-10-20',
        memo: '거래처 추석 선물 세트 구입 (현금 지급)',
        debit: [['접대비', 150000]],
        credit: [['현금', 150000]],
        evidence: [
          { name: '첨부 서류 확인', text: '첨부된 영수증·카드전표·세금계산서가 없습니다. (담당자 구두 메모만 존재)' }
        ],
        needsEvidence: true,
        verdict: 'reject',
        reason: 'missing',
        requiresFix: false,
        concept: '적격증빙 수취 원칙',
        why: '지출을 뒷받침할 영수증이나 세금계산서 등 필수 증빙이 전혀 첨부되지 않아 승인할 수 없습니다.'
      },
      {
        id: 'erp-e08',
        slipNo: '2026-1020-06',
        date: '2026-10-20',
        memo: '창고 10월분 임차료 이체',
        debit: [['지급임차료', 400000]],
        credit: [['보통예금', 400000]],
        evidence: [
          { name: '첨부 서류 확인', text: '임대차계약서와 은행 이체확인증이 모두 누락되어 있습니다.' }
        ],
        needsEvidence: true,
        verdict: 'reject',
        reason: 'missing',
        requiresFix: false,
        concept: '필수 증빙 확인',
        why: '임차료 지급 근거(계약서)와 실제 송금 내역(이체확인증)이 누락된 전표는 반려 후 증빙 보완을 요청해야 합니다.'
      },
      {
        id: 'erp-e09',
        slipNo: '2026-1021-01',
        date: '2026-10-21',
        memo: '복사지 5박스 구입 (현금 결제)',
        debit: [['소모품비', 35000]],
        credit: [['현금', 35000]],
        evidence: [
          { name: '현금영수증', text: '한빛문구 · 복사지 5박스 · 35,000원 · 승인번호 88412' },
          { name: '기처리 장부 조회', text: '주의: 승인번호 88412 영수증은 전표 #2026-1014-03으로 이미 승인·전기 완료되었습니다.' }
        ],
        needsEvidence: true,
        verdict: 'reject',
        reason: 'duplicate',
        requiresFix: false,
        concept: '중복 전표 방지',
        why: '동일한 승인번호(88412)의 영수증이 이미 장부에 반영되어 있어 승인하면 비용이 이중 계상됩니다.'
      },
      {
        id: 'erp-e10',
        slipNo: '2026-1021-04',
        date: '2026-10-21',
        memo: '고객 주문 상품 택배 발송비 지급',
        debit: [['운반비', 24000]],
        credit: [['현금', 24000]],
        evidence: [
          { name: '택배 영수증', text: '군산택배 · 운송장 CJ-9041 · 24,000원' },
          { name: '기처리 장부 조회', text: '주의: 운송장 CJ-9041은 전표 #2026-1018-07으로 이미 승인·전기되었습니다.' }
        ],
        needsEvidence: true,
        verdict: 'reject',
        reason: 'duplicate',
        requiresFix: false,
        concept: '중복 전표 방지',
        why: '이미 처리된 운송장(CJ-9041)의 영수증이 다시 올라온 중복 전표이므로 반려해야 합니다.'
      }
    ]
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
