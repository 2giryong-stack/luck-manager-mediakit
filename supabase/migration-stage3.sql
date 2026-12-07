/* ============================================================
   복대리 탐방 미디어킷 — 3단계 마이그레이션
   Instagram Graph API 자동 수집 + 관리자 연동 화면
   ------------------------------------------------------------
   ▸ 이미 2단계(supabase/schema.sql)를 실행한 DB 에서 한 번 실행하세요.
     (schema.sql 을 처음부터 다시 실행해도 결과는 같습니다.)
   ▸ 여러 번 실행해도 안전합니다.
     (add column if not exists / create table if not exists /
      create index if not exists / drop policy if exists)
   ▸ service_role 키나 액세스 토큰 같은 비밀값은 여기에 넣지 않습니다.

   추가되는 것
   1. portfolio_items  : ig_media_id · caption · media_product_type
                         · sync_source · last_synced_at
   2. mediakit_channels: ig_last_synced_at · ig_sync_status
   3. ig_daily_metrics : 날짜별 팔로워·도달·조회수 스냅샷 (관리자 전용)
   4. GRANT 정리       : 2단계 스키마에 빠져 있던 권한 문
   ============================================================ */

/* ---------- 1. 콘텐츠: 인스타 수집 메타 ---------- */

alter table public.portfolio_items add column if not exists ig_media_id       text;
alter table public.portfolio_items add column if not exists caption           text;
alter table public.portfolio_items add column if not exists media_product_type text;
alter table public.portfolio_items add column if not exists sync_source       text default 'manual';
alter table public.portfolio_items add column if not exists last_synced_at    timestamptz;

/* 같은 인스타 게시물이 두 번 들어가지 않도록 (수집 스크립트의 upsert 기준) */
create unique index if not exists portfolio_items_ig_media_id_key
  on public.portfolio_items (ig_media_id)
  where ig_media_id is not null;

create index if not exists idx_portfolio_sync on public.portfolio_items (channel_slug, sync_source);
create index if not exists idx_portfolio_public on public.portfolio_items (channel_slug, is_public);

/* 기존 수동 항목은 'manual' 로 표시 (이미 값이 있으면 그대로 둡니다) */
update public.portfolio_items
   set sync_source = 'manual'
 where sync_source is null;

/* ---------- 2. 채널: 마지막 동기화 결과 캐시 ---------- */

alter table public.mediakit_channels add column if not exists ig_last_synced_at timestamptz;
alter table public.mediakit_channels add column if not exists ig_sync_status    jsonb not null default '{}'::jsonb;

/* ---------- 3. 날짜별 성과 스냅샷 ----------
   · 채널 단위 일별 팔로워/도달/조회수. 같은 날짜는 한 행만(upsert).
   · 관리자 전용: anon(공개 페이지) 읽기 권한을 주지 않습니다.
     공개 화면에 수치가 필요하면 mediakit_channels.performance/hero 에
     정리된 값만 쓰세요. */

create table if not exists public.ig_daily_metrics (
  id                uuid primary key default gen_random_uuid(),
  channel_slug      text not null default 'luck__manager',
  metric_date       date not null,
  followers_count   bigint,
  reach             bigint,
  views             bigint,
  profile_views     bigint,
  accounts_engaged  bigint,
  source            text not null default 'instagram',
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (channel_slug, metric_date)
);

create index if not exists idx_ig_daily_channel_date
  on public.ig_daily_metrics (channel_slug, metric_date desc);

alter table public.ig_daily_metrics enable row level security;

drop policy if exists "ig_daily admin all" on public.ig_daily_metrics;
create policy "ig_daily admin all" on public.ig_daily_metrics
  for all to authenticated using (public.is_mediakit_admin())
  with check (public.is_mediakit_admin());

drop trigger if exists trg_ig_daily_updated on public.ig_daily_metrics;
create trigger trg_ig_daily_updated before update on public.ig_daily_metrics
  for each row execute function public.set_updated_at();

