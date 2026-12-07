/* ============================================================
   복대리 탐방 미디어킷 — 초기 데이터 시드 (2·3단계)
   ------------------------------------------------------------
   schema.sql 실행 후 Supabase SQL Editor 에서 이 파일을 실행하세요.
   · 관리자 페이지 대시보드의 "초기 데이터 DB에 불러오기" 버튼과 같은 결과입니다.
   · 여러 번 실행해도 안전합니다(channel 은 upsert, 콘텐츠는 slug 기준 skip).
   · 값의 원본은 저장소의 data.js 입니다. (광고 단가·옵션 포함)
   · 광고 단가표는 service.rev 3 (상품 4종 · 옵션 8종) 기준입니다.
     운영 중인 DB 에 이 파일을 다시 실행하면 service 가 덮어쓰이므로,
     관리자에서 직접 수정한 단가가 있다면 먼저 JSON 으로 백업하세요.
     (단가표만 맞추려면 /admin/ → 광고 상품 관리 → "기본 상품·단가표 최신화")
   ============================================================ */

insert into public.mediakit_channels
  (channel_slug, name, brand_en, handle, label, as_of, source,
   hero, performance, why, audience, content_data, service, contact,
   categories, sections, admin_settings, is_published, published_at)
values (
  'luck__manager',
  $$복대리 탐방$$, $$BOKDAERI MEDIA$$, $$@luck__manager$$, $$MEDIA KIT 2026$$, $$2026.12.07$$, $$Instagram Insights$$,
  $mk${"followers": {"label": "팔로워", "display": "1만,"}, "kicker": "최근 6개월 누적 조회수", "total": {"approx": true, "value": 1530, "decimals": 0, "wan": "만", "suffix": "회 달성"}, "subcopy": "팔로워를 넘어, 새로운 소비자에게 브랜드를 알립니다.", "intro": "팝업스토어·전시·브랜드 캠페인 전문 SNS 미디어. 오픈 전 사전 홍보부터 현장 방문 콘텐츠까지, 브랜드의 캠페인에 맞춘 콘텐츠를 제작합니다.", "chips": ["월평균 약 255만 회", "최근 90일 도달 349.8만", "서울 팔로워 52.2%", "핵심 25~34세"], "ctas": [{"label": "광고 협업 문의", "href": "#contact", "style": "solid"}, {"label": "실제 성과 확인", "href": "#performance", "style": "ghost"}]}$mk$::jsonb,
  $mk${"label":"CHANNEL PERFORMANCE","kicker":"채널 영향력","title":"팔로워 규모를 넘어서는 콘텐츠 영향력","sub":"최근 6개월 누적 조회수 약 1,530만 회 · 월평균 약 255만 회. 팔로워 규모 이상의 도달을 기록하고 있습니다.","metrics":[{"label":"최근 6개월 누적 조회수","approx":true,"value":1530,"decimals":0,"unit":"만 회","level":"primary","note":"2026.06.11 – 2026.12.07"},{"label":"월평균 조회수","approx":true,"value":255,"decimals":0,"unit":"만 회","level":"primary","note":"최근 6개월 기준"},{"label":"최근 90일 조회수","approx":false,"value":760.9,"decimals":1,"unit":"만 회","level":"sub"},{"label":"최근 90일 도달 계정","approx":false,"value":349.8,"decimals":1,"unit":"만","level":"sub"},{"label":"인스타그램 팔로워","approx":false,"value":10,"decimals":0,"unit":"K+","level":"sub"}],"footnote":"최근 6개월: 2026.06.11~2026.12.07 (180일) · 최근 90일: 2026.09.09~2026.12.07 · 출처: Instagram Insights · 기준일: 2026.12.07"}$mk$::jsonb,
  $mk${"label": "WHY BOKDAERI", "kicker": "협업해야 하는 이유", "title": "WHY BOKDAERI MEDIA?", "sub": "브랜드 캠페인을 맡기기 전에 확인해야 할 네 가지를 정리했습니다.", "items": [{"no": "01", "title": "팔로워를 넘어서는 콘텐츠 확산", "stat": "월평균 약 255만 회 · 90일 도달 349.8만", "desc": "팔로워 약 1만 규모 대비 월평균 약 255만 회 조회를 기록했습니다. 최근 90일 도달 계정 349.8만으로 기존 팔로워 밖의 신규 소비자에게 브랜드를 알릴 수 있습니다."}, {"no": "02", "title": "서울 중심의 소비자 타깃", "stat": "서울 팔로워 52.2% · 핵심 25~34세", "desc": "서울 팔로워 비중 52.2%, 핵심 소비자 연령은 25~34세입니다. 서울 팝업스토어와 오프라인 브랜드 행사 홍보에 적합한 타깃입니다."}, {"no": "03", "title": "팝업스토어·전시 전문 콘텐츠", "stat": "공간 · 제품 · 체험 중심 콘텐츠", "desc": "공간과 제품, 체험 요소를 담고 방문에 필요한 핵심 정보를 함께 전달하는 콘텐츠를 기획·제작합니다."}, {"no": "04", "title": "사전 홍보부터 현장 홍보까지", "stat": "카드뉴스(오픈 전) + 릴스(현장)", "desc": "오픈 전 카드뉴스와 현장 방문 릴스를 하나의 캠페인으로 운영해, 일정에 맞춰 단계적으로 홍보할 수 있습니다."}]}$mk$::jsonb,
  $mk${"label": "AUDIENCE INSIGHT", "kicker": "소비자 타깃 분석", "title": "서울 팝업스토어와 브랜드 행사에 적합한 소비자 타깃", "sub": "서울 중심, 25~34세 핵심 소비자. 팝업과 오프라인 행사에 맞춘 타깃입니다.", "ageHighlights": [{"label": "핵심 소비자 연령층", "value": "25~34세"}, {"label": "주요 콘텐츠 반응 연령층", "value": "18~34세"}], "gender": {"title": "성별 분포", "caption": "팔로워 · 콘텐츠 반응 · 콘텐츠 도달 비교", "rows": [{"label": "팔로워", "female": 57, "male": 43}, {"label": "콘텐츠 반응 이용자", "female": 58, "male": 42}, {"label": "콘텐츠 도달 이용자", "female": 52, "male": 48}]}, "region": {"title": "지역 분포", "caption": "주요 지역 기준 · 서울 강조", "groups": [{"label": "팔로워 주요 지역", "rows": [{"name": "서울", "value": 52.2, "key": true}, {"name": "인천", "value": 4.0}, {"name": "화성", "value": 2.0}, {"name": "기타", "value": 41.8, "rest": true}]}, {"label": "콘텐츠 반응 이용자 주요 지역", "rows": [{"name": "서울", "value": 33.2, "key": true}, {"name": "인천", "value": 7.3}, {"name": "부산", "value": 3.9}, {"name": "기타", "value": 55.6, "rest": true}]}, {"label": "콘텐츠 도달 이용자 주요 지역", "rows": [{"name": "서울", "value": 31.0, "key": true}, {"name": "인천", "value": 6.8}, {"name": "부산", "value": 4.7}, {"name": "기타", "value": 57.5, "rest": true}]}]}, "note": "팝업스토어·오프라인 행사 홍보에 적합한 서울 중심의 2030 타깃입니다."}$mk$::jsonb,
  $mk${"label": "CONTENT PERFORMANCE", "kicker": "콘텐츠 경쟁력", "title": "오픈 전부터 현장까지, 캠페인 단계별 콘텐츠 홍보", "sub": "오픈 전 카드뉴스, 현장 릴스. 캠페인 단계에 맞춰 두 포맷을 운영합니다.", "views": {"period": "", "totalLabel": "합계", "totalDisplay": "약 250만 회", "items": [{"key": "reels", "label": "릴스", "value": 150, "share": 60, "display": "약 150만 회"}, {"key": "cardnews", "label": "카드뉴스", "value": 100, "share": 40, "display": "약 100만 회"}]}, "formats": [{"key": "reels", "en": "REELS", "ko": "현장 경험을 전달하는 숏폼 콘텐츠", "ratio": "9:16", "bullets": ["현장을 직접 방문해 촬영·편집까지 진행", "9:16 세로형 숏폼 포맷", "공간·체험·분위기를 담은 현장감 중심 구성", "저장과 공유를 유도하는 첫 장면 설계"], "image": "", "imageAlt": "릴스 콘텐츠 이미지"}, {"key": "cardnews", "en": "CARD NEWS", "ko": "브랜드 소식을 전달하는 정보형 콘텐츠", "ratio": "4:5", "bullets": ["4:5 카드뉴스 포맷", "브랜드·팝업 정보를 한눈에 정리", "오픈 일정·위치·혜택 등 핵심 정보 전달", "피드와 스토리에 동시 노출"], "image": "", "imageAlt": "카드뉴스 콘텐츠 이미지"}]}$mk$::jsonb,
  $mk${"rev":3,"label":"ADVERTISING SERVICE","kicker":"광고 협업 상품","title":"캠페인 목적에 따라 선택하는 광고 솔루션","sub":"상품별 단가와 포함 범위를 공개합니다. 필요에 따라 옵션을 더해 조합할 수 있습니다.","plans":[{"id":"cardnews","no":"01","en":"CARD NEWS","ko":"사전 홍보형 카드뉴스","price":100000,"priceNote":"","desc":"오픈 전, 브랜드의 소식과 방문 포인트를 정리해 전달합니다.","fit":"행사 오픈 전 브랜드 소식을 알리고 싶을 때","fitFor":[],"highlight":"","recommended":false,"is_public":true,"includes":["공식 자료 기반 콘텐츠 기획 및 제작","인스타그램 카드뉴스 업로드 1회","팝업스토어 사전 홍보, 신제품 출시, 브랜드 소식 전달"]},{"id":"reels","no":"02","en":"REELS","ko":"현장 방문형 릴스","price":200000,"priceNote":"","desc":"현장을 직접 방문해 공간과 경험을 영상으로 담아냅니다.","fit":"현장 경험을 보여주고 방문 관심을 높이고 싶을 때","fitFor":[],"highlight":"스토리 홍보 1회 기본 포함 (50,000원 상당)","recommended":false,"is_public":true,"includes":["현장 방문 및 직접 촬영","콘텐츠 기획 및 영상 편집","인스타그램 릴스 업로드 1회","스토리 홍보 1회 기본 포함"]},{"id":"integrated","no":"03","en":"INTEGRATED CAMPAIGN","ko":"통합 홍보 패키지","price":250000,"priceNote":"","desc":"사전 홍보와 현장 콘텐츠를 하나의 캠페인으로 운영합니다.","fit":"오픈 전후로 단계적인 홍보를 진행하고 싶을 때","fitFor":[],"highlight":"개별 상품 진행 대비 50,000원 절감 · 스토리 1회 포함","recommended":true,"badge":"대표 추천","is_public":true,"includes":["카드뉴스 업로드 1회","현장 방문형 릴스 업로드 1회","스토리 홍보 1회 기본 포함","캠페인 일정에 맞춘 단계별 홍보","개별 상품 진행 대비 50,000원 절감"]},{"id":"premium","no":"04","en":"PREMIUM CAMPAIGN","ko":"프리미엄 홍보 패키지","price":500000,"priceNote":"","desc":"콘텐츠 제작부터 지속적인 노출, 댓글 기반 자동 DM까지 결합한 집중 홍보 패키지입니다.","fit":"브랜드 인지도 확대와 실질적인 방문·예약·구매 전환을 함께 유도하고 싶을 때","fitFor":[],"highlight":"개별 상품 진행 대비 100,000원 절감","recommended":false,"tone":"premium","is_public":true,"includes":["카드뉴스 업로드 1회","현장 방문형 릴스 업로드 1회","스토리 홍보 2회","댓글 기반 자동 DM 마케팅","게시물 상단 고정 14일","캠페인 일정에 맞춘 단계별 집중 홍보","개별 상품 진행 대비 100,000원 절감"]}],"options":[{"id":"story","title":"스토리 홍보","price":50000,"priceNote":"","desc":"단독 또는 추가 스토리 홍보 1회","is_public":true},{"id":"dm","title":"댓글 기반 자동 DM 마케팅","price":50000,"priceNote":"+50,000원","desc":"댓글 참여자를 대상으로 예약·구매·행사 정보 및 링크 자동 전달","is_public":true},{"id":"pin","title":"게시물 상단 고정","price":null,"priceNote":"기간별","desc":"인스타그램 프로필 상단에 광고 콘텐츠를 고정하여 지속적인 노출 유도 (게시물 1개 기준)","periods":[{"label":"7일","price":100000},{"label":"14일","price":200000},{"label":"30일","price":350000}],"is_public":true},{"id":"raw","title":"원본 영상 제공","price":null,"priceNote":"별도 협의","desc":"편집 전 원본 촬영 소스 제공","is_public":true},{"id":"clean","title":"클린본 제공","price":null,"priceNote":"별도 협의","desc":"로고·자막을 제거한 클린 버전 제공","is_public":true},{"id":"reuse","title":"콘텐츠 2차 활용","price":null,"priceNote":"별도 협의","desc":"브랜드 채널 및 광고 소재로 활용","is_public":true},{"id":"partnership","title":"파트너십 광고","price":null,"priceNote":"별도 협의","desc":"인스타그램 파트너십 광고 집행 권한 제공","is_public":true},{"id":"travel","title":"서울 외 지역 출장","price":null,"priceNote":"별도 협의","desc":"지방 팝업·행사 현장 방문","is_public":true}],"dm":{"enabled":true,"title":"댓글 기반 자동 DM 마케팅","price":50000,"priceLabel":"+50,000원","desc":"콘텐츠를 본 소비자가 키워드 댓글을 남기면, 자동 DM으로 예약·구매 링크를 보냅니다.","flow":["콘텐츠 시청","키워드 댓글 참여","자동 DM 발송","소비자 행동 유도"],"casesTitle":"주요 활용 사례","cases":["팝업스토어 사전 예약 링크","브랜드 공식몰 구매 링크","할인 쿠폰 및 프로모션","전시 및 공연 예매 링크","브랜드 이벤트 참여 안내"],"note":"기본 상품에 50,000원을 추가해 운영할 수 있습니다. 실제 구매·예약 성과를 약속하지 않으며, 캠페인 조건에 따라 결과가 달라질 수 있습니다."},"agency":{"title":"광고대행사·정기 협업","body":"광고대행사 및 정기 협업 파트너를 위한 맞춤형 패키지를 제공합니다. 다건 계약 및 장기 협업 시 별도의 우대 단가를 제안드립니다."},"disclaimer":"상기 금액은 기본 광고 단가이며, 캠페인 규모, 제작 난이도, 일정 및 콘텐츠 활용 범위에 따라 최종 견적이 달라질 수 있습니다.","estimator":{"enabled":true,"title":"예상 견적 계산기","sub":"기본 상품과 추가 옵션을 선택하면 예상 금액이 바로 계산됩니다. 게시물 상단 고정은 기간을 고를 수 있습니다.","note":"최종 견적은 캠페인 조건 확인 후 확정됩니다."},"note":"표시된 금액은 기본 광고 단가입니다. 일정과 범위는 협의 후 확정됩니다.","ctaLabel":"협업 문의하기"}$mk$::jsonb,
  $mk${"label": "CONTACT", "kicker": "광고 협업 문의", "headline": "브랜드의 다음 캠페인, 복대리 탐방과 함께 준비하세요.", "body": "팝업스토어, 전시, 브랜드 캠페인, 신제품 출시 등 다양한 콘텐츠 협업을 제안받고 있습니다.", "infoTitle": "채널 정보", "info": [{"label": "채널명", "value": "복대리 탐방", "href": ""}, {"label": "Instagram", "value": "@luck__manager", "href": "https://www.instagram.com/luck__manager/"}, {"label": "E-mail", "value": "bbbxks@naver.com", "href": "mailto:bbbxks@naver.com"}], "ctas": [{"label": "이메일로 광고 협업 문의", "href": "mailto:bbbxks@naver.com", "style": "solid", "icon": "mail"}, {"label": "인스타그램 DM 문의", "href": "https://ig.me/m/luck__manager", "style": "ghost", "icon": "dm"}, {"label": "인스타그램 채널 방문", "href": "https://www.instagram.com/luck__manager/", "style": "ghost", "icon": "instagram"}], "footerNote": "© 2026 BOKDAERI MEDIA"}$mk$::jsonb,
  $mk$[{"key": "character-ip", "label": "캐릭터·IP"}, {"key": "fashion", "label": "패션·라이프스타일"}, {"key": "beauty", "label": "뷰티·코스메틱"}, {"key": "fnb", "label": "F&B"}, {"key": "game", "label": "게임·이스포츠"}, {"key": "exhibition", "label": "전시·문화"}, {"key": "travel", "label": "여행·레저"}, {"key": "retail", "label": "유통·테크"}]$mk$::jsonb,
  $mk${"performance": true, "why": true, "audience": true, "partners": true, "portfolio": true, "cases": true, "content": true, "service": true, "contact": true}$mk$::jsonb,
  $mk${"items_initialized": true, "seeded_at": "2026-12-08T00:00:00+09:00"}$mk$::jsonb,
  true, now()
)
on conflict (channel_slug) do update set
  name = excluded.name, brand_en = excluded.brand_en, handle = excluded.handle,
  label = excluded.label, as_of = excluded.as_of, source = excluded.source,
  hero = excluded.hero, performance = excluded.performance, why = excluded.why,
  audience = excluded.audience, content_data = excluded.content_data,
  service = excluded.service, contact = excluded.contact,
  categories = excluded.categories, sections = excluded.sections,
  admin_settings = excluded.admin_settings,
  is_published = true, published_at = now();

