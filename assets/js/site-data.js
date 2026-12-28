/*
 * 군산여상 2027학년도 학과·입학 안내 페이지 — 콘텐츠 데이터
 * ------------------------------------------------------------
 * 학과 정보·인원·설명회·연락처·외부 링크는 모두 이 파일 한 곳에서 수정합니다.
 *  - 글자는 따옴표("...") 안의 내용만 바꾸세요. 문장 안의 \n 은 화면에서 줄이 바뀌는 위치입니다.
 *  - 아직 정해지지 않은 값은 null 로 두세요. null 은 화면에서 0명이나 빈 링크로 바뀌지 않고
 *    해당 버튼·영역이 숨겨지거나 대체 안내(전화 문의 등)로 바뀝니다.
 *  - 수정 후 README.md 의 "수정 후 확인" 절차로 화면을 확인하세요.
 */
window.SITE_DATA = {
  schoolName: "군산여자상업고등학교",
  schoolShortName: "군산여상",
  schoolType: "공립 특성화고등학교",
  admissionYear: 2027,
  contentUpdatedAt: "2026-09-29",
  schoolWebsite: "https://school.jbedu.kr/gunsan-gch/",
  admissionsNoticeUrl: "https://school.jbedu.kr/gunsan-gch/M01070101/index.do",
  admissionsPageUrl: "https://school.jbedu.kr/gunsan-gch/MABAHAI/index.do",

  // 학과개편을 반영한 최종 모집요강 파일 주소가 확정되면 입력하세요. (예: "https://.../2027모집요강.pdf")
  admissionsPdfUrl: null,
  address: "전북특별자치도 군산시 신지길 42-8",
  postalCode: "54103",

  // 입학 상담 전화. 두 번째 번호(admissionsPhoneSecondary)가 있으면 나란히 표시됩니다. 버튼·모바일 고정바의 전화 연결은 첫 번째 번호로 걸립니다.
  admissionsPhone: "063-460-0321",
  admissionsPhoneSecondary: "063-460-0366",
  schoolPhone: "063-460-0321",
  // 카카오톡 1:1 오픈채팅 상담 주소. 넣으면 첫 화면·모바일 고정바·상단·입학 안내·찾아오는 길에 '카톡 상담' 버튼이 생깁니다. 내리려면 null
  chatConsultUrl: "https://open.kakao.com/o/sDyxWESi",
  // 위 주소의 QR 그림 (PC 화면에서 휴대폰으로 찍어 들어오도록 '찾아오는 길'에 표시). 주소를 바꾸면 그림도 바꾸거나 null
  chatConsultQr: "assets/img/consult/talk-qr.png",
  totalClasses: 6,
  totalSeats: 120,
  seatsPerClass: 20,
  vision: "AI로 일하고 데이터로 경영하는 디지털 여성 리더 육성",
  badges: ["전북글로컬특성화고 선정", "AI비즈니스 특화"],

  // 글로컬특성화고 로고·링크 (첫 화면과 하단에 표시, 누르면 새 창으로 url 이동)
  glocal: {
    url: "https://school.jbedu.kr/gunsan-gch/M010402/view/6759334.do?s_idx=2",
    logo: "assets/img/brand/glocal-logo.webp",
    logoWidth: 930,
    logoHeight: 150,
    logoAlt: "전북글로컬특성화고 로고",
    title: "전북글로컬특성화고 선정",
    subtitle: "AI비즈니스 특화",
    logoCaption: "선정 학교 · AI비즈니스 특화"
  },
  motto: "꿈과 희망을 가지고 역사의 새벽을 깨우는 녹원인",

  /* ---------------- 학과 (표시 순서 고정: ERP → AI마케팅 → AI핀테크 → 카페비즈) ----------------
   * 문장 안의 \n 은 화면에서 줄바꿈 위치입니다. */
  departments: [
    {
      id: "erp",
      name: "ERP비즈니스과",
      classes: 2,
      seats: 40,
      specialSeats: 20,
      generalSeats: 20,
      keywords: ["회계", "인사", "물류", "ERP"],
      image: {
        src: "assets/img/departments/erp.webp",
        alt: "ERP비즈니스과 캐릭터",
        width: 640,
        height: 670
      },
      // 학과 활동 미니어처 (1600×1000, 글자 없음). 요약 카드 그림으로 씀
      scene: {
        src: "assets/img/departments/scenes/erp.webp",
        alt: "상품 상자, 재고 스캐너, 매출·재고 보고서로 모의회사 업무를 하는 장면",
        width: 1600,
        height: 1000
      },
      interest: "숫자와 자료로 회사 업무 정리하기",
      easyLine: "회계·인사·물류로\n회사 업무를 배웁니다.",
      oneLiner: "회계·인사·물류를 연결하는 경영지원 실무",
      intro: "회계와 사무의 기본을 익히고,\nERP·엑셀·AI로 회사 업무를 실습합니다.",
      term: "ERP는 회계·인사·생산·물류 정보를\n한곳에서 관리하는 시스템입니다.",
      learn: ["회계자료·전표 정리와 회계 프로그램", "인사·총무·문서 작성", "구매·재고·물류 데이터 관리", "엑셀·AI로 자료 정리와 보고서 작성"],
      subjects: ["회계 원리", "회계 정보 처리 시스템", "기업 자원 통합 관리", "회계 실무", "인사", "물류 관리", "사무 행정", "빅데이터의 이해"],
      flow: ["회계·사무·정보처리 기초", "기업 자원 통합 관리, 인사, 회계 실무", "회계·물류·사무행정 실무, 데이터 관련 학습"],
      activity: "가상 회사의 매출·재고를 정리하고,\nERP와 엑셀로 업무 보고서 만들기",
      certificates: [
        "ERP정보관리사(회계·인사·물류)",
        "전산회계운용사",
        "전산회계 1·2급",
        "유통관리사",
        "컴퓨터활용능력",
        "워드프로세서",
        "ITQ",
        "AI-POT",
        "AICE",
        "한국사능력검정시험"
      ],
      careers: ["기업 회계·경리", "인사·총무", "경영지원", "자재·물류 관리", "ERP 운영 지원"],
      certificateGroups: [
        {
          label: "회계·ERP·유통",
          items: ["ERP정보관리사(회계·인사·물류)", "전산회계운용사", "전산회계 1·2급", "유통관리사"]
        },
        {
          label: "사무·컴퓨터",
          items: ["컴퓨터활용능력", "워드프로세서", "ITQ"]
        },
        {
          label: "AI·진로",
          items: ["AI-POT", "AICE", "한국사능력검정시험"]
        }
      ]
    },
    {
      id: "marketing",
      name: "AI마케팅과",
      classes: 2,
      seats: 40,
      specialSeats: 20,
      generalSeats: 20,
      keywords: ["콘텐츠", "SNS", "온라인 판매"],
      image: {
        src: "assets/img/departments/marketing.webp",
        alt: "AI마케팅과 캐릭터",
        width: 640,
        height: 685
      },
      // 학과 활동 미니어처 (1600×1000, 글자 없음). 요약 카드 그림으로 씀
      scene: {
        src: "assets/img/departments/scenes/marketing.webp",
        alt: "제품을 촬영하고 숏폼 광고와 반응 지표를 살펴보는 장면",
        width: 1600,
        height: 1000
      },
      interest: "이미지·영상·SNS로 상품 알리기",
      easyLine: "AI로 콘텐츠를 만들고,\n마케팅을 배웁니다.",
      oneLiner: "콘텐츠 제작부터 데이터로 보는 마케팅까지",
      intro: "상품의 매력을 전하는 콘텐츠를 만들고,\nSNS·온라인 판매와 홍보 효과 분석을 배웁니다.",
      term: null,
      learn: ["브랜드·고객을 이해하는 마케팅 기초", "이미지·영상·상품 상세페이지 제작", "SNS·온라인 쇼핑몰 운영과 고객관리", "조회수·반응·구매 전환 데이터 분석"],
      subjects: ["마케팅과 광고", "창업 일반", "고객 관리", "전자상거래 실무", "AI마케팅 콘텐츠 제작", "SNS 마케팅", "마케팅 기획", "빅데이터 마케팅 4.0"],
      flow: ["상업·경영·회계·정보처리 기초", "마케팅, 유통, 창업, 고객관리", "AI 콘텐츠, SNS, 전자상거래, 마케팅 기획"],
      activity: "군산의 상품을 알리는 카드뉴스·숏폼을 만들고,\n홍보 결과를 분석하기",
      certificates: [
        "GTQ",
        "GTQ-AI",
        "전자상거래운용사",
        "유통관리사",
        "SMAT(서비스경영자격)",
        "전산회계운용사",
        "컴퓨터활용능력",
        "워드프로세서",
        "ITQ",
        "AI-POT",
        "AICE",
        "한국사능력검정시험"
      ],
      careers: ["디지털 마케팅", "SNS 콘텐츠 제작·운영", "온라인 쇼핑몰 운영", "온라인 MD 업무 지원", "기업 홍보·고객관리"],
      certificateGroups: [
        {
          label: "마케팅·비즈니스",
          items: ["GTQ", "GTQ-AI", "전자상거래운용사", "유통관리사", "SMAT(서비스경영자격)", "전산회계운용사"]
        },
        {
          label: "사무·컴퓨터",
          items: ["컴퓨터활용능력", "워드프로세서", "ITQ"]
        },
        {
          label: "AI·진로",
          items: ["AI-POT", "AICE", "한국사능력검정시험"]
        }
      ]
    },
    {
      id: "fintech",
      name: "AI핀테크과",
      classes: 1,
      seats: 20,
      specialSeats: 16,
      generalSeats: 4,
      keywords: ["금융", "회계", "금융데이터"],
      image: {
        src: "assets/img/departments/fintech.webp",
        alt: "AI핀테크과 캐릭터",
        width: 640,
        height: 640
      },
      // 학과 활동 미니어처 (1600×1000, 글자 없음). 요약 카드 그림으로 씀
      scene: {
        src: "assets/img/departments/scenes/fintech.webp",
        alt: "금융 보고서 수치를 자료 원본과 대조하는 장면",
        width: 1600,
        height: 1000
      },
      interest: "금융·회계와 데이터를 다루기",
      easyLine: "금융·회계에\nAI 활용을 더합니다.",
      oneLiner: "금융·회계와 디지털 금융 실무",
      intro: "은행·증권·보험과 기업 회계를 익히고,\nAI·금융데이터를 활용하는 실무를 배웁니다.",
      term: "핀테크는 금융과 기술을 결합한 서비스입니다.\n모바일 금융서비스가 대표적인 예입니다.",
      learn: [
        "회계·금융·증권·보험의 기초",
        "전표 처리·자금관리·결산 보조",
        "비대면 금융서비스와 데이터 입력·검수",
        "AI로 금융자료 정리와 보고서 작성",
        "개인정보 보호·금융 윤리·결과 검토"
      ],
      subjects: ["회계 실무", "금융 일반", "보험 일반", "핀테크 일반", "증권 실무", "창구 사무", "예산·자금", "인공지능 프라이버시"],
      flow: ["회계·사무·정보처리 기초", "금융·보험·핀테크·증권 기초와 회계 실무", "창구 사무, 예산·자금, 데이터·개인정보 관련 학습"],
      activity: "AI로 금융·회계 보고서 초안을 만들고,\n수치와 설명이 맞는지 확인하기",
      certificates: ["전산회계운용사", "전산회계 1·2급", "ERP정보관리사(회계)", "컴퓨터활용능력", "워드프로세서", "ITQ", "AI-POT", "AICE", "한국사능력검정시험"],
      careers: ["금융기관의 사무·고객서비스 지원", "기업 재무·회계", "세무·회계 사무소", "금융데이터 관리", "핀테크 서비스 운영 지원"],
      certificateGroups: [
        {
          label: "금융·회계",
          items: ["전산회계운용사", "전산회계 1·2급", "ERP정보관리사(회계)"]
        },
        {
          label: "사무·컴퓨터",
          items: ["컴퓨터활용능력", "워드프로세서", "ITQ"]
        },
        {
          label: "AI·진로",
          items: ["AI-POT", "AICE", "한국사능력검정시험"]
        }
      ]
    },
    {
      id: "cafe",
      name: "카페비즈과",
      classes: 1,
      seats: 20,
      specialSeats: 16,
      generalSeats: 4,
      keywords: ["제과제빵", "커피", "마케팅·콘텐츠"],
      image: {
        src: "assets/img/departments/cafe.webp",
        alt: "카페비즈과 캐릭터",
        width: 640,
        height: 640
      },
      // 학과 활동 미니어처 (1600×1000, 글자 없음). 요약 카드 그림으로 씀
      scene: {
        src: "assets/img/departments/scenes/cafe.webp",
        alt: "라테와 디저트를 만들고 레시피와 원가를 정리하는 장면",
        width: 1600,
        height: 1000
      },
      interest: "빵·커피 만들기와 매장 운영하기",
      easyLine: "제과제빵·커피와\n마케팅을 함께 배웁니다.",
      highlight: "만드는 기술에,\n팔고 운영하는 능력까지",
      oneLiner: "제과제빵·커피에 비즈니스 실무를 더하는 학과",
      intro: "빵·디저트·음료를 만드는 기술과\n마케팅·콘텐츠를 함께 배웁니다.",
      term: null,
      learn: [
        "조리·디저트·제과제빵·커피 실습",
        "식품 위생과 안전",
        "메뉴 기획·원가·재고·매장 운영",
        "POS·키오스크 등 디지털 매장 운영",
        "마케팅과 광고·비즈니스 커뮤니케이션",
        "마케팅·고객서비스·SNS 홍보"
      ],
      subjects: ["기초 조리", "디저트 조리", "제과", "바리스타", "제빵", "고급 제과·제빵", "마케팅과 광고", "비즈니스 커뮤니케이션", "푸드 콘텐츠 마케팅1·2", "AI마케팅 콘텐츠 제작", "SNS 마케팅"],
      flow: ["기초·디저트 조리, 마케팅, 노동 인권과 산업 안전 보건", "제과, 바리스타", "제빵, 고급 제과·제빵, 푸드 콘텐츠·AI·SNS 마케팅"],
      activity: "디저트·음료 메뉴와 원가표를 만들고,\nSNS 홍보물을 제작해 모의 매장 운영하기",
      certificates: [
        "제과기능사",
        "제빵기능사",
        "바리스타 관련 자격",
        "전산회계운용사",
        "전산회계 1·2급",
        "ERP정보관리사(회계·물류)",
        "컴퓨터활용능력",
        "워드프로세서",
        "ITQ",
        "SMAT(서비스경영자격)",
        "AI-POT",
        "AICE",
        "한국사능력검정시험"
      ],
      careers: ["제과·제빵사", "바리스타", "매장 운영", "외식·식품기업 홍보 콘텐츠·SNS 마케팅", "고객·매장 운영지원"],
      careerGroups: [
        {
          label: "제과제빵·카페 전문직",
          items: ["제과·제빵사", "바리스타", "매장 운영"]
        },
        {
          label: "외식·식품기업 마케팅·운영지원",
          items: ["홍보 콘텐츠", "SNS 마케팅", "고객·매장 운영지원"]
        }
      ],
      certificateLead: "제과·제빵·바리스타 자격과 함께\n관심에 따라 사무·AI 자격도 준비할 수 있습니다.",
      certificateGroups: [
        {
          label: "제과·제빵·커피",
          items: ["제과기능사", "제빵기능사", "바리스타 관련 자격"]
        },
        {
          label: "회계·경영",
          items: ["전산회계운용사", "전산회계 1·2급", "ERP정보관리사(회계·물류)", "SMAT(서비스경영자격)"]
        },
        {
          label: "사무·컴퓨터",
          items: ["컴퓨터활용능력", "워드프로세서", "ITQ"]
        },
        {
          label: "AI·진로",
          items: ["AI-POT", "AICE", "한국사능력검정시험"]
        }
      ]
    }
  ],

  /* ---------------- 입학설명회 ---------------- */
  briefing: {
    // 설명회 영역 표시 스위치. false = 설명회 영역·첫 화면 설명회 카드·설명회 FAQ를 모두 숨김 (2026. 10. 15. 설명회 종료 후 false)
    // 다음 설명회를 안내할 때 날짜·장소 등을 고치고 true 로 바꾸세요.
    enabled: false,
    title: "2027학년도 군산여자상업고등학교 입학설명회",
    startAt: "2026-10-15T17:30:00+09:00",
    // 종료 시각이 정해지면 입력 (예: "2026-10-15T19:00:00+09:00")
    endAt: null,
    // 이 시각부터 '지난 행사'로 표시
    archiveAt: "2026-10-16T00:00:00+09:00",
    // 사전등록 마감 시각이 정해지면 입력
    registrationClosesAt: null,
    timeZone: "Asia/Seoul",
    venue: "군산여상 2층 온누리홀",
    // 설명회 전·당일 '초대 영상 보기' 버튼으로 틀 영상 (아래 videos 의 id). 없으면 null
    videoId: "briefing-reel",
    audience: "중학교 3학년 학생 및 학부모님",
    program: ["학교·학과·교육과정 소개", "취업·진학 안내", "방과후·학교생활 안내", "실습환경 소개", "질의응답·개별 상담"],
    intro: "학과와 학교생활을 살펴보고,\n취업·진학의 궁금한 점을 직접 물어보세요.",
    // 사전등록(외부 신청폼) 주소. 입력하면 사전등록 버튼과 QR이 나타납니다.
    registrationUrl: "https://docs.google.com/forms/d/e/1FAIpQLSeAAQJV7yEFIdnb39he4JdEJUzPK96t9ceMVe_t-ltkEqUxHg/viewform",
    // 직접 만든 QR 이미지 경로. 주소를 바꾸면 QR 이미지도 새로 만들거나 null 로 두세요 (null = 주소로 QR 자동 생성).
    registrationQrImage: "assets/img/briefing/registration-qr.png",
    // 경품 안내 표시 (설명회 전·당일에만 보임). 품목·대상이 바뀌면 giftsText·giftsParts·giftsDetail 을 함께 고치세요.
    giftsPublished: true,
    giftsText: "참석자 전원 핸드크림 세트 증정!",
    giftsParts: ["참석자 전원", "핸드크림 세트 증정!"],
    // 담당자가 직접 정하는 상태 (자동 계산보다 우선). null = 날짜로 자동 전환
    // - "held": 행사를 실제로 마친 뒤 → '진행되었습니다' 문구로 표시
    // - "cancelled": 행사 취소 → 사전등록 버튼을 모두 내리고 manualNotice 문구 표시
    manualStatus: null,
    manualNotice: null,
    giftsDetail: "추첨 경품 · 스탠리 텀블러 · 홍삼스틱 · 보조배터리 등"
  },

  /* ---------------- 영상 ('영상으로 만나는 군산여상' 영역, 위에서부터 순서대로 표시) ----------------
   * 누르면 팝업으로 재생하며, 누르기 전에는 영상 파일을 받지 않습니다.
   * thumb: 목록에 보이는 16:9 그림, poster: 재생 전 영상 화면. 첫 화면 '홍보 영상 보기' 버튼은 이 영역으로 이동합니다.
   * 영상 파일은 assets/video/ 에 넣으세요 (1080p mp4, 원본 그대로 권장. 파일을 바꿀 때는 이름도 바꿔야 휴대폰에 남은 예전 영상 대신 새 영상이 나옵니다). 목록에서 내리려면 항목을 지우세요. */
  videos: [
    {
      id: "school-promo",
      title: "학교 홍보 영상",
      summary: "네 학과와 새 실습실, 선배들의 진로,\n3년 동안 받을 수 있는 지원까지 한 번에 볼 수 있어요.",
      src: "assets/video/school-promo-1080.mp4",
      poster: "assets/video/school-promo-poster.webp",
      thumb: "assets/video/school-promo-poster.webp",
      width: 1920,
      height: 1080,
      duration: "1분 58초",
      description: "학교 선택을 고민하는 중학생의 메신저 대화로 시작해 네 학과, 카페비즈과 수업, 새 실습실, 공무원·기업 합격 소식, 선배들의 취업처, 방과후·자격증·장학 지원을 소개하고 2027학년도 신입생 모집 안내로 끝나는 영상입니다."
    },
    {
      id: "briefing-reel",
      title: "입학설명회 홍보 영상",
      summary: "새벽 바다에서 시작해 네 학과의 진로와\n선배들이 걸어간 길을 담은 영상이에요.",
      src: "assets/video/opening-reel-1080.mp4",
      poster: "assets/video/opening-reel-poster.webp",
      thumb: "assets/video/opening-reel-thumb.webp",
      width: 1080,
      height: 1920,
      duration: "52초",
      description: "새벽 바다에서 시작해 네 학과의 진로, 선배들이 걸어간 길, 하늘을 나는 종이비행기와 교표를 지나 2027학년도 입학설명회 일시 안내로 끝나는 영상입니다. 배경음악이 있습니다."
    }
  ],

  /* ---------------- 면접 안내 (첫 화면 맨 위, showUntil 이 지나면 저절로 숨김). 내리려면 null ---------------- */
  interview: {
    title: "특별전형 면접 안내",
    date: "2026-11-13T09:50:00+09:00", // 면접 날 (D-day 계산용)
    showUntil: "2026-11-13T18:00:00+09:00",
    dateText: "11. 13.(금)",
    place: "군산여상 2층 온누리홀",
    placeNote: "에 모여요",
    sessions: [
      { depts: "ERP비즈니스과 · AI마케팅과", time: "오전 9시 50분" },
      { depts: "AI핀테크과 · 카페비즈과", time: "오후 1시 50분" }
    ],
    questionsTitle: "면접 예상 질문 보기",
    // 질문 묶음 (label 아래 번호 목록으로 표시)
    questionGroups: [
      { label: "공통 질문", items: ["군산여상에 지원한 이유는 무엇인가요?"] },
      {
        label: "개별 질문 (아래 질문 중에서 물어봐요)",
        items: [
          "합격한다면, 입학 전까지 고등학교 준비를 어떻게 할 건가요?",
          "(결석이 많은 학생) 결석한 사유는 무엇인가요?",
          "졸업 후 취업과 진학 중 어느 쪽을 생각하고 있나요?",
          "취미나 특기는 무엇인가요? 어떤 운동을 좋아하나요?",
          "가장 힘들었던 일은 무엇이고, 어떻게 이겨냈나요?",
          "해 보고 싶은 동아리 활동은 무엇인가요?",
          "고등학교에 입학한다면 학교생활을 어떻게 할 건가요?",
          "학교에 바라는 점은 무엇인가요?",
          "10년 뒤 하고 싶은 일(직업)은 무엇인가요?",
          "좋아하는 과목과 싫어하는 과목은 무엇이고, 왜 그런가요?",
          "가훈이나 자신의 생활신조는 무엇인가요?"
        ]
      }
    ],
    questionsNote: "정답을 보는 면접이 아니니, 자기 생각을 솔직하게 말하면 됩니다."
  },

  // 첫 화면 '신입생 모집' 옆 강조 배지 (배열로 여러 개 나란히 표시 가능, 누르면 취업·진학으로 이동). 내리려면 null
  // style: "logo" = 흰 배지 + 로고, "line" = 학교 이름 아래 한 줄 문구
  heroBadge: [
    { style: "logo", logo: "assets/img/employers/korail.webp", logoAlt: "코레일", logoWidth: 265, logoHeight: 117, text: "3년 연속 최종 합격", lineText: "코레일 3년 연속 최종 합격", href: "#careers" },
    { style: "logo", logo: "assets/img/employers/gov-emblem.webp", logoAlt: "대한민국 정부 상징", logoWidth: 80, logoHeight: 84, label: "공무원", text: "9년 연속 최종 합격", lineText: "공무원 9년 연속 최종 합격", href: "#careers" }
  ],

  /* ---------------- 공개 여부 스위치 ---------------- */
  // 최종 모집요강의 일정과 다르면 admissionSchedule 을 고치거나 false 로 두세요.
  publishDetailedAdmissionSchedule: true,
  admissionSchedule: [
    {
      label: "특별전형 원서접수",
      short: "특별전형 접수", // 첫 화면 숫자 카드용 짧은 이름
      value: "2026. 11. 6.(금) ~ 11. 10.(화) 17:00까지",
      // 입학원서 양식이 있는 게시글 주소. 넣으면 첫 화면 안내 띠와 원서접수 기간 카드에 다운로드 버튼이 나오고,
      // 접수가 끝나면(위 날짜의 마감 시각) 저절로 사라집니다. 없으면 null
      formUrl: "https://school.jbedu.kr/gunsan-gch/M01070101/view/6951857.do",
      formLabel: "특별전형 입학원서 다운로드"
    },
    {
      label: "일반전형 원서접수",
      short: "일반전형 접수",
      value: "2026. 11. 23.(월) ~ 11. 25.(수) 17:00까지",
      formUrl: null, // 일반전형 원서 게시글이 올라오면 주소 입력
      formLabel: "일반전형 입학원서 다운로드"
    }
  ],

  // 추가모집 안내 (정시모집 마감 후 첫 화면·입학 안내·인원표에 자동 반영; null이면 기본 문의 안내만 표시)
  // 정시 등록(2027. 1. 18.~20.) 결과에 따라 학과별 인원이 바뀌면 seatsByDept 숫자만 수정하면 합계·표·배너가 함께 갱신됩니다.
  extraAdmission: {
    updatedAt: "2026-12-28",
    heroYear: "2027. ",
    heroDate: "2. 1.(월)~2.(화) 접수",
    seatsByDept: {
      erp: 11,       // 정원 40명 - 정시 최종합격 29명
      marketing: 15, // 정원 40명 - 정시 최종합격 25명
      fintech: 3,    // 정원 20명 - 정시 최종합격 17명
      cafe: 0        // 정원 20명 - 정시 최종합격 20명 (모집 마감)
    },
    schedule: [
      { label: "원서접수", value: "2027. 2. 1.(월) ~ 2. 2.(화)", sub: "마감일 17:00까지", fullValue: "2027. 2. 1.(월) ~ 2. 2.(화) 17:00까지", highlight: true },
      { label: "전형(면접)", value: "2027. 2. 4.(목) ~ 2. 5.(금)", sub: "세부 일시 학교 공지" },
      { label: "합격자 발표", value: "2027. 2. 11.(목)", sub: "오전 10:00" },
      { label: "합격자 등록", value: "2027. 2. 12.(금) ~ 2. 15.(월)", sub: "마감일 17:00까지" }
    ],
    rollingNote: "추가모집 이후 결원 발생 시 수시추가모집: 2027. 2. 18.(목) ~ 5. 21.(금) 17:00까지",
    note: "2026. 12. 28. 정시(특별·일반) 최종합격자 기준이며, 정시 등록(2027. 1. 18.~20.) 결과에 따라 최종 인원이 변동될 수 있습니다."
  },

  // 네 학과의 특별·일반전형 인원 표시 (departments 의 specialSeats·generalSeats)
  publishFullAdmissionTypeTable: true,

  // 대회 실적 증빙 확인 후 true + awards 입력 ({ title, detail })
  publishAwards: false,
  awards: [],

  // 준공 후 "completed"로 바꾸고 facilities의 status 문구를 수정
  facilitiesStatus: "planned",

  // 픽셀 학교 투어 주소 (tour 폴더). null이면 메뉴·배너·'투어에서 위치 보기' 링크가 모두 숨겨집니다.
  tourUrl: "tour/index.html",

  // 학생 얼굴은 흐리게 처리한 사진입니다. 공개 동의 범위가 확인되지 않으면 false
  showSchoolLifePhotos: true,

  /* ---------------- 교육·학생 지원 ---------------- */
  supportLead: "자격증부터 취업·진학 상담까지,\n희망 진로에 맞춰 함께 준비합니다.",

  // 장학금·지원 제도 카드 — 학교에서 대상·금액·기준연도를 확정하고 공개를 승인한 항목만 입력하세요.
  // 예: { group: "장학금", title: "", target: "", content: "", amount: "", method: "", baseYear: "", url: "" }
  benefits: [],
  support: [
    {
      icon: "cert",
      title: "자격증·방과후",
      text: "무료 방과후 수업으로\n전공 자격과 실무를 준비합니다."
    },
    {
      icon: "project",
      title: "프로젝트 수업",
      text: "문서·콘텐츠·상품을 만들며\n배운 내용을 실습합니다."
    },
    {
      icon: "job",
      title: "취업 준비",
      text: "기업·직무 탐색부터\n자기소개서·면접까지 돕습니다."
    },
    {
      icon: "study",
      title: "진학·후학습",
      text: "대학 진학과\n취업 후 배움의 길을 안내합니다."
    }
  ],

  /* ---------------- 3년 성장 로드맵 (학년 버튼을 누르면 해당 학년 프로그램 표시) ----------------
   * badge: "예정" 등 운영 예정 표시. 확정되지 않은 지원은 반드시 "예정"으로 두세요. */
  roadmap: {
    lead: "학년을 누르면 자세한 프로그램을 볼 수 있어요.",
    // 한눈에 보기 아래 '진로별 준비 흐름' 도식 (1학년 → 2학년 → 3학년 → 졸업 후)
    //  - steps 는 1·2·3학년 순서. 위아래(1학년) 또는 좌우로 같은 글자가 이어지면 한 칸으로 합쳐 그립니다.
    //  - 공개하지 않으려면 tracks 를 null 로 두세요.
    tracks: {
      title: "진로별로 이렇게 준비해요",
      lead: "1학년은 함께, 2학년부터 진로별로 준비합니다.",
      lanes: [
        { label: "공채", icon: "company", steps: ["플래닝코칭반\n(공채·공무원 기초)", "공채반", "공채 집중 특강"], goal: "기업·금융·공공기관 취업" },
        { label: "공무원", icon: "gov", steps: ["플래닝코칭반\n(공채·공무원 기초)", "공무원반", "공무원 집중 특강"], goal: "공무원" },
        { label: "진학", icon: "study", steps: ["보통교과 + 전공교과\n내신 확보", "보통교과 + 전공교과\n내신 확보", "개별 진로상담"], goal: "대학 진학" }
      ]
    },
    // 카페비즈과 진로 경로 ('진로별로 이렇게 준비해요' 안에 따로 표시). 공개하지 않으려면 null
    cafePath: {
      label: "카페비즈과",
      tagline: "만드는 기술에, 팔고 운영하는 능력까지",
      intro: "제과제빵·음료 기술과 마케팅을 함께 배웁니다.",
      commonLabel: "1~3학년 공통 과정",
      steps: [
        { grade: "1학년", title: "기초·디저트 조리", sub: "마케팅과 광고 기초" },
        { grade: "2학년", title: "제과·바리스타", sub: "빵·디저트·음료 제조 실무" },
        { grade: "3학년", title: "제빵·고급 제과제빵", sub: "푸드 콘텐츠·AI·SNS 마케팅" }
      ],
      goalsLabel: "졸업 후 진로 방향",
      goals: [
        { icon: "bakery", title: "제과제빵·카페 전문직", items: ["제과·제빵사", "바리스타", "매장 운영"] },
        { icon: "company", title: "외식·식품기업 마케팅·운영지원", items: ["홍보 콘텐츠", "SNS 마케팅", "고객·매장 운영지원"] }
      ]
      // 필요하면 아래 두 항목을 추가해 과목 목록·보조 안내를 표시할 수 있습니다.
      // subjectsLabel: "상업 관련 필수과목", subjects: ["마케팅과 광고", ...], extra: "융합과목 선택과 ..."
    },
    note: "2027학년도 운영 계획으로, 세부 내용은 바뀔 수 있습니다.",
    grades: [
      {
        id: "grade-1",
        num: "01",
        grade: "1학년",
        step: "EXPLORE",
        stepKo: "탐색",
        label: "탐색·기초",
        headline: "나에게 맞는 진로 찾기",
        keyLine: "진로를 아직 몰라도 괜찮아요.\n특강과 선배 이야기로 길을 찾아요.",
        goal: "학습 습관과 진로 계획 세우기",
        programs: [
          {
            icon: "compass",
            title: "플래닝코칭반",
            sub: "공채·공무원 기초와\n3년 학습·진로 계획을 함께 세웁니다.",
            points: ["개인별 학습·진로 목표 설정", "기업·공공기관·지역인재 9급 진로 탐색", "기초학력·직업기초능력", "문서 이해·문제 해결·기본 상식"]
          },
          {
            icon: "cert",
            title: "자격증 대비 방과후 수업",
            sub: "무료 방과후로\n전공·컴퓨터 자격증을 준비합니다.",
            points: ["학과별 전공 기초 자격증", "컴퓨터·사무 자격증", "학습 계획에 맞춘 단계별 준비"]
          },
          {
            icon: "mic",
            title: "진로 탐색 특강",
            sub: "여러 직업을 만나 적성과 흥미를 찾습니다.",
            points: ["기업·금융·공공기관·공무원", "AI·마케팅·회계·경영", "F&B·서비스·진학·후학습"]
          },
          {
            icon: "chat",
            title: "선배와의 대화",
            sub: "선배에게 학교생활과 진로 준비를 듣습니다.",
            points: ["학교생활·자격증 준비 경험", "취업·공무원·진학 준비 과정", "직장생활 이야기"]
          },
          {
            icon: "book",
            title: "전공 기초·학교 적응",
            sub: "새로운 학교생활에 적응하며\n전공의 기본을 익힙니다.",
            points: []
          }
        ],
        outcome: ["나만의 3년 계획", "학습 습관과 전공 기초"]
      },
      {
        id: "grade-2",
        num: "02",
        grade: "2학년",
        step: "FOCUS",
        stepKo: "집중",
        label: "선택·집중",
        headline: "진로를 정하고 집중하기",
        keyLine: "공채반·공무원반과 AI 교육으로\n나에게 필요한 역량을 키웁니다.",
        goal: "진로별 준비와 AI 활용 역량 키우기",
        programs: [
          {
            icon: "robot",
            title: "AI 중점학년",
            badge: "운영 예정",
            featured: true,
            sub: "2학년 한 해, AI를 쓰며 배웁니다.",
            points: ["수업·과제·프로젝트에 AI 활용", "학과별 전공 실무와 연결"],
            subItems: [
              {
                icon: "laptop",
                title: "AI 구독 지원",
                badge: "지원 예정",
                text: "학기 중 ChatGPT 유료 구독"
              },
              {
                icon: "cert",
                title: "AI 자격증",
                badge: "지원 예정",
                text: "AI-POT·AICE 자격 취득"
              }
            ]
          },
          {
            icon: "company",
            title: "공채반",
            sub: "기업·금융·공공기관 취업을 목표로\n직무 역량을 키웁니다.",
            points: ["NCS 직업기초능력", "기업·직무 이해", "자기소개서·면접 기초", "전공 관련 자격증"]
          },
          {
            icon: "gov",
            title: "공무원반",
            sub: "지역인재 9급 등 공무원 시험을\n계획적으로 준비합니다.",
            points: ["시험 과목 학습·문제풀이", "개인별 학습 계획·진도 관리", "공무원 직무 이해"]
          },
          {
            icon: "mic",
            title: "진로 맞춤 특강",
            sub: "관심 분야의 직무를 더 깊이 알아봅니다.",
            points: ["금융권·공공기관·공무원", "대기업·중견기업", "회계·세무·마케팅", "AI·디지털 비즈니스·F&B 산업"]
          },
          {
            icon: "project",
            title: "전공 프로젝트",
            sub: "배운 내용을 직접 결과물로 만듭니다.",
            example: true,
            points: ["ERP · 회계·인사·물류 업무", "마케팅 · 콘텐츠·데이터 활용", "핀테크 · 금융·회계·디지털 금융", "카페 · 제과제빵·커피·매장 운영"]
          }
        ],
        outcome: ["진로별 준비 방향", "AI 활용 경험과 실무 역량"]
      },
      {
        id: "grade-3",
        num: "03",
        grade: "3학년",
        step: "READY",
        stepKo: "실전",
        label: "실전·진출",
        headline: "취업·진학을 실전으로",
        keyLine: "실무 수업과 집중 특강으로\n졸업 후 진로를 준비합니다.",
        goal: "지원서·시험·면접 준비하기",
        programs: [
          {
            icon: "job",
            title: "실무 중심 수업",
            sub: "배운 내용을 실제 업무에 적용합니다.",
            points: ["문서 작성·회계·ERP", "데이터 활용·마케팅", "금융업무·F&B 실무", "고객서비스"]
          },
          {
            icon: "doc",
            title: "공채 집중 특강",
            sub: "서류부터 면접까지 실전으로 준비합니다.",
            points: ["채용공고·기업·직무 분석", "자기소개서·취업 서류 점검", "NCS 직업기초능력 문제풀이", "실전형 모의면접"]
          },
          {
            icon: "gov",
            title: "공무원 집중 특강",
            sub: "시험과 면접을 단계별로 준비합니다.",
            points: ["시험 대비·기출 문제풀이", "개인별 학습관리", "면접·지원 과정 준비"]
          },
          {
            icon: "compass",
            title: "개별 진로상담",
            sub: "취업·진학 계획을 구체화합니다.",
            columns: [
              {
                label: "취업 희망",
                points: ["지원기업 탐색·직무 선택", "지원서 작성·면접 준비"]
              },
              {
                label: "진학 희망",
                points: ["대학·학과 탐색", "지원 전략 수립·진학 상담"]
              }
            ]
          },
          {
            icon: "rocket",
            title: "졸업 후 진로 설계",
            sub: "현장 경험과 취업 후 배움도 살펴봅니다.",
            points: ["직무 체험·산업체 연계·현장실습 안내", "재직자 특별전형 등 후학습 경로 안내"]
          }
        ],
        outcome: ["취업·진학 실전 역량", "졸업 후 성장 계획"]
      }
    ]
  },

  /* ---------------- 학교생활 사진 ---------------- */
  schoolLife: [
    {
      src: "assets/img/school-life/itq-classroom.webp",
      width: 1000,
      height: 538,
      alt: "본교에서 진행한 ITQ 자격시험",
      caption: "ITQ자격시험"
    },
    {
      src: "assets/img/school-life/ai-interview-workshop.webp",
      width: 1000,
      height: 750,
      alt: "AI 기반 면접 특강에 참여하는 학생들",
      caption: "AI 기반 면접 특강"
    },
    {
      src: "assets/img/school-life/flea-market.webp",
      width: 1000,
      height: 562,
      alt: "플리마켓을 운영하는 학생들",
      caption: "플리마켓 운영"
    },
    {
      src: "assets/img/school-life/baking-club.webp",
      width: 1000,
      height: 1083,
      alt: "제과제빵 동아리에서 쿠키를 만드는 학생들",
      caption: "제과제빵 동아리 활동"
    },
    {
      src: "assets/img/school-life/alumni-civil-service.webp",
      width: 1000,
      height: 750,
      alt: "공무원 선배의 진로 경험과 준비 과정을 듣는 학생들",
      caption: "공무원 선배와 함께 그리는 진로"
    },
    {
      src: "assets/img/school-life/alumni-career-talk.webp?v=2",
      width: 1000,
      height: 547,
      alt: "학생들의 질문지를 바탕으로 선배들과 질의응답을 진행하는 모습",
      caption: "선배에게 듣는 취업 이야기"
    },
    {
      src: "assets/img/school-life/harang-plogging.webp?v=2",
      width: 1000,
      height: 750,
      alt: "집게와 장갑을 이용해 풀숲의 쓰레기를 줍는 하랑 봉사동아리 학생들",
      caption: "하랑과 함께하는 은파 플로깅"
    },
    {
      src: "assets/img/school-life/kitty-cookie-workshop.webp?v=2",
      width: 1000,
      height: 799,
      alt: "실습대에서 도구와 재료를 이용해 직접 쿠키를 만들고 꾸미는 학생들",
      caption: "나만의 키티쿠키 만들기"
    }
  ],

  /* ---------------- 주요 취업처 (학교 '주요 취업현황' 자료 기준, 졸업생 이름 제외) ----------------
   * logo.src 가 https:// 로 시작하는 항목은 해당 기관 누리집의 이미지를 불러옵니다.
   * 불러오지 못하면 아이콘으로 대신 표시됩니다. 가능하면 assets/img/employers/ 에 파일로 넣어 주세요. */
  employment: {
    title: "선배들의 주요 취업처",
    lead: "공공기관·금융권·기업까지,\n선배들이 진출한 곳을 소개합니다.",
    note: "학교 전체 졸업생의 대표 사례입니다.",
    categories: [
      {
        id: "public",
        title: "공공기관·공무원",
        icon: "gov",
        items: [
          {
            name: "9급 공무원",
            count: 15,
            logo: {
              src: "assets/img/employers/gov-emblem.webp",
              width: 80,
              height: 84
            }
          },
          {
            name: "한국철도공사",
            count: 4,
            logo: {
              src: "assets/img/employers/korail.webp",
              width: 265,
              height: 117
            }
          },
          {
            name: "국민연금공단",
            count: 4,
            logo: {
              src: "assets/img/employers/nps.webp",
              width: 274,
              height: 101
            }
          },
          {
            name: "한국전력공사",
            count: 2,
            logo: {
              src: "assets/img/employers/kepco.webp",
              width: 175,
              height: 120
            }
          },
          {
            name: "한국수자원공사",
            count: 1,
            logo: {
              src: "assets/img/employers/kwater.webp",
              width: 165,
              height: 120
            }
          },
          {
            name: "근로복지공단",
            count: 1,
            logo: {
              src: "assets/img/employers/comwel.webp",
              width: 168,
              height: 120
            }
          },
          {
            name: "전북신용보증재단",
            count: 2,
            nameParts: ["전북", "신용보증재단"],
            logo: {
              src: "assets/img/employers/jbcredit.webp",
              width: 120,
              height: 120
            }
          }
        ]
      },
      {
        id: "finance",
        title: "금융권",
        icon: "bank",
        items: [
          {
            name: "한국은행",
            count: 1,
            logo: {
              src: "assets/img/employers/bok.webp",
              width: 263,
              height: 93
            }
          },
          {
            name: "NH농협은행",
            count: 3,
            logo: {
              src: "assets/img/employers/nh.webp",
              width: 171,
              height: 120
            }
          },
          {
            name: "메리츠증권",
            count: 1,
            logo: {
              src: "assets/img/employers/meritz.webp",
              width: 217,
              height: 120
            }
          },
          {
            name: "키움증권",
            count: 1,
            logo: {
              src: "assets/img/employers/kiwoom.webp",
              width: 268,
              height: 98
            }
          },
          {
            name: "새마을금고",
            count: 1,
            logo: {
              src: "assets/img/employers/mg.webp",
              width: 140,
              height: 120
            }
          },
          {
            name: "KB국민은행",
            count: 1,
            logo: {
              src: "https://www.kbinsure.co.kr/images/info_event/kbstar_logo.gif",
              width: 240,
              height: 70,
              sourcePage: "https://www.kbinsure.co.kr/CG112000001.ec"
            }
          },
          {
            name: "KB증권",
            count: 1,
            logo: {
              src: "https://www.kbinsure.co.kr/images/info_event/kbsec_logo.gif",
              width: 240,
              height: 70,
              sourcePage: "https://www.kbinsure.co.kr/CG112000001.ec"
            }
          },
          {
            name: "삼성화재",
            count: 1,
            logo: {
              src: "https://www.samsungfire.com/images/samsungfire_brand.png",
              width: 300,
              height: 100,
              sourcePage: "https://www.samsungfire.com/"
            }
          },
          {
            name: "한화생명보험",
            count: 1,
            logo: {
              src: "https://company.hanwhalife.com/asset/images/brand/hanwha_logo_hero.svg",
              width: 168,
              height: 156,
              sourcePage: "https://company.hanwhalife.com/ko/about/brand/ci"
            }
          }
        ]
      },
      {
        id: "major",
        title: "주요 기업",
        icon: "company",
        items: [
          {
            name: "삼성전자",
            count: 5,
            logo: {
              src: "assets/img/employers/samsung.webp",
              width: 315,
              height: 118
            }
          },
          {
            name: "SK하이닉스",
            count: 3,
            logo: {
              src: "assets/img/employers/skhynix.webp",
              width: 214,
              height: 120
            }
          },
          {
            name: "CJ제일제당",
            count: 1,
            logo: {
              src: "assets/img/employers/cj.webp",
              width: 106,
              height: 120
            }
          },
          {
            name: "KGM커머셜",
            count: 3,
            logo: {
              src: "assets/img/employers/kgm.webp",
              width: 314,
              height: 112
            }
          },
          {
            name: "온세미컨덕터",
            count: 5,
            logo: {
              src: "assets/img/employers/onsemi.webp",
              width: 139,
              height: 120
            }
          },
          {
            name: "SFA반도체",
            count: 2,
            logo: {
              src: "assets/img/employers/sfa.webp",
              width: 330,
              height: 77
            }
          },
          {
            name: "휴스틸",
            count: 2,
            logo: {
              src: "assets/img/employers/husteel.webp",
              width: 186,
              height: 120
            }
          },
          {
            name: "하나마이크론",
            count: 1,
            logo: {
              src: "assets/img/employers/hanamicron.webp",
              width: 203,
              height: 120
            }
          },
          {
            name: "삼양화인테크놀로지",
            count: 1,
            nameParts: ["삼양화인", "테크놀로지"],
            logo: {
              src: "assets/img/employers/samyang.webp",
              width: 333,
              height: 65
            }
          }
        ]
      },
      {
        id: "local",
        title: "우수기업·전문직무",
        icon: "spark",
        items: [
          {
            name: "디티에스",
            count: 4,
            logo: {
              src: "assets/img/employers/dts.webp",
              width: 219,
              height: 120
            }
          },
          {
            name: "산우",
            count: 3,
            logo: {
              src: "assets/img/employers/sanwoo.webp",
              width: 235,
              height: 120
            }
          },
          {
            name: "이성당",
            count: 4,
            logo: {
              src: "assets/img/employers/isungdang.webp",
              width: 161,
              height: 120
            }
          },
          {
            name: "대두식품",
            count: 3,
            logo: {
              src: "assets/img/employers/daedu.webp",
              width: 345,
              height: 100
            }
          },
          {
            name: "한성산기",
            count: 2,
            logo: {
              src: "assets/img/employers/hansung.webp",
              width: 338,
              height: 95
            }
          }
        ]
      }
    ]
  },

  /* ---------------- 주요 진학 대학 (대학명·로고만 표시, 인원·학과는 표시하지 않음) ----------------
   * logos 의 src 가 https:// 인 항목은 대학 누리집 이미지를 불러오며, 실패하면 대학명만 보입니다.
   * variant: "reverse" = 흰색 로고라 어두운 바탕에 표시 */
  college: {
    title: "주요 진학 대학",
    lead: "희망 진로에 맞춰 취업과 진학을 준비합니다.",
    note: "2022~2026년 졸업생 진학 자료 중 주요 사례입니다.",
    schools: [
      "건국대학교",
      "전남대학교",
      "전북대학교",
      "군산대학교",
      "목포대학교",
      "조선대학교",
      "원광대학교",
      "용인대학교",
      "부산외국어대학교",
      "경남대학교",
      "대전대학교",
      "전주대학교"
    ],
    logos: {
      "건국대학교": {
        src: "https://www.konkuk.ac.kr/sites/konkuk/images/common/logo-top-color.png",
        sourcePage: "https://www.konkuk.ac.kr/konkuk/2109/subview.do",
        variant: ""
      },
      "전남대학교": {
        src: "https://www.jnu.ac.kr/images/common/logo.png",
        sourcePage: "https://www.jnu.ac.kr/jnumain.aspx",
        variant: ""
      },
      "전북대학교": {
        src: "assets/img/colleges/jbnu.webp",
        width: 480,
        height: 109,
        variant: ""
      },
      "군산대학교": {
        src: "assets/img/colleges/kunsan.webp",
        width: 480,
        height: 112,
        variant: ""
      },
      "목포대학교": {
        src: "https://www.mokpo.ac.kr/sites/www/images/common/logo_c.png",
        sourcePage: "https://www.mokpo.ac.kr/www/index.do",
        variant: ""
      },
      "조선대학교": {
        src: "https://www3.chosun.ac.kr/sites/chosun/images/bs-symbol1.png",
        sourcePage: "https://www3.chosun.ac.kr/chosun/285/subview.do",
        variant: ""
      },
      "원광대학교": {
        src: "https://image.wku.ac.kr/2024/08/원광대학교-백색로고-2.svg",
        sourcePage: "https://www.wku.ac.kr/",
        variant: "reverse"
      },
      "용인대학교": {
        src: "https://www.yongin.ac.kr/css/yonginUser/images/top_logo.png",
        sourcePage: "https://www.yongin.ac.kr/",
        variant: "reverse"
      },
      "부산외국어대학교": {
        src: "https://www.bufs.ac.kr/data/logo/top_logo_c.png?ver=20260929",
        sourcePage: "https://www.bufs.ac.kr/bbs/board.php?bo_table=aboutbufs",
        variant: ""
      },
      "경남대학교": {
        src: "assets/img/colleges/kyungnam.webp",
        width: 240,
        height: 230,
        variant: ""
      },
      "대전대학교": {
        src: "assets/img/colleges/daejeon.webp",
        width: 200,
        height: 207,
        variant: ""
      },
      "전주대학교": {
        src: "https://jj.ac.kr/_res/jj/jj/img/common/img-logo.svg",
        sourcePage: "https://jj.ac.kr/jj/introduction/ui-color.do",
        variant: ""
      }
    }
  },

  /* ---------------- 실습환경 (조성 계획 · 예시 이미지) ---------------- */
  facilities: [
    {
      icon: "ai",
      name: "AI비즈니스실",
      tourRoom: "AI비즈니스실",   // 픽셀 학교 투어에서 이 이름의 공간으로 바로 이동
      image: {
        src: "assets/img/facilities/ai-business.webp?v=2",
        width: 1200,
        height: 900,
        alt: "AI비즈니스실 조성 예시 이미지 - 다양한 업무 화면의 실습석과 환율 전광판이 있는 창구"
      },
      imageLabel: "조성 예시 이미지",
      target: "AI핀테크과·전체 학과",
      text: "회계·데이터·문서 업무를\n디지털 도구로 실습할 공간입니다.",
      status: "2027년 여름방학 중 완공 목표"
    },
    {
      icon: "bakery",
      name: "조리제빵실",
      tourRoom: "조리제빵실",   // 픽셀 학교 투어에서 이 이름의 공간으로 바로 이동
      image: {
        src: "assets/img/facilities/bakery-lab.webp",
        width: 1200,
        height: 900,
        alt: "조리제빵실 조성 예시 이미지 - 아일랜드형 실습대와 제빵 설비"
      },
      imageLabel: "조성 예시 이미지",
      target: "카페비즈과",
      text: "조리·제과제빵의 기초부터\n제조 과정까지 익힐 공간입니다.",
      status: "2027년 여름방학 중 완공 목표"
    },
    {
      icon: "cafe",
      name: "카페실습실",
      tourRoom: "카페실습실",   // 픽셀 학교 투어에서 이 이름의 공간으로 바로 이동
      image: {
        src: "assets/img/facilities/cafe-lab.webp?v=2",
        width: 1200,
        height: 900,
        alt: "카페실습실 조성 예시 이미지 - 에스프레소 머신과 드립 장비 등 다양한 기자재를 갖춘 바와 매장 좌석"
      },
      imageLabel: "조성 예시 이미지",
      target: "카페비즈과",
      text: "커피·음료 제조와\n디지털 매장 운영을 배울 공간입니다.",
      status: "2027년 여름방학 중 완공 목표"
    }
  ],

  /* ---------------- 자주 묻는 질문 ----------------
   * {date} {venue} {year} 는 설명회 정보로 자동 치환됩니다.
   * briefingDependent: true 인 질문은 설명회가 끝나면 aAfter 로 바뀌고, aAfter 가 null 이면 숨겨집니다. */
  faq: [
    // 특별전형 오해 바로잡기 (입학홍보부 안내 내용, 원서접수 시기라 맨 위에 둠)
    {
      group: "특별전형",
      q: "특별전형 서류와 면접, 어렵지 않나요?",
      a: "어렵지 않습니다.\n취업계획서·자기소개서와 면접은 잘 쓴 글이나 말솜씨를 보는 것이 아니라, 학생이 우리 학교에서 무엇을 배우고 싶은지를 확인하는 과정입니다.\n면접도 1차 합격자를 대상으로 기본적인 질문 위주로 진행합니다.\n작성이 어려운 학생은 학교로 문의하면 상담해 드립니다."
    },
    {
      group: "특별전형",
      q: "'취업희망'으로 지원하면 꼭 취업해야 하나요?",
      a: "아닙니다. '취업희망'은 취업이 의무라는 뜻이 아닙니다.\n지금 직업을 정하지 않아도 되고, 관련 분야에 관심과 의지가 있으면 충분합니다.\n졸업 후 진학을 원하는 학생도 진학할 수 있습니다."
    },
    {
      group: "특별전형",
      q: "내신 때문에 망설여지는데, 특별전형에 지원해도 될까요?",
      a: "내신 때문에 망설이는 학생일수록 특별전형이 맞을 수 있습니다.\n{year}학년도에는 전체 120명 중 72명을 특별전형으로 모집합니다.\n지원이 고민되면 입학 상담(전화·카톡)으로 편하게 물어보세요."
    },
    {"group":"학교 선택","q":"군산에서 고등학교를 고를 때 무엇을 살펴보면 좋나요?","a":"학교 추천을 참고하면서 자신의 관심 분야, 학과별 수업, 취업·진학 경로, 통학 여건을 함께 살펴보세요.\n군산여상에서는 경영·마케팅·금융·카페 분야의 네 학과를 비교할 수 있습니다.\n이 페이지의 학과 소개와 3년 로드맵을 확인하고, 입학 상담에서 자신에게 맞는 진로를 알아보세요."},
    {
      group: "학과와 수업",
      q: "AI나 코딩이 처음이어도 괜찮나요?",
      a: "전공 기초부터 AI 활용까지 차근차근 배웁니다.\n학과별 수업에서 AI를 업무에 활용하도록 준비하고 있습니다.\n컴퓨터 프로그램 개발보다 AI를 실무에 활용하는 인재 양성에 중점을 둡니다."
    },
    {
      group: "학과와 수업",
      q: "AI 중점학년은 무엇인가요?",
      a: "2학년 한 해 동안 AI를 수업·과제·프로젝트에 활용하는 프로그램입니다.\n학기 중 ChatGPT 구독과 AI-POT·AICE 취득 지원을 추진할 예정입니다."
    },
    {
      group: "학과와 수업",
      q: "ERP비즈니스과와 AI핀테크과의 차이는?",
      a: "ERP비즈니스과는 회계·인사·물류·사무를 폭넓게 배웁니다.\nAI핀테크과는 회계에 금융·증권·보험·디지털 금융을 더해 배웁니다."
    },
    {
      group: "학과와 수업",
      q: "AI마케팅과에서는 무엇을 배우나요?",
      a: "이미지·영상 제작뿐 아니라 마케팅 기획, 고객관리, SNS·온라인 판매를 배웁니다.\n데이터로 홍보 효과를 살펴보는 방법도 익힙니다."
    },
    {
      group: "학과와 수업",
      q: "카페비즈과는 제빵·커피만 배우나요?",
      a: "아니요. 조리·제과제빵·음료 제조 기술과 함께 마케팅과 광고, 푸드 콘텐츠·SNS 마케팅 등 상업 과목을 배웁니다.\n베이커리·카페 현장과 외식·식품기업의 마케팅·운영지원 분야로 진로를 넓힐 수 있으며, 융합과목 선택과 관련 자격 준비로 사무·경영지원 분야까지 확장할 수 있습니다."
    },
    {"group":"진로와 실적","q":"군산에서 취업을 준비하려는 학생은 무엇을 배울 수 있나요?","a":"군산여상은 학과별 전공 수업과 실습, 자격증 준비, 취업·진학 상담으로 진로 준비를 돕습니다.\n회계·사무, 마케팅·콘텐츠, 금융, 제과제빵·카페 등 관심 분야에 맞춰 학과별 수업과 진로를 살펴보세요."},
    {
      group: "진로와 실적",
      q: "대학 진학도 준비할 수 있나요?",
      a: "네. 희망에 맞춰 취업과 진학을 함께 준비합니다.\n실제로 많은 선배들이 취업뿐 아니라 대학 진학을 선택합니다."
    },
    {
      group: "진로와 실적",
      q: "공채반과 공무원반은 언제 나뉘나요?",
      a: "1학년에는 플래닝코칭반에서 두 진로의 기초를 함께 준비합니다.\n2학년부터 희망과 선발 기준에 따라 공채반·공무원반으로 나누어 준비합니다."
    },
    {
      group: "진로와 실적",
      q: "취업 후에도 대학에 갈 수 있나요?",
      a: "네. 산업체 재직 경력 3년 이상 등 지원 자격을 갖춘 재직자는\n재직자 특별전형으로 대학 진학에 도전할 수 있습니다.\n세부 지원 자격과 선발 방법은 대학별 해당 연도 모집요강을 확인해 주세요."
    },
    {
      group: "진로와 실적",
      q: "취업·진학 사례는 새 학과의 실적인가요?",
      a: "학교 전체 졸업생의 사례입니다.\n2027학년도 개편 학과의 실적은 아닙니다."
    },
    {
      group: "지원과 시설",
      q: "장학금·지원금은 모두 같은가요?",
      a: "지원 대상·금액·기간은 사업마다 다릅니다.\n자세한 기준은 입학 상담으로 확인해 주세요."
    },
    {
      group: "지원과 시설",
      q: "방과후 수업은 무료인가요?",
      a: "네. 현재 모든 방과후 수업을 무료로 운영하고 있습니다."
    },
    {
      group: "지원과 시설",
      q: "새 실습실은 언제 사용할 수 있나요?",
      a: "2027년 여름방학 중 완공이 목표이며, 일정은 늦춰질 수 있습니다.\n완공 시기에 맞춰 교육과정을 유연하게 편성하고,\n필요한 수업을 빠짐없이 이수할 수 있도록 운영할 예정입니다."
    },
    {
      group: "입학 안내",
      q: "입학설명회는 언제, 어디서 하나요?",
      briefingDependent: true,
      a: "{date}\n{venue}에서 중3 학생과 학부모님을 대상으로 안내·상담을 진행합니다.",
      aAfter: "{year}학년도 설명회 일정({date})은 지났습니다.\n입학과 학과에 관한 문의는 전화 상담을 이용해 주세요."
    },
    {
      group: "입학 안내",
      q: "설명회 신청이 입학원서 접수인가요?",
      briefingDependent: true,
      a: "아닙니다. 설명회 사전등록은 행사 참여 신청입니다.\n입학원서는 정해진 원서접수 기간에 별도로 제출해야 합니다.",
      aAfter: null
    },
    {
      group: "입학 안내",
      q: "지원 기준과 방법은 어디서 보나요?",
      a: "모집인원과 원서접수 기간은 이 페이지의 입학 안내에서 확인할 수 있습니다.\n지원 자격·제출서류는 공식 모집요강이나 전화 상담으로 확인해 주세요."
    }
  ],

  /* ---------------- 현 고3 취업·진로 현황 (취업·진학 영역 맨 위에 표시) ----------------
   * 결과가 바뀌면 숫자와 updatedAt 을 함께 고치세요. 공개하지 않으려면 이 항목 전체를 null 로 두세요. */
  currentSeniors: {
    title: "현 고3 취업·진로 현황",
    cohort: "2026년 고3 · 2027년 졸업예정",
    updatedAt: "2026-12-28",
    // 최종 합격 카드 (맨 앞줄, 위에서부터 순서대로 표시). tone: "army"·"airforce" 는 카드 윗선 색
    finals: [
      {
        name: "하나마이크론",
        count: 6,
        logo: {
          src: "assets/img/employers/hanamicron.webp",
          width: 203,
          height: 120,
          alt: "하나마이크론 로고"
        }
      },
      {
        name: "SFA반도체",
        count: 3,
        logo: {
          src: "assets/img/employers/sfa.webp",
          width: 330,
          height: 77,
          alt: "SFA반도체 로고"
        }
      },
      {
        name: "육군 부사관",
        tone: "army",
        count: 4,
        logo: {
          src: "assets/img/employers/army-supplied.jpeg",
          layout: "army-aligned",
          width: 1536,
          height: 1521,
          alt: "대한민국 육군",
          sourceNote: "사용자 제공 대한민국육군 로고 원본"
        }
      },
      {
        name: "공군 부사관",
        tone: "airforce",
        count: 1,
        logo: {
          src: "https://upload.wikimedia.org/wikipedia/commons/f/f7/Emblem_of_the_Republic_of_Korea_Air_Force.svg",
          width: 512,
          height: 386,
          alt: "대한민국 공군 상징",
          sourcePage: "https://commons.wikimedia.org/wiki/File:Emblem_of_the_Republic_of_Korea_Air_Force.svg"
        }
      }
    ],
    // 지원 → 1차 합격 카드 (최종 합격 다음 줄, 위에서부터 순서대로 표시). 최종 결과가 나오면 finalPassed 와 show 를 설정하세요.
    examNote: "최종 결과 발표 전", // 1차 합격 카드 아래 작은 안내 (필요 없으면 null)
    exams: [
      {
        name: "지역인재 9급 공무원",
        short: "9급", // 첫 화면 숫자 카드에 쓰는 짧은 이름
        applied: 4,
        firstStagePassed: 3,
        finalPassed: 2,
        show: "final",
        detail: "관세직 · 세무직",
        streak: "9년 연속 합격",
        logo: {
          src: "assets/img/employers/gov-emblem.webp",
          width: 80,
          height: 84,
          alt: "대한민국 정부 상징",
          sourceNote: "기존 학교 제공 취업자료의 정부 상징 부분"
        }
      },
      {
        name: "한국철도공사",
        short: "코레일", // 첫 화면 숫자 카드에 쓰는 짧은 이름
        applied: 3,
        firstStagePassed: 2,
        finalPassed: 1, // 최종 결과가 나오면 입력 (있으면 '최종 결과 발표 전' 대신 최종 합격 인원 표시)
        show: "final", // 최종 합격 표시 방식: "final" = 최종 합격 인원만, "pass-final" = 1차 합격 → 최종 합격, 빈칸 = 지원 → 1차 → 최종
        streak: "3년 연속 합격",
        logo: {
          src: "assets/img/employers/korail.webp",
          width: 265,
          height: 117,
          alt: "코레일 로고"
        }
      }
    ],
    note: null // 카드 아래 짧은 안내가 필요하면 문구 입력
  }
};