update public.ig_daily_metrics set source = 'instagram' where source is null;

/* ---------- 4. 권한(GRANT) ----------
   Supabase 는 보통 기본 권한을 자동으로 주지만, 프로젝트 설정에 따라
   빠져 있으면 RLS 정책이 있어도 "permission denied for table …" 가 납니다.
   아래는 그 경우를 메우는 문장입니다. 여러 번 실행해도 안전합니다.

   · anon  : 공개 읽기 대상 4개 테이블만 SELECT
             (integration_settings · ig_daily_metrics · admin_users 는 제외)
   · authenticated : RLS 로 관리자만 통과시키되, 일단 권한은 부여
   · service_role  : 수집 스크립트(GitHub Actions)가 쓰는 키. RLS 우회 */

grant usage on schema public to anon, authenticated, service_role;

grant select on public.mediakit_channels to anon, authenticated;
grant select on public.portfolio_items   to anon, authenticated;
grant select on public.brand_partners    to anon, authenticated;
grant select on public.case_studies      to anon, authenticated;

grant select, insert, update, delete on public.mediakit_channels    to authenticated;
grant select, insert, update, delete on public.portfolio_items      to authenticated;
grant select, insert, update, delete on public.brand_partners       to authenticated;
grant select, insert, update, delete on public.case_studies         to authenticated;
grant select, insert, update, delete on public.admin_users          to authenticated;
grant select, insert, update, delete on public.integration_settings to authenticated;
grant select, insert, update, delete on public.ig_daily_metrics     to authenticated;

grant all on public.mediakit_channels    to service_role;
grant all on public.portfolio_items      to service_role;
grant all on public.brand_partners       to service_role;
grant all on public.case_studies         to service_role;
grant all on public.admin_users          to service_role;
grant all on public.integration_settings to service_role;
grant all on public.ig_daily_metrics     to service_role;

grant execute on function public.is_mediakit_admin() to anon, authenticated, service_role;
grant execute on function public.set_updated_at()    to anon, authenticated, service_role;

/* ---------- 5. (선택) 광고 단가표 최신화 ----------
   상품 4종(10만 / 20만 / 25만 / 50만)과 추가 옵션 8종(게시물 상단 고정 기간별 가격 포함)으로
   mediakit_channels.service 를 맞춥니다.
   · 이미 rev 3 이면 아무 것도 바꾸지 않습니다(여러 번 실행해도 안전).
   · 관리자 화면에서 맞추려면 /admin/ → 광고 상품 관리 → "기본 상품·단가표 최신화" 버튼.
   · 이 블록은 단가표만 바꿉니다. 히어로 누적 수치·콘텐츠는 건드리지 않습니다. */