/* 콘텐츠 포트폴리오 11건 */
insert into public.portfolio_items
  (channel_slug, slug, title, type, categories, collab, pinned, sort_order, is_public,
   thumb_url, post_url, published_at, metrics_updated_at,
   views, reach, likes, comments, saves, shares, non_follower_ratio,
   campaign_goal, production_note, visible_metrics)
values ('luck__manager', $$aliexpress-popup$$, $$알리익스프레스 팝업스토어$$, null, array[$$유통·테크$$]::text[], null, false, 0, true,
   null, null, null, null,
   null, null, null, null, null, null, null,
   null, null, '{}'::jsonb)
on conflict (channel_slug, slug) do nothing;
insert into public.portfolio_items
  (channel_slug, slug, title, type, categories, collab, pinned, sort_order, is_public,
   thumb_url, post_url, published_at, metrics_updated_at,
   views, reach, likes, comments, saves, shares, non_follower_ratio,
   campaign_goal, production_note, visible_metrics)
values ('luck__manager', $$t1-popup$$, $$T1 팝업스토어$$, null, array[$$게임·이스포츠$$]::text[], null, false, 10, true,
   null, null, null, null,
   null, null, null, null, null, null, null,
   null, null, '{}'::jsonb)
on conflict (channel_slug, slug) do nothing;
insert into public.portfolio_items
  (channel_slug, slug, title, type, categories, collab, pinned, sort_order, is_public,
   thumb_url, post_url, published_at, metrics_updated_at,
   views, reach, likes, comments, saves, shares, non_follower_ratio,
   campaign_goal, production_note, visible_metrics)
