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

  /* ---------- 섹션 공개 여부 (기본값) ----------
     업종별 레퍼런스(portfolio)가 브랜드 제작 경험까지 함께 담고 있어
     BRAND PARTNERS 섹션은 기본 비공개입니다. 공개하면 섹션 번호가 자동으로 당겨집니다.
     /admin/ → 미디어킷 설정 → 섹션 공개에서 다시 켤 수 있습니다. */
  sections: {
    performance: true,
    why: true,
    audience: true,
    partners: false,
    portfolio: true,
    cases: true,
    content: true,
    service: true,
    agency: true,
    process: true,
    contact: true
  },

  /* ---------- 01. HERO ---------- */
  hero: {
    followers: { label: "팔로워", display: "1만," },
    kicker: "최근 6개월 누적 조회수",
    total: { approx: true, value: 1530, decimals: 0, wan: "만", suffix: "회 달성" },
    subcopy: "팔로워를 넘어, 새로운 소비자에게 브랜드를 알립니다.",
    /* HERO 보조 한 줄 — 비워 두면 표시하지 않습니다(헤드라인·서브카피와 중복 금지).
       관리자 → 미디어킷 설정 → "한 줄 소개"에서 수정합니다. */
    introLine: "",
    /* HERO 좌측 메시지 — 채널 정체성을 한 줄로 */
    headline: "팝업·전시·브랜드 캠페인을 서울 2030 소비자에게 알리는 미디어",
    specialty: "팝업스토어 · 전시 · 브랜드 캠페인 · 캐릭터 IP",
    /* HERO 우측 KPI 카드 — 실제 집계값만 사용합니다. */
    kpis: [
      { label: "Instagram 팔로워", value: "10K+", note: "@luck__manager" },
      { label: "월평균 조회수", value: "약 255만 회", note: "최근 6개월 기준" },
      { label: "최근 90일 도달 계정", value: "349.8만", note: "팔로워 밖 신규 도달" },
      { label: "서울 팔로워 비중", value: "52.2%", note: "핵심 연령 25~34세" }
    ],
    /* 보조 지표 — 짧은 칩 한 줄 */
    chips: [
      "월평균 약 255만 회",
      "최근 90일 도달 349.8만",
      "서울 팔로워 52.2%",
      "핵심 25~34세"
    ],
    ctas: [
      { label: "광고 협업 문의", href: "#contact", style: "solid" },
      { label: "실제 성과 확인", href: "#performance", style: "ghost" }
    ]
  },

  /* ---------- 02. CHANNEL PERFORMANCE ---------- */
  performance: {
    label: "CHANNEL PERFORMANCE",
    kicker: "채널 영향력",
    title: "팔로워 규모를 넘어서는 콘텐츠 영향력",
    /* 부제는 비웁니다 — 아래 수치 카드가 같은 숫자를 이미 보여 줍니다(01 HERO 와 중복 제거). */
    sub: "",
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
        value: 10,
        decimals: 0,
        unit: "K+",
        level: "sub"
      }
    ],
    footnote:
      "최근 6개월: 2026.06.11~2026.12.07 (180일) · 최근 90일: 2026.09.09~2026.12.07 · 출처: Instagram Insights · 기준일: 2026.12.07",
    /* 02 CHANNEL PERFORMANCE 왼쪽 프로필 카드 — 사진·소개·링크.
       image 를 비우면 사진 자리가 숨겨지고 소개 카드만 표시됩니다. */
    profile: {
      image: "images/channel-profile.jpg",
      imageAlt: "복대리 탐방 채널 운영자 프로필 사진",
      kicker: "MEDIA PROFILE",
      name: "복대리 탐방",
      handle: "@luck__manager",
      /* 역할과 소개는 한 줄로 합칩니다(같은 말 반복 방지). */
      role: "팝업·전시·브랜드 행사 현장을 직접 방문해 카드뉴스·릴스로 소개하는 미디어",
      tags: ["팝업스토어", "전시·문화", "브랜드 캠페인"],
      linkLabel: "인스타그램에서 보기",
      link: "https://www.instagram.com/luck__manager/"
    }
  },

  /* ---------- 03. WHY BOKDAERI ----------
     카드 구성은 이 파일이 기준입니다. 01·02 카드의 수치는 화면을 그릴 때
     D.performance.metrics / D.audience 에서 읽어 바인딩합니다(수치 하드코딩 금지).
     · metric: 성과 지표 이름을 찾는 정규식 (data.js 또는 DB 의 performance.metrics)
     · suffix: 수치 뒤에 붙는 단위 말 (예: "계정")
     · seoul : 타깃 데이터의 '서울' 비중 (audience.region)
     · age   : 핵심 소비자 연령 (audience.ageHighlights[0])
     · text  : 수치 없이 보여 줄 키워드 문장 */
  why: {
    label: "WHY BOKDAERI",
    kicker: "협업해야 하는 이유",
    title: "WHY BOKDAERI MEDIA?",
    /* 부제는 카드가 대신합니다 — 섹션 머리에는 라벨·제목만 둡니다. */
    sub: "",
    items: [
      {
        no: "01",
        title: "콘텐츠 확산력",
        points: [
          { k: "월평균 조회수", metric: "^월평균" },
          { k: "최근 90일 도달", metric: "90일.*도달", suffix: "계정" }
        ]
      },
      {
        no: "02",
        title: "핵심 소비자 타깃",
        points: [
          { k: "서울 팔로워 비중", seoul: true },
          { k: "핵심 소비자 연령", age: true }
        ]
      },
      {
        no: "03",
        title: "콘텐츠 전문성",
        points: [
          { text: "팝업·전시 특화 미디어" },
          { text: "공간 · 제품 · 체험 중심 콘텐츠" }
        ]
      },
      {
        no: "04",
        title: "단계별 홍보",
        points: [
          { text: "사전 홍보부터 현장까지" },
          { text: "사전 카드뉴스 + 현장 릴스" }
        ]
      }
    ]
  },

  /* ---------- 04. AUDIENCE INSIGHT ---------- */
  audience: {
    label: "AUDIENCE INSIGHT",
    kicker: "소비자 타깃 분석",
    title: "서울 팝업스토어와 브랜드 행사에 적합한 소비자 타깃",
    /* 부제는 한 줄 키워드로만 — 아래 차트가 수치를 설명합니다. */
    sub: "서울 중심 · 팝업과 오프라인 행사 타깃",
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
    /* 하단 안내 문구는 두지 않습니다 — 부제와 같은 말을 반복하고 차트를 가렸습니다. */
    note: ""
  },

  /* ---------- 05. BRAND PARTNERS ---------- */
  partners: {
    label: "BRAND PARTNERS",
    kicker: "브랜드 협업 레퍼런스",
    title: "실제 브랜드 협업으로 증명하는 콘텐츠 제작 경험",
    sub: "일반 취재와 유료 광고 협업을 구분해 표기합니다.",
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

  /* ---------- 06. INDUSTRY PORTFOLIO ---------- */
  portfolio: {
    label: "INDUSTRY PORTFOLIO",
    kicker: "업종별 콘텐츠 레퍼런스",
    title: "업종별 캠페인 레퍼런스와 실제 성과",
    sub: "업종 카테고리로 필터해 원하는 캠페인 레퍼런스를 확인하고, 필터 링크 그대로 광고주·대행사에 공유할 수 있습니다.",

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

    copyLabel: "현재 필터 URL 복사",
    copiedLabel: "URL 복사됨",
    resetLabel: "필터 초기화",

    note: "카드를 클릭하면 상세 성과와 인스타그램 게시물로 이동합니다.",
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
    shareLabel: "이 콘텐츠 링크 복사",
    sharedLabel: "링크 복사됨",

    /* id: 콘텐츠 링크 공유용 주소(?item=id)에 쓰는 고유 값
       type: "reels" | "cardnews" | "" (미지정)
       categories: 업종 카테고리 label 배열 (복수 지정 가능)
       collab: "paid" | "press" | "" (확인된 경우에만 입력)
       priority: 숫자가 클수록 먼저 노출 (대표 추천순)
       thumb: "images/파일명.jpg" · link: 게시물 URL
       publishedAt: "2026-11-07" · collectedAt: "2026.12.07"
       objective: 캠페인 목적 · work: 제작 및 진행 내용
       metrics: 확인된 성과만 숫자로 입력, 모르는 값은 null */
    items: [
      {
        id: "aliexpress-popup",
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
        id: "t1-popup",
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
        id: "caribbean-bay-myeonjakgwi",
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
        id: "miniso-chiikawa",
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
        id: "denim-tears-dosan",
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
        id: "sanrio-popup",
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
        id: "spao-naruto",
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
        id: "attack-on-titan-popup",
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
        id: "jjanggu-bakery",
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
        id: "kakao-friends-mickey",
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
        id: "tim-hortons",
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

  /* ---------- 07. CAMPAIGN CASE STUDY ----------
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
    sub: "확인된 캠페인 성과만 정리해 공개합니다.",
    note: "실제 캠페인 성과가 정리되는 대로 순차 공개됩니다.",
    items: []
  },

  /* ---------- 08. CONTENT PERFORMANCE ----------
     세일즈 개편(rev 2) — 도넛 차트/포맷별 성과 카드를 KPI 3개 + 누적 비율 바로 통합하고,
     포맷 소개 카드(카드뉴스 → 릴스)에 실제 공개 포트폴리오 레퍼런스를 붙입니다.
     · views: 콘텐츠 성과 수치 (합산·릴스·카드뉴스). share 는 비율 바 %.
     · formats[].reference: 붙일 포트폴리오 항목 id(슬러그). 비우면 공개 포트폴리오에서
       해당 포맷 조회수 1위 항목을 자동으로 골라 붙습니다.
     rev: 콘텐츠 성과 영역 버전. DB(content_data)의 rev 가 다르면 이 기본값을 먼저 보여 줍니다. */
  content: {
    rev: 2,
    label: "CONTENT PERFORMANCE",
    kicker: "콘텐츠 경쟁력",
    title: "오픈 전 홍보부터 현장 확산까지",
    sub: "캠페인 단계에 최적화된 콘텐츠로 브랜드 인지도와 방문 수요를 높입니다.",
    views: {
      /* 집계 기간이 확정되면 아래 period에 입력하세요. 비어 있으면 기준일(as_of)을 표시합니다. */
      period: "",
      totalLabel: "콘텐츠 합산 조회수",
      totalDisplay: "약 250만 회",
      note: "Instagram Insights",
      items: [
        { key: "reels", label: "릴스 조회수", shortLabel: "릴스", value: 150, share: 60, display: "약 150만 회" },
        { key: "cardnews", label: "카드뉴스 조회수", shortLabel: "카드뉴스", value: 100, share: 40, display: "약 100만 회" }
      ]
    },
    /* 표시 순서: 카드뉴스 → 릴스 */
    formats: [
      {
        key: "cardnews",
        en: "CARD NEWS",
        phase: "PHASE 01 · 사전 홍보",
        ko: "오픈 전 기대감 및 방문 수요 형성",
        ratio: "4:5",
        bullets: [
          "일정·장소·굿즈·혜택 등 핵심 정보 전달",
          "저장 및 공유를 통한 사전 홍보",
          "브랜드 및 팝업스토어 정보 전달"
        ],
        effect: "브랜드 인지도 확보 · 방문 계획 유도",
        image: "",
        imageAlt: "카드뉴스 콘텐츠 이미지",
        reference: ""
      },
      {
        key: "reels",
        en: "REELS",
        phase: "PHASE 02 · 현장 홍보",
        ko: "현장 경험 전달 및 방문 욕구 자극",
        ratio: "9:16",
        bullets: [
          "직접 방문 촬영 및 숏폼 콘텐츠 제작",
          "공간·체험·상품의 생생한 전달",
          "첫 장면부터 관심을 유도하는 콘텐츠 구성"
        ],
        effect: "신규 고객 도달 · 방문 욕구 자극",
        image: "",
        imageAlt: "릴스 콘텐츠 이미지",
        reference: ""
      }
    ],
    flow: {
      title: "캠페인 단계별 통합 홍보",
      steps: [
        { key: "pre", label: "오픈 전", desc: "카드뉴스를 통한 사전 홍보" },
        { key: "open", label: "오픈 시점", desc: "현장 릴스를 통한 콘텐츠 확산" },
        { key: "run", label: "운영 기간", desc: "스토리 및 추가 노출" }
      ]
    },
    cta: {
      title: "사전 홍보와 현장 홍보를 한 번에",
      desc: "캠페인 목적에 맞는 통합 광고 패키지를 확인해 보세요.",
      label: "광고 패키지 보기",
      href: "#service"
    }
  },

  /* ---------- 09. ADVERTISING SERVICE ----------
     단가를 공개합니다. 실적을 과장하거나 성과를 약속하는 문구는 쓰지 않습니다.
     rev: 단가표 버전. DB(mediakit_channels.service)의 rev 가 다르면
          공개 페이지는 이 기본값(최신 단가표)을 먼저 보여 줍니다.
          /admin/ → 광고 상품 관리 → "기본 상품·단가표 최신화" 로 DB 를 맞춥니다. */
  service: {
    rev: 6,
    label: "ADVERTISING SERVICE",
    kicker: "광고 협업 상품",
    title: "캠페인 목적에 따라 선택하는 광고 솔루션",
    sub: "상품별 단가와 포함 범위를 공개합니다. 필요에 따라 옵션을 더해 조합할 수 있습니다.",
    plans: [
      {
        id: "cardnews",
        no: "01",
        en: "CARD NEWS",
        ko: "사전 홍보형 카드뉴스",
        price: 100000,
        priceNote: "",
        hasReels: false,
        desc: "오픈 전, 브랜드의 소식과 방문 포인트를 정리해 전달합니다.",
        fit: "행사 오픈 전 브랜드 소식을 알리고 싶을 때",
        fitFor: [],
        highlight: "스토리 홍보 1회 기본 포함 (50,000원 상당)",
        recommended: false,
        is_public: true,
        includes: [
          "공식 자료 기반 콘텐츠 기획 및 제작",
          "인스타그램 카드뉴스 업로드 1회",
          "스토리 홍보 1회 기본 포함",
          "팝업스토어 사전 홍보, 신제품 출시, 브랜드 소식 전달"
        ]
      },
      {
        id: "reels",
        no: "02",
        en: "REELS",
        ko: "현장 방문형 릴스",
        price: 200000,
        priceNote: "",
        hasReels: true,
        desc: "현장을 직접 방문해 공간과 경험을 영상으로 담아냅니다.",
        fit: "현장 경험을 보여주고 방문 관심을 높이고 싶을 때",
        fitFor: [],
        highlight: "스토리 홍보 1회 기본 포함 (50,000원 상당)",
        recommended: false,
        is_public: true,
        includes: [
          "현장 방문 및 직접 촬영",
          "콘텐츠 기획 및 영상 편집",
          "인스타그램 릴스 업로드 1회",
          "스토리 홍보 1회 기본 포함"
        ]
      },
      {
        id: "integrated",
        no: "03",
        en: "INTEGRATED CAMPAIGN",
        ko: "통합 홍보 패키지",
        price: 250000,
        priceNote: "",
        hasReels: true,
        /* 개별 구매 기준가 = 카드뉴스 100,000 + 릴스 200,000 (스토리 1회 포함) */
        listPrice: 300000,
        saveAmount: 50000,
        /* 50,000 / 300,000 = 16.67% → 17% (프리미엄 패키지와 같은 표기 형식) */
        discountRate: 17,
        desc: "사전 홍보와 현장 콘텐츠를 하나의 캠페인으로 운영합니다.",
        fit: "오픈 전후로 단계적인 홍보를 진행하고 싶을 때",
        fitFor: [],
        highlight: "개별 상품 진행 대비 50,000원 절감 · 스토리 1회 포함",
        recommended: true,
        badge: "대표 추천",
        is_public: true,
        includes: [
          "카드뉴스 업로드 1회",
          "현장 방문형 릴스 업로드 1회",
          "스토리 홍보 1회 기본 포함",
          "캠페인 일정에 맞춘 단계별 홍보",
          "개별 상품 진행 대비 50,000원 절감"
        ]
      },
      {
        id: "premium",
        no: "04",
        en: "PREMIUM CAMPAIGN",
        ko: "프리미엄 홍보 패키지",
        price: 480000,
        priceNote: "",
        hasReels: true,
        /* 개별 구매 기준가 — 공개 옵션 단가로 그대로 계산됩니다.
           100,000(카드뉴스) + 200,000(현장 릴스 · 스토리 1회 포함) + 50,000(스토리 1회)
           + TYPE A 250,000(자동 DM 50,000 + 상단 고정 14일 200,000)
           = TYPE B 250,000(상단 고정 21일) → 두 유형 모두 600,000원 */
        listPrice: 600000,
        saveAmount: 120000,
        discountRate: 20,
        desc: "카드뉴스·현장 릴스에 스토리와 상단 노출을 더하고, 캠페인 목적에 맞는 홍보 방식을 하나 고르는 집중 패키지입니다.",
        fit: "콘텐츠 제작과 노출을 한 번에 맡기고, 목적에 맞는 전환 설계까지 가져가고 싶을 때",
        fitFor: [],
        highlight: "개별 구매 600,000원 대비 120,000원 절감 (20%)",
        recommended: false,
        tone: "premium",
        is_public: true,
        includes: [
          "카드뉴스 업로드 1회",
          "현장 방문형 릴스 업로드 1회",
          "스토리 홍보 2회",
          "캠페인 일정에 맞춘 단계별 집중 홍보",
          "캠페인 목적에 맞춘 홍보 옵션 1가지"
        ],
        /* 선택형 홍보 옵션 — 관리자에서 문구·기준가를 수정합니다.
           commonOptions: 모든 유형에 공통으로 포함되는 추가 옵션 id
           types[].includesOptions: 그 유형에 포함되는 추가 옵션 id (견적 계산기 중복 과금 잠금)
           types[].pinDays: 포함된 게시물 상단 고정 기간(일)
           types[].platforms: 다채널 확산 아이콘에 쓰는 플랫폼 키 */
        premium: {
          commonTitle: "공통 제공 범위",
          typesTitle: "맞춤형 홍보 옵션 · 택 1",
          typesNote: "동일한 금액으로 캠페인 목적에 맞는 홍보 전략을 선택할 수 있습니다.",
          priceNote: "TYPE A · TYPE B · TYPE C 어느 쪽을 골라도 480,000원",
          breakdownTitle: "개별 구매 기준",
          breakdown: "카드뉴스 100,000 + 현장 릴스 200,000(스토리 1회 포함) + 스토리 1회 50,000 + 유형별 옵션 250,000",
          commonOptions: ["story"],
          types: [
            {
              id: "A",
              tier: "TYPE A",
              short: "전환형",
              name: "고객 전환형",
              isDefault: true,
              is_public: true,
              tagline: "댓글 자동 DM + 상단 고정 14일",
              desc: "콘텐츠를 본 소비자가 키워드 댓글을 남기면 자동 DM으로 예약·구매 링크를 보내고, 상단 고정으로 2주간 전환을 이끕니다.",
              bullets: [
                "댓글 기반 자동 DM 마케팅",
                "게시물 상단 고정 14일"
              ],
              excludes: [],
              fit: "방문·예약·구매 등 고객 행동 전환을 유도하고 싶은 캠페인",
              includesOptions: ["dm", "pin"],
              pinDays: 14,
              platforms: ["instagram"],
              listPrice: 600000,
              saveAmount: 120000,
              discountRate: 20
            },
            {
              id: "B",
              tier: "TYPE B",
              short: "노출형",
              name: "지속 노출형",
              isDefault: false,
              is_public: true,
              tagline: "상단 고정 21일",
              desc: "자동 DM 없이 게시물을 3주간 상단에 고정해, 콘텐츠가 오래 보이도록 합니다.",
              bullets: [
                "게시물 상단 고정 21일"
              ],
              excludes: [
                "댓글 기반 자동 DM 마케팅"
              ],
              fit: "브랜드 인지도 확대 및 장기간 콘텐츠 노출을 원하는 캠페인",
              includesOptions: ["pin"],
              pinDays: 21,
              platforms: ["instagram"],
              listPrice: 600000,
              saveAmount: 120000,
              discountRate: 20
            },
            {
              id: "C",
              tier: "TYPE C",
              short: "확산형",
              name: "다채널 확산형",
              isDefault: false,
              is_public: true,
              tagline: "네이버 클립 · 틱톡 · 유튜브 쇼츠 + 상단 고정 7일",
              desc: "기존 제작된 릴스를 인스타그램·네이버 클립·틱톡·유튜브 쇼츠 4개 플랫폼에 동시 송출해 검색 및 외부 유입을 넓히는 확산형입니다.",
              bullets: [
                "네이버 클립 업로드 1회",
                "틱톡 업로드 1회",
                "유튜브 쇼츠 업로드 1회",
                "게시물 상단 고정 7일"
              ],
              excludes: [],
              fit: "단기 팝업스토어·신제품 출시 등 다양한 플랫폼에서 집중적인 콘텐츠 확산을 원하는 캠페인",
              includesOptions: ["pin", "clip", "tiktok", "shorts"],
              pinDays: 7,
              platforms: ["instagram", "naver", "tiktok", "youtube"],
              listPrice: 600000,
              saveAmount: 120000,
              discountRate: 20
            }
          ]
        }
      }
    ],
    /* 추가 옵션 그룹 — 같은 group 값을 가진 옵션을 공개 페이지에서 한 카드로 묶습니다.
       requiresReels: 릴스가 포함된 상품(릴스 단독·통합·프리미엄)에서만 선택할 수 있습니다. */
    /* collapsed: true — 공개 페이지·견적 계산기에서 '더 보기' 안에 접어 둡니다(기본 접힘). */
    optionGroups: [
      {
        id: "multichannel",
        title: "다채널 콘텐츠 홍보",
        note: "기존 제작된 릴스 영상을 활용하며, 플랫폼별 별도 촬영 및 신규 영상 제작은 포함하지 않습니다. 필요 시 플랫폼에 맞는 기본 영상·문구 조정만 진행합니다.",
        requiresReels: true,
        collapsed: true,
        is_public: true
      }
    ],
    options: [
      {
        id: "story",
        title: "스토리 홍보",
        price: 50000,
        priceNote: "",
        desc: "단독 또는 추가 스토리 홍보 1회",
        is_public: true
      },
      {
        id: "dm",
        title: "댓글 기반 자동 DM 마케팅",
        price: 50000,
        priceNote: "+50,000원",
        desc: "댓글 참여자를 대상으로 예약·구매·행사 정보 및 링크 자동 전달",
        is_public: true
      },
      {
        id: "pin",
        title: "게시물 상단 고정",
        price: null,
        priceNote: "기간별",
        desc: "인스타그램 프로필 상단에 광고 콘텐츠를 고정하여 지속적인 노출 유도 (게시물 1개 기준)",
        /* 21일은 프리미엄 TYPE B(지속 노출형)의 포함 범위와 같은 기간입니다.
           7일 10만·14일 20만·30일 35만 사이에서 일당 단가가 늘어나지 않도록 산정했습니다. */
        periods: [
          { label: "7일", price: 100000 },
          { label: "14일", price: 200000 },
          { label: "21일", price: 250000 },
          { label: "30일", price: 350000 }
        ],
        is_public: true
      },
      {
        id: "clip",
        title: "네이버 클립 업로드",
        price: 50000,
        priceNote: "",
        desc: "기존 제작된 릴스 영상을 활용한 네이버 클립 추가 홍보",
        group: "multichannel",
        platform: "naver",
        is_public: true
      },
      {
        id: "tiktok",
        title: "틱톡 업로드",
        price: 50000,
        priceNote: "",
        desc: "기존 제작된 릴스 영상을 활용한 틱톡 추가 홍보",
        group: "multichannel",
        platform: "tiktok",
        is_public: true
      },
      {
        id: "shorts",
        title: "유튜브 쇼츠 업로드",
        price: 50000,
        priceNote: "",
        desc: "기존 제작된 릴스 영상을 활용한 유튜브 쇼츠 추가 홍보",
        group: "multichannel",
        platform: "youtube",
        is_public: true
      },
      /* collapsed: true — 별도 협의 옵션은 '더 보기' 안에 접어 둡니다.
         (collapsed 값을 비우면 단가 없는 '별도 협의' 옵션이 자동으로 접힙니다.) */
      {
        id: "raw",
        title: "원본 영상 제공",
        price: null,
        priceNote: "별도 협의",
        desc: "편집 전 원본 촬영 소스 제공",
        collapsed: true,
        is_public: true
      },
      {
        id: "clean",
        title: "클린본 제공",
        price: null,
        priceNote: "별도 협의",
        desc: "로고·자막을 제거한 클린 버전 제공",
        collapsed: true,
        is_public: true
      },
      {
        id: "reuse",
        title: "콘텐츠 2차 활용",
        price: null,
        priceNote: "별도 협의",
        desc: "브랜드 채널 및 광고 소재로 활용",
        collapsed: true,
        is_public: true
      },
      {
        id: "partnership",
        title: "파트너십 광고",
        price: null,
        priceNote: "별도 협의",
        desc: "인스타그램 파트너십 광고 집행 권한 제공",
        collapsed: true,
        is_public: true
      },
      {
        id: "travel",
        title: "서울 외 지역 출장",
        price: null,
        priceNote: "별도 협의",
        desc: "지방 팝업·행사 현장 방문",
        collapsed: true,
        is_public: true
      }
    ],
    dm: {
      enabled: true,
      title: "댓글 기반 자동 DM 마케팅",
      price: 50000,
      priceLabel: "+50,000원",
      desc: "콘텐츠를 본 소비자가 키워드 댓글을 남기면, 자동 DM으로 예약·구매 링크를 보냅니다.",
      flow: ["콘텐츠 시청", "키워드 댓글 참여", "자동 DM 발송", "소비자 행동 유도"],
      casesTitle: "주요 활용 사례",
      cases: [
        "팝업스토어 사전 예약 링크",
        "브랜드 공식몰 구매 링크",
        "할인 쿠폰 및 프로모션",
        "전시 및 공연 예매 링크",
        "브랜드 이벤트 참여 안내"
      ],
      note: "기본 상품에 50,000원을 추가해 운영할 수 있습니다. 실제 구매·예약 성과를 약속하지 않으며, 캠페인 조건에 따라 결과가 달라질 수 있습니다."
    },
    agency: {
      title: "광고대행사·정기 협업",
      body: "광고대행사 및 정기 협업 파트너를 위한 별도 협업 창구를 운영합니다. 다건 계약과 장기 협업은 캠페인 규모·일정에 맞춰 별도 견적을 제안드립니다."
    },
    disclaimer: "상기 금액은 기본 광고 단가이며, 캠페인 규모, 제작 난이도, 일정 및 콘텐츠 활용 범위에 따라 최종 견적이 달라질 수 있습니다.",
    estimator: {
      enabled: true,
      title: "예상 견적 계산기",
      sub: "기본 상품과 추가 옵션을 선택하면 예상 금액이 바로 계산됩니다. 게시물 상단 고정은 기간을 고를 수 있습니다.",
      note: "최종 견적은 캠페인 조건 확인 후 확정됩니다."
    },
    note: "표시된 금액은 기본 광고 단가입니다. 일정과 범위는 협의 후 확정됩니다.",
    ctaLabel: "협업 문의하기"
  },

  /* ---------- 09-1. AGENCY PARTNERSHIP (Phase 1) ----------
     대행사 전용 파트너십. 할인율·대행사 단가는 화면에 쓰지 않고
     "별도 협의"로만 안내합니다. /admin/ → 대행사·FAQ 설정에서 수정합니다. */
  agencyPartnership: {
    label: "AGENCY PARTNERSHIP",
    kicker: "대행사 파트너십",
    title: "대행사·마케팅팀을 위한 별도 협업 창구",
    sub: "월 단위 다건 집행과 장기 파트너십은 캠페인 규모와 일정에 맞춰 별도로 견적을 드립니다.",
    items: [
      { title: "월 단위 다건 광고 집행", desc: "여러 브랜드·캠페인을 월 단위로 묶어 집행할 수 있습니다." },
      { title: "장기 파트너십 및 별도 견적", desc: "기간과 건수에 맞춘 별도 견적을 제안드립니다." },
      { title: "광고주 제안용 레퍼런스 제공", desc: "업종·캠페인별 콘텐츠와 성과 자료를 제안서에 활용하실 수 있습니다." },
      { title: "캠페인 일정 사전 협의", desc: "오픈·행사 일정에 맞춰 발행 계획을 미리 조율합니다." },
      { title: "콘텐츠 시안 확인 및 피드백", desc: "업로드 전 시안을 확인하고 수정 범위를 협의합니다." },
      { title: "광고 집행 후 인사이트 제공", desc: "조회·도달·저장·공유 등 집행 결과를 정리해 전달합니다." }
    ],
    ctaLabel: "대행사 전용 협업 문의",
    note: "할인율과 대행사 단가는 캠페인 조건에 따라 별도 협의로 안내드립니다."
  },

  /* ---------- 09-2. COLLABORATION PROCESS (Phase 1) ----------
     7단계 진행 절차는 고정, FAQ 는 /admin/ → 대행사·FAQ 설정에서 수정합니다. */
  process: {
    label: "COLLABORATION PROCESS",
    kicker: "진행 절차",
    title: "문의부터 성과 리포트까지, 7단계로 진행합니다",
    sub: "진행 여부가 확정되지 않아도 견적·일정 문의부터 가능합니다. 실제 계약 금액과 일정은 협의 후 최종 확정됩니다.",
    steps: [
      { no: "01", title: "협업 문의", desc: "브랜드·캠페인과 희망 일정을 남겨 주세요." },
      { no: "02", title: "견적 및 일정 협의", desc: "상품·옵션과 일정을 확인해 견적을 안내합니다." },
      { no: "03", title: "계약 확정", desc: "범위·일정·정산 방식을 협의해 확정합니다." },
      { no: "04", title: "콘텐츠 제작", desc: "공식 자료와 현장 방문으로 콘텐츠를 제작합니다." },
      { no: "05", title: "시안 확인", desc: "업로드 전 시안을 확인하고 수정을 반영합니다." },
      { no: "06", title: "업로드", desc: "협의한 일정에 인스타그램에 업로드합니다." },
      { no: "07", title: "성과 리포트", desc: "집행 후 조회·도달·저장·공유 결과를 정리합니다." }
    ]
  },

  processFaqs: {
    title: "자주 묻는 질문",
    note: "문의 전에 자주 확인하시는 내용을 정리했습니다. 아래에서 답을 찾지 못하셨다면 협업 문의 폼으로 남겨 주세요.",
    items: [
      {
        id: "faq-schedule",
        q: "광고 진행 일정은 어떻게 정하나요?",
        a: "희망 일정은 사전 협의로 조율합니다. 긴급 일정도 가능한 범위에서 조율할 수 있어, 먼저 문의해 주시면 가능한 날짜를 안내드립니다."
      },
      {
        id: "faq-leadtime",
        q: "콘텐츠 제작에 얼마나 걸리나요?",
        a: "평소에는 촬영 당일 업로드를 원칙으로 합니다. 사전 제작이나 검수가 필요한 경우 일정을 미리 협의해 조율합니다."
      },
      {
        id: "faq-revision",
        q: "시안 확인과 수정은 어디까지 가능한가요?",
        a: "업로드 전 시안을 확인하실 수 있고, 단순 변심을 포함해 최대 2회까지 수정할 수 있습니다."
      },
      {
        id: "faq-payment",
        q: "광고비 정산은 어떻게 하나요?",
        a: "정산 방식은 계약 협의 시 개별 안내드립니다."
      },
      {
        id: "faq-period",
        q: "콘텐츠는 얼마나 유지되나요?",
        a: "업로드 후 최소 6개월 유지합니다."
      },
      {
        id: "faq-raw",
        q: "원본 영상도 받을 수 있나요?",
        a: "원본 영상 제공은 추가 옵션으로 별도 협의합니다."
      },
      {
        id: "faq-reuse",
        q: "2차 활용이나 파트너십 광고도 가능한가요?",
        a: "브랜드 채널·광고 소재로의 2차 활용과 파트너십 광고 집행은 추가 옵션으로 별도 협의합니다."
      },
      {
        id: "faq-agency",
        q: "대행사에서 여러 건을 한 번에 진행할 수 있나요?",
        a: "월 단위 다건 집행과 장기 파트너십은 별도 협의로 진행합니다."
      },
      {
        id: "faq-dm",
        q: "댓글 기반 자동 DM도 함께 할 수 있나요?",
        a: "적용 가능한 상품과 조건을 별도 협의합니다. 구매·예약 등 성과를 보장하지는 않습니다."
      }
    ]
  },

  /* ---------- 10. CONTACT ---------- */
  contact: {
    label: "CONTACT",
    kicker: "광고 협업 문의",
    headline: "브랜드의 다음 캠페인, 복대리\u00A0탐방과 함께 준비하세요.",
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