update public.mediakit_channels
   set service = $svc${"rev":3,"label":"ADVERTISING SERVICE","kicker":"광고 협업 상품","title":"캠페인 목적에 따라 선택하는 광고 솔루션","sub":"상품별 단가와 포함 범위를 공개합니다. 필요에 따라 옵션을 더해 조합할 수 있습니다.","plans":[{"id":"cardnews","no":"01","en":"CARD NEWS","ko":"사전 홍보형 카드뉴스","price":100000,"priceNote":"","desc":"오픈 전, 브랜드의 소식과 방문 포인트를 정리해 전달합니다.","fit":"행사 오픈 전 브랜드 소식을 알리고 싶을 때","fitFor":[],"highlight":"","recommended":false,"is_public":true,"includes":["공식 자료 기반 콘텐츠 기획 및 제작","인스타그램 카드뉴스 업로드 1회","팝업스토어 사전 홍보, 신제품 출시, 브랜드 소식 전달"]},{"id":"reels","no":"02","en":"REELS","ko":"현장 방문형 릴스","price":200000,"priceNote":"","desc":"현장을 직접 방문해 공간과 경험을 영상으로 담아냅니다.","fit":"현장 경험을 보여주고 방문 관심을 높이고 싶을 때","fitFor":[],"highlight":"스토리 홍보 1회 기본 포함 (50,000원 상당)","recommended":false,"is_public":true,"includes":["현장 방문 및 직접 촬영","콘텐츠 기획 및 영상 편집","인스타그램 릴스 업로드 1회","스토리 홍보 1회 기본 포함"]},{"id":"integrated","no":"03","en":"INTEGRATED CAMPAIGN","ko":"통합 홍보 패키지","price":250000,"priceNote":"","desc":"사전 홍보와 현장 콘텐츠를 하나의 캠페인으로 운영합니다.","fit":"오픈 전후로 단계적인 홍보를 진행하고 싶을 때","fitFor":[],"highlight":"개별 상품 진행 대비 50,000원 절감 · 스토리 1회 포함","recommended":true,"badge":"대표 추천","is_public":true,"includes":["카드뉴스 업로드 1회","현장 방문형 릴스 업로드 1회","스토리 홍보 1회 기본 포함","캠페인 일정에 맞춘 단계별 홍보","개별 상품 진행 대비 50,000원 절감"]},{"id":"premium","no":"04","en":"PREMIUM CAMPAIGN","ko":"프리미엄 홍보 패키지","price":500000,"priceNote":"","desc":"콘텐츠 제작부터 지속적인 노출, 댓글 기반 자동 DM까지 결합한 집중 홍보 패키지입니다.","fit":"브랜드 인지도 확대와 실질적인 방문·예약·구매 전환을 함께 유도하고 싶을 때","fitFor":[],"highlight":"개별 상품 진행 대비 100,000원 절감","recommended":false,"tone":"premium","is_public":true,"includes":["카드뉴스 업로드 1회","현장 방문형 릴스 업로드 1회","스토리 홍보 2회","댓글 기반 자동 DM 마케팅","게시물 상단 고정 14일","캠페인 일정에 맞춘 단계별 집중 홍보","개별 상품 진행 대비 100,000원 절감"]}],"options":[{"id":"story","title":"스토리 홍보","price":50000,"priceNote":"","desc":"단독 또는 추가 스토리 홍보 1회","is_public":true},{"id":"dm","title":"댓글 기반 자동 DM 마케팅","price":50000,"priceNote":"+50,000원","desc":"댓글 참여자를 대상으로 예약·구매·행사 정보 및 링크 자동 전달","is_public":true},{"id":"pin","title":"게시물 상단 고정","price":null,"priceNote":"기간별","desc":"인스타그램 프로필 상단에 광고 콘텐츠를 고정하여 지속적인 노출 유도 (게시물 1개 기준)","periods":[{"label":"7일","price":100000},{"label":"14일","price":200000},{"label":"30일","price":350000}],"is_public":true},{"id":"raw","title":"원본 영상 제공","price":null,"priceNote":"별도 협의","desc":"편집 전 원본 촬영 소스 제공","is_public":true},{"id":"clean","title":"클린본 제공","price":null,"priceNote":"별도 협의","desc":"로고·자막을 제거한 클린 버전 제공","is_public":true},{"id":"reuse","title":"콘텐츠 2차 활용","price":null,"priceNote":"별도 협의","desc":"브랜드 채널 및 광고 소재로 활용","is_public":true},{"id":"partnership","title":"파트너십 광고","price":null,"priceNote":"별도 협의","desc":"인스타그램 파트너십 광고 집행 권한 제공","is_public":true},{"id":"travel","title":"서울 외 지역 출장","price":null,"priceNote":"별도 협의","desc":"지방 팝업·행사 현장 방문","is_public":true}],"dm":{"enabled":true,"title":"댓글 기반 자동 DM 마케팅","price":50000,"priceLabel":"+50,000원","desc":"콘텐츠를 본 소비자가 키워드 댓글을 남기면, 자동 DM으로 예약·구매 링크를 보냅니다.","flow":["콘텐츠 시청","키워드 댓글 참여","자동 DM 발송","소비자 행동 유도"],"casesTitle":"주요 활용 사례","cases":["팝업스토어 사전 예약 링크","브랜드 공식몰 구매 링크","할인 쿠폰 및 프로모션","전시 및 공연 예매 링크","브랜드 이벤트 참여 안내"],"note":"기본 상품에 50,000원을 추가해 운영할 수 있습니다. 실제 구매·예약 성과를 약속하지 않으며, 캠페인 조건에 따라 결과가 달라질 수 있습니다."},"agency":{"title":"광고대행사·정기 협업","body":"광고대행사 및 정기 협업 파트너를 위한 맞춤형 패키지를 제공합니다. 다건 계약 및 장기 협업 시 별도의 우대 단가를 제안드립니다."},"disclaimer":"상기 금액은 기본 광고 단가이며, 캠페인 규모, 제작 난이도, 일정 및 콘텐츠 활용 범위에 따라 최종 견적이 달라질 수 있습니다.","estimator":{"enabled":true,"title":"예상 견적 계산기","sub":"기본 상품과 추가 옵션을 선택하면 예상 금액이 바로 계산됩니다. 게시물 상단 고정은 기간을 고를 수 있습니다.","note":"최종 견적은 캠페인 조건 확인 후 확정됩니다."},"note":"표시된 금액은 기본 광고 단가입니다. 일정과 범위는 협의 후 확정됩니다.","ctaLabel":"협업 문의하기"}$svc$::jsonb
 where channel_slug = 'luck__manager'
   and coalesce(service->>'rev', '') <> '3';