values ('luck__manager', $$caribbean-bay-myeonjakgwi$$, $$캐리비안 베이 × 먼작귀$$, null, array[$$캐릭터·IP$$, $$여행·레저$$]::text[], null, false, 20, true,
   null, null, null, null,
   null, null, null, null, null, null, null,
   null, null, '{}'::jsonb)
on conflict (channel_slug, slug) do nothing;
insert into public.portfolio_items
  (channel_slug, slug, title, type, categories, collab, pinned, sort_order, is_public,
   thumb_url, post_url, published_at, metrics_updated_at,
   views, reach, likes, comments, saves, shares, non_follower_ratio,
   campaign_goal, production_note, visible_metrics)
values ('luck__manager', $$miniso-chiikawa$$, $$미니소 × 치이카와$$, null, array[$$캐릭터·IP$$, $$패션·라이프스타일$$]::text[], null, false, 30, true,
   null, null, null, null,
   null, null, null, null, null, null, null,
   null, null, '{}'::jsonb)
on conflict (channel_slug, slug) do nothing;
insert into public.portfolio_items
  (channel_slug, slug, title, type, categories, collab, pinned, sort_order, is_public,
   thumb_url, post_url, published_at, metrics_updated_at,
   views, reach, likes, comments, saves, shares, non_follower_ratio,
   campaign_goal, production_note, visible_metrics)
