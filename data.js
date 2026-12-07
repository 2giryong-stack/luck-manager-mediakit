/* ============================================================
   복대리 탐방 (BOKDAERI MEDIA) — 미디어킷 2026 데이터
   ------------------------------------------------------------
   이 파일의 값만 수정하면 페이지의 모든 수치·차트·카드가 바뀝니다.
   · 숫자(value)는 카운트업 애니메이션에 쓰이는 실제 값입니다.
   · approx: true 인 항목은 화면에 "약"이 자동으로 붙습니다.
   · 비어 있는 값("")과 null 은 화면에서 해당 요소가 숨겨집니다.
   ============================================================ */

window.MEDIAKIT = {
  /* ---------- 기본 정보 ---------- */
  meta: {
    brandKo: "복대리 탐방",
    brandEn: "BOKDAERI MEDIA",
    handle: "@luck__manager",
    label: "MEDIA KIT 2026",
    asOf: "2026.12.07",
    source: "Instagram Insights"
  },

  /* ---------- 01. HERO ---------- */
  hero: {
    kicker: "최근 6개월간 누적 조회수",
    total: { approx: true, value: 1530, decimals: 0, wan: "만", suffix: "회 달성" },
    subcopy: "트렌드를 발견하고, 브랜드와 소비자를 연결합니다.",
    intro:
      "복대리 탐방은 팝업스토어, 전시, 브랜드 캠페인 및 라이프스타일 트렌드를 소개하는 SNS 전문 미디어입니다. 릴스와 카드뉴스를 통해 브랜드의 새로운 소식을 전달하고, 소비자의 관심과 방문을 유도하는 콘텐츠를 제작합니다.",
    ctas: [
      { label: "광고 협업 문의", href: "#contact", style: "solid" },
      { label: "콘텐츠 포트폴리오", href: "#portfolio", style: "ghost" }
    ]
  },

  /* ---------- 02. CHANNEL PERFORMANCE ---------- */
  performance: {
    label: "CHANNEL PERFORMANCE",
    kicker: "채널 영향력",
    title: "데이터로 증명하는 미디어 영향력",
    metrics: [
      {
        label: "최근 6개월 누적 조회수",
        approx: true,
        value: 1530,
        decimals: 0,
        unit: "만 회",
        level: "primary",
        note: "2026.06.11 – 2026.12.07"
      },
      {
        label: "월평균 조회수",
        approx: true,
        value: 255,
        decimals: 0,
        unit: "만 회",
        level: "primary",
        note: "최근 6개월 기준"
      },
      {
        label: "최근 90일 조회수",
        approx: false,
        value: 760.9,
        decimals: 1,
        unit: "만 회",
        level: "sub"
      },
      {
        label: "최근 90일 도달 계정",
        approx: false,
        value: 349.8,
        decimals: 1,
        unit: "만",
        level: "sub"
      },
      {
        label: "인스타그램 팔로워",
        approx: false,
        value: 10008,
        decimals: 0,
        unit: "명",
        level: "sub",
        badge: "10K+"
      }
    ],
    footnote:
      "최근 6개월: 2026.06.11~2026.12.07 (180일) · 최근 90일: 2026.09.09~2026.12.07 · 출처: Instagram Insights · 기준일: 2026.12.07"
  },

  /* ---------- 03. AUDIENCE INSIGHT ---------- */
  audience: {
    label: "AUDIENCE INSIGHT",
    kicker: "소비자 타깃 분석",
    title: "서울 중심의 2030 소비자에게 도달하는 미디어",
    ageHighlights: [
      { label: "핵심 소비자 연령층", value: "25~34세" },
      { label: "주요 콘텐츠 반응 연령층", value: "18~34세" }
    ],
    gender: {
      title: "성별 분포",
      caption: "팔로워 · 콘텐츠 반응 · 콘텐츠 도달 비교",
      rows: [
        { label: "팔로워", female: 57, male: 43 },
        { label: "콘텐츠 반응 이용자", female: 58, male: 42 },
        { label: "콘텐츠 도달 이용자", female: 52, male: 48 }
      ]
    },
    region: {
      title: "지역 분포",
      caption: "주요 지역 기준 · 서울 강조",
      groups: [
        {
          label: "팔로워 주요 지역",
          rows: [
            { name: "서울", value: 52.2, key: true },
            { name: "인천", value: 4.0 },
            { name: "화성", value: 2.0 },
            { name: "기타", value: 41.8, rest: true }
          ]
        },
        {
          label: "콘텐츠 반응 이용자 주요 지역",
          rows: [
            { name: "서울", value: 33.2, key: true },
            { name: "인천", value: 7.3 },
            { name: "부산", value: 3.9 },
            { name: "기타", value: 55.6, rest: true }
          ]
        },
        {
          label: "콘텐츠 도달 이용자 주요 지역",
          rows: [
            { name: "서울", value: 31.0, key: true },
            { name: "인천", value: 6.8 },
            { name: "부산", value: 4.7 },
            { name: "기타", value: 57.5, rest: true }
          ]
        }
      ]
    },
    note: "팝업스토어·오프라인 행사 홍보에 적합한 서울 중심의 2030 타깃입니다."
  },

  /* ---------- 04. CONTENT PERFORMANCE ---------- */
  content: {
    label: "CONTENT PERFORMANCE",
    kicker: "콘텐츠 경쟁력",
    title: "릴스와 카드뉴스를 활용한 멀티포맷 미디어",
    views: {
      /* 집계 기간이 확정되면 아래 period에 입력하세요. 비어 있으면 화면에 표시되지 않습니다. */
      period: "",
      totalLabel: "합계",
      totalDisplay: "약 250만 회",
      items: [
        { key: "reels", label: "릴스", value: 150, share: 60, display: "약 150만 회" },
        { key: "cardnews", label: "카드뉴스", value: 100, share: 40, display: "약 100만 회" }
      ]
    },
    formats: [
      {
        key: "reels",
        en: "REELS",
        ko: "현장 경험을 전달하는 숏폼 콘텐츠",
        ratio: "9:16",
        bullets: [
          "현장을 직접 방문해 촬영·편집까지 진행",
          "9:16 세로형 숏폼 포맷",
          "공간·체험·분위기를 담은 현장감 중심 구성",
          "저장과 공유를 유도하는 첫 장면 설계"
        ],
        image: "",
        imageAlt: "릴스 콘텐츠 이미지"
      },
      {
        key: "cardnews",
        en: "CARD NEWS",
        ko: "브랜드 소식을 전달하는 정보형 콘텐츠",
        ratio: "4:5",
        bullets: [
          "4:5 카드뉴스 포맷",
          "브랜드·팝업 정보를 한눈에 정리",
          "오픈 일정·위치·혜택 등 핵심 정보 전달",
          "피드와 스토리에 동시 노출"
        ],
        image: "",
        imageAlt: "카드뉴스 콘텐츠 이미지"
      }
    ]
  },

  /* ---------- 05. BRAND PARTNERS ---------- */
  partners: {
    label: "BRAND PARTNERS",
    kicker: "브랜드 협업 레퍼런스",
    title: "다양한 브랜드와 함께합니다.",
    /* 배지 구분: type: "press"(일반 취재) | "paid"(유료 광고 협업) | "" */
    badges: [
      { key: "press", label: "일반 취재" },
      { key: "paid", label: "유료 광고 협업" }
    ],
    emptySlots: 8,
    emptySlotLabel: "BRAND LOGO",
    note: "브랜드 로고와 협업 내역은 확정된 자료 순으로 업데이트됩니다.",
    /* 브랜드를 추가할 때 아래 배열에 항목을 넣으면 슬롯이 자동으로 채워집니다.
       { name: "브랜드명", logo: "images/brand-logo.png", type: "paid" } */
    brands: []
  },

  /* ---------- 06. CAMPAIGN CASE STUDY ----------
     실제 성과 데이터가 등록되기 전까지는 enabled: false 로 두어
     공개 화면에서 섹션 전체가 보이지 않습니다.
     사례를 등록하려면 enabled: true 로 바꾸고 items 를 채우세요.
     사례 예시:
     {
       brand: "브랜드명",
       campaign: "캠페인명",
       thumb: "images/case-01.jpg",        // 실제 콘텐츠 이미지
       objective: "광고 캠페인 목적",
       work: "콘텐츠 기획 및 진행 방식",
       metrics: { views: null, reach: null, saves: null, shares: null },  // 확인된 값만 입력
       other: "기타 주요 성과",             // 비우면 숨김
       collectedAt: "2026.00.00",          // 성과 집계 기준일
       link: "https://www.instagram.com/p/..."  // 실제 콘텐츠 링크
     }
     ------------------------------------------------------------ */
  caseStudies: {
    enabled: false,
    label: "CAMPAIGN CASE STUDY",
    kicker: "광고 캠페인 성공 사례",
    title: "브랜드 캠페인은 이렇게 성과로 이어집니다.",
    note: "확인된 캠페인 성과가 정리되는 대로 순차 공개됩니다.",
    items: []
  },

  /* ---------- 07. CONTENT PORTFOLIO ---------- */
  portfolio: {
    label: "CONTENT PORTFOLIO",
    kicker: "콘텐츠 포트폴리오",
    title: "트렌드를 콘텐츠로 만듭니다.",

    /* 업종 카테고리 — key 는 URL(?cat=key)에, label 은 화면과 콘텐츠에 씁니다.
       배열에서 항목을 추가·수정·삭제하면 필터가 그대로 따라갑니다. */
    categories: [
      { key: "character-ip", label: "캐릭터·IP" },
      { key: "fashion", label: "패션·라이프스타일" },
      { key: "beauty", label: "뷰티·코스메틱" },
      { key: "fnb", label: "F&B" },
      { key: "game", label: "게임·이스포츠" },
      { key: "exhibition", label: "전시·문화" },
      { key: "travel", label: "여행·레저" },
      { key: "retail", label: "유통·테크" }
    ],

    /* 콘텐츠 형식 필터 */
    typeFilters: [
      { key: "all", label: "전체" },
      { key: "reels", label: "릴스" },
      { key: "cardnews", label: "카드뉴스" }
    ],

    /* 정렬 옵션 */
    sorts: [
      { key: "recommended", label: "대표 추천순(상단 고정 우선)" },
      { key: "views", label: "조회수 높은 순" },
      { key: "latest", label: "최신 콘텐츠 순" }
    ],

    paidFilterLabel: "유료 광고 협업",
    copyLabel: "현재 필터 URL 복사",
    copiedLabel: "URL 복사됨",
    resetLabel: "필터 초기화",

    note: "썸네일 · 조회수 · 게시물 링크와 콘텐츠 형식은 실제 콘텐츠 연동 후 표시됩니다.",
    emptyNote: "선택한 조건에 해당하는 콘텐츠가 준비 중입니다.",

    /* 상세 모달 성과 지표 — 순서와 표시 이름·단위를 여기서 관리합니다.
       visibleMetrics 에서 key 를 빼면 그 지표는 모달에서 숨겨집니다. */
    metricDefs: [
      { key: "views", label: "조회수", unit: "회", compact: true },
      { key: "reach", label: "도달 계정", unit: "명", compact: true },
      { key: "likes", label: "좋아요", unit: "개", compact: true },
      { key: "comments", label: "댓글", unit: "개", compact: true },
      { key: "saves", label: "저장", unit: "개", compact: true },
      { key: "shares", label: "공유", unit: "개", compact: true },
      { key: "nonFollowerPct", label: "비팔로워 조회 비중", unit: "%", compact: false, percent: true }
    ],
    visibleMetrics: ["views", "reach", "likes", "comments", "saves", "shares", "nonFollowerPct"],

    /* 상세 모달 상단 고정 안내 문구(모든 상세 값이 비어 있을 때) */
    emptyDetailNote: "상세 성과 데이터 연동 예정",
    emptyDetailDesc: "콘텐츠별 조회수·도달·저장 등 성과 지표가 정리되는 대로 업데이트됩니다.",

    /* type: "reels" | "cardnews" | "" (미지정)
       categories: 업종 카테고리 label 배열 (복수 지정 가능)
       collab: "paid" | "press" | "" (확인된 경우에만 입력)
       priority: 숫자가 클수록 먼저 노출 (대표 추천순)
       thumb: "images/파일명.jpg" · link: 게시물 URL
       publishedAt: "2026-11-07" · collectedAt: "2026.12.07"
       objective: 캠페인 목적 · work: 제작 및 진행 내용
       metrics: 확인된 성과만 숫자로 입력, 모르는 값은 null */
    items: [
      {
        title: "알리익스프레스 팝업스토어",
        type: "",
        categories: ["유통·테크"],
        collab: "",
        priority: 11,
        thumb: "",
        link: "",
        publishedAt: "",
        collectedAt: "",
        objective: "",
        work: "",
        metrics: { views: null, reach: null, likes: null, comments: null, saves: null, shares: null, nonFollowerPct: null }
      },
      {
        title: "T1 팝업스토어",
        type: "",
        categories: ["게임·이스포츠"],
        collab: "",
        priority: 10,
        thumb: "",
        link: "",
        publishedAt: "",
        collectedAt: "",
        objective: "",
        work: "",
        metrics: { views: null, reach: null, likes: null, comments: null, saves: null, shares: null, nonFollowerPct: null }
      },
      {
        title: "캐리비안 베이 × 먼작귀",
        type: "",
        categories: ["캐릭터·IP", "여행·레저"],
        collab: "",
        priority: 9,
        thumb: "",
        link: "",
        publishedAt: "",
        collectedAt: "",
        objective: "",
        work: "",
        metrics: { views: null, reach: null, likes: null, comments: null, saves: null, shares: null, nonFollowerPct: null }
      },
      {
        title: "미니소 × 치이카와",
        type: "",
        categories: ["캐릭터·IP", "패션·라이프스타일"],
        collab: "",
        priority: 8,
        thumb: "",
        link: "",
        publishedAt: "",
        collectedAt: "",
        objective: "",
        work: "",
        metrics: { views: null, reach: null, likes: null, comments: null, saves: null, shares: null, nonFollowerPct: null }
      },
      {
        title: "데님 티어스 도산 팝업",
        type: "",
        categories: ["뷰티·코스메틱", "패션·라이프스타일"],
        collab: "",
        priority: 7,
        thumb: "",
        link: "",
        publishedAt: "",
        collectedAt: "",
        objective: "",
        work: "",
        metrics: { views: null, reach: null, likes: null, comments: null, saves: null, shares: null, nonFollowerPct: null }
      },
      {
        title: "산리오 팝업스토어",
        type: "",
        categories: ["캐릭터·IP"],
        collab: "",
        priority: 6,
        thumb: "",
        link: "",
        publishedAt: "",
        collectedAt: "",
        objective: "",
        work: "",
        metrics: { views: null, reach: null, likes: null, comments: null, saves: null, shares: null, nonFollowerPct: null }
      },
      {
        title: "스파오 × 나루토",
        type: "",
        categories: ["패션·라이프스타일", "캐릭터·IP"],
        collab: "",
        priority: 5,
        thumb: "",
        link: "",
        publishedAt: "",
        collectedAt: "",
        objective: "",
        work: "",
        metrics: { views: null, reach: null, likes: null, comments: null, saves: null, shares: null, nonFollowerPct: null }
      },
      {
        title: "진격의 거인 팝업스토어",
        type: "",
        categories: ["캐릭터·IP", "전시·문화"],
        collab: "",
        priority: 4,
        thumb: "",
        link: "",
        publishedAt: "",
        collectedAt: "",
        objective: "",
        work: "",
        metrics: { views: null, reach: null, likes: null, comments: null, saves: null, shares: null, nonFollowerPct: null }
      },
      {
        title: "짱구 베이커리",
        type: "",
        categories: ["캐릭터·IP", "F&B"],
        collab: "",
        priority: 3,
        thumb: "",
        link: "",
        publishedAt: "",
        collectedAt: "",
        objective: "",
        work: "",
        metrics: { views: null, reach: null, likes: null, comments: null, saves: null, shares: null, nonFollowerPct: null }
      },
      {
        title: "카카오프렌즈 × 미키",
        type: "",
        categories: ["캐릭터·IP"],
        collab: "",
        priority: 2,
        thumb: "",
        link: "",
        publishedAt: "",
        collectedAt: "",
        objective: "",
        work: "",
        metrics: { views: null, reach: null, likes: null, comments: null, saves: null, shares: null, nonFollowerPct: null }
      },
      {
        title: "팀홀튼",
        type: "",
        categories: ["F&B"],
        collab: "",
        priority: 1,
        thumb: "",
        link: "",
        publishedAt: "",
        collectedAt: "",
        objective: "",
        work: "",
        metrics: { views: null, reach: null, likes: null, comments: null, saves: null, shares: null, nonFollowerPct: null }
      }
    ]
  },

  /* ---------- 08. ADVERTISING SERVICE ---------- */
  service: {
    label: "ADVERTISING SERVICE",
    kicker: "광고 협업 상품",
    title: "브랜드의 캠페인에 맞춘 콘텐츠 솔루션",
    plans: [
      {
        no: "01",
        en: "CARD NEWS",
        ko: "사전 홍보형 카드뉴스",
        desc: "오픈 전, 브랜드의 소식과 방문 포인트를 정리해 전달합니다.",
        bullets: [
          "팝업·행사 오픈 전 사전 홍보",
          "4:5 카드뉴스 제작",
          "인스타그램 피드 업로드",
          "스토리 공유 포함"
        ]
      },
      {
        no: "02",
        en: "REELS",
        ko: "현장 방문형 릴스",
        desc: "현장을 직접 방문해 공간과 경험을 영상으로 담아냅니다.",
        bullets: [
          "현장 방문 후 촬영·편집",
          "9:16 세로형 릴스 제작",
          "현장 분위기·체험 중심 구성",
          "인스타그램 피드 업로드 및 스토리 공유"
        ]
      },
      {
        no: "03",
        en: "INTEGRATED CAMPAIGN",
        ko: "릴스 + 카드뉴스 통합 홍보",
        desc: "사전 홍보와 현장 콘텐츠를 하나의 캠페인으로 운영합니다.",
        bullets: [
          "사전 카드뉴스 + 현장 릴스 2종 제작",
          "캠페인 일정에 맞춘 순차 발행",
          "인스타그램 피드·스토리 노출",
          "통합 콘텐츠 기획 및 운영"
        ]
      }
    ],
    note: "광고 단가와 일정은 협업 범위에 따라 별도로 안내드립니다.",
    ctaLabel: "협업 문의하기",
    extras: {
      title: "추가 협업 옵션",
      items: [
        { title: "장기 및 정기 콘텐츠 협업", desc: "월 단위로 이어지는 지속 발행" },
        { title: "광고대행사 맞춤형 협업", desc: "대행사 프로세스에 맞춘 진행" },
        { title: "인스타그램 스토리 홍보", desc: "피드 콘텐츠와 함께 스토리 노출" },
        { title: "콘텐츠 2차 활용", desc: "브랜드 채널·광고 소재로 활용" },
        { title: "원본 영상 제공", desc: "편집 전 원본 소스 제공" },
        { title: "파트너십 광고", desc: "장기 파트너 관계 기반 협업" }
      ]
    }
  },

  /* ---------- 09. CONTACT ---------- */
  contact: {
    label: "CONTACT",
    kicker: "광고 협업 문의",
    headline: "브랜드의 새로운 소식, 복대리\u00A0탐방과 함께 전달하세요.",
    body: "팝업스토어, 전시, 브랜드 캠페인, 신제품 출시 등 다양한 콘텐츠 협업을 제안받고 있습니다.",
    infoTitle: "채널 정보",
    info: [
      { label: "채널명", value: "복대리 탐방", href: "" },
      { label: "Instagram", value: "@luck__manager", href: "https://www.instagram.com/luck__manager/" },
      { label: "E-mail", value: "bbbxks@naver.com", href: "mailto:bbbxks@naver.com" }
    ],
    ctas: [
      { label: "이메일로 광고 협업 문의", href: "mailto:bbbxks@naver.com", style: "solid", icon: "mail" },
      { label: "인스타그램 DM 문의", href: "https://ig.me/m/luck__manager", style: "ghost", icon: "dm" },
      { label: "인스타그램 채널 방문", href: "https://www.instagram.com/luck__manager/", style: "ghost", icon: "instagram" }
    ],
    footerNote: "© 2026 BOKDAERI MEDIA"
  }
};