/* ---------- 6. (선택) 인스타그램 팔로워 표기 정리 ----------
   '10,008명' + '10K+' 배지처럼 겹쳐 보이던 표기를 '10K+' 하나로 바꿉니다.
   performance.metrics 에서 라벨이 '인스타그램 팔로워'(또는 'Instagram Followers')인
   항목만 고치고, 다른 성과 지표는 그대로 둡니다. 여러 번 실행해도 안전합니다. */

update public.mediakit_channels ch
   set performance = jsonb_set(
     ch.performance,
     '{metrics}',
     coalesce((
       select jsonb_agg(
                case
                  when coalesce(m->>'label', '') in ('인스타그램 팔로워', 'Instagram Followers')
                    then (m - 'badge') || '{"value": 10, "decimals": 0, "unit": "K+", "approx": false}'::jsonb
                  else m
                end
                order by ord)
       from jsonb_array_elements(coalesce(ch.performance->'metrics', '[]'::jsonb)) with ordinality as t(m, ord)
     ), '[]'::jsonb),
     true)
 where ch.performance ? 'metrics';

/* ---------- 7. 확인용 (결과 표 한 줄) ---------- */
select
  (select count(*) from information_schema.columns
    where table_schema = 'public' and table_name = 'portfolio_items'
      and column_name in ('ig_media_id','caption','media_product_type','sync_source','last_synced_at'))  as portfolio_new_columns,
  (select count(*) from information_schema.columns
    where table_schema = 'public' and table_name = 'mediakit_channels'
      and column_name in ('ig_last_synced_at','ig_sync_status'))                                       as channel_new_columns,
  (select count(*) from information_schema.tables
    where table_schema = 'public' and table_name = 'ig_daily_metrics')                                 as daily_table;

/* 안내
   · 이 파일은 DB 구조만 바꿉니다. 실제 수집은 GitHub Actions 의
     .github/workflows/sync-instagram.yml 이 매일 1회(06:00 KST) 실행합니다.
   · 수집에 필요한 값은 저장소 Settings → Secrets and variables → Actions 에
     IG_ACCESS_TOKEN · IG_USER_ID · IG_APP_ID · IG_APP_SECRET ·
     SUPABASE_URL · SUPABASE_SERVICE_ROLE_KEY 로 넣습니다.
   · 새로 수집된 콘텐츠는 is_public = false 로 들어옵니다.
     /admin/ → 콘텐츠 관리 → "비공개(인스타 수집 대기)" 에서 골라 공개하세요. */