values ('luck__manager', $$denim-tears-dosan$$, $$데님 티어스 도산 팝업$$, null, array[$$뷰티·코스메틱$$, $$패션·라이프스타일$$]::text[], null, false, 40, true,
   null, null, null, null,
   null, null, null, null, null, null, null,
   null, null, '{}'::jsonb)
on conflict (channel_slug, slug) do nothing;
insert into public.portfolio_items
  (channel_slug, slug, title, type, categories, collab, pinned, sort_order, is_public,
   thumb_url, post_url, published_at, metrics_updated_at,
   views, reach, likes, comments, saves, shares, non_follower_ratio,
   campaign_goal, production_note, visible_metrics)
values ('luck__manager', $$sanrio-popup$$, $$산리오 팝업스토어$$, null, array[$$캐릭터·IP$$]::text[], null, false, 50, true,
   null, null, null, null,
   null, null, null, null, null, null, null,
   null, null, '{}'::jsonb)
on conflict (channel_slug, slug) do nothing;
insert into public.portfolio_items
  (channel_slug, slug, title, type, categories, collab, pinned, sort_order, is_public,
   thumb_url, post_url, published_at, metrics_updated_at,
   views, reach, likes, comments, saves, shares, non_follower_ratio,
   campaign_goal, production_note, visible_metrics)
values ('luck__manager', $$spao-naruto$$, $$스파오 × 나루토$$, null, array[$$패션·라이프스타일$$, $$캐릭터·IP$$]::text[], null, false, 60, true,
   null, null, null, null,
   null, null, null, null, null, null, null,
   null, null, '{}'::jsonb)
on conflict (channel_slug, slug) do nothing;
insert into public.portfolio_items
  (channel_slug, slug, title, type, categories, collab, pinned, sort_order, is_public,
   thumb_url, post_url, published_at, metrics_updated_at,
   views, reach, likes, comments, saves, shares, non_follower_ratio,
   campaign_goal, production_note, visible_metrics)
values ('luck__manager', $$attack-on-titan-popup$$, $$진격의 거인 팝업스토어$$, null, array[$$캐릭터·IP$$, $$전시·문화$$]::text[], null, false, 70, true,
   null, null, null, null,
   null, null, null, null, null, null, null,
   null, null, '{}'::jsonb)
on conflict (channel_slug, slug) do nothing;
insert into public.portfolio_items
  (channel_slug, slug, title, type, categories, collab, pinned, sort_order, is_public,
   thumb_url, post_url, published_at, metrics_updated_at,
   views, reach, likes, comments, saves, shares, non_follower_ratio,
   campaign_goal, production_note, visible_metrics)
values ('luck__manager', $$jjanggu-bakery$$, $$짱구 베이커리$$, null, array[$$캐릭터·IP$$, $$F&B$$]::text[], null, false, 80, true,
   null, null, null, null,
   null, null, null, null, null, null, null,
   null, null, '{}'::jsonb)
on conflict (channel_slug, slug) do nothing;
insert into public.portfolio_items
  (channel_slug, slug, title, type, categories, collab, pinned, sort_order, is_public,
   thumb_url, post_url, published_at, metrics_updated_at,
   views, reach, likes, comments, saves, shares, non_follower_ratio,
   campaign_goal, production_note, visible_metrics)
values ('luck__manager', $$kakao-friends-mickey$$, $$카카오프렌즈 × 미키$$, null, array[$$캐릭터·IP$$]::text[], null, false, 90, true,
   null, null, null, null,
   null, null, null, null, null, null, null,
   null, null, '{}'::jsonb)
on conflict (channel_slug, slug) do nothing;
insert into public.portfolio_items
  (channel_slug, slug, title, type, categories, collab, pinned, sort_order, is_public,
   thumb_url, post_url, published_at, metrics_updated_at,
   views, reach, likes, comments, saves, shares, non_follower_ratio,
   campaign_goal, production_note, visible_metrics)
values ('luck__manager', $$tim-hortons$$, $$팀홀튼$$, null, array[$$F&B$$]::text[], null, false, 100, true,
   null, null, null, null,
   null, null, null, null, null, null, null,
   null, null, '{}'::jsonb)
on conflict (channel_slug, slug) do nothing;

/* 초기 상태: 브랜드 파트너·캠페인 사례는 비어 있습니다(확인된 자료만 등록). */
-- insert into public.brand_partners (channel_slug, name, collab, sort_order, is_public)
--   values ('luck__manager', $$브랜드명$$, 'paid', 10, true);
-- insert into public.case_studies (channel_slug, brand, campaign_name, goal, views, reach, sort_order, is_public)
--   values ('luck__manager', $$브랜드명$$, $$캠페인명$$, $$캠페인 목적$$, 125000, 98000, 10, true);
