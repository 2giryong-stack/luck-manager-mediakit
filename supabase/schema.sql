/* ============================================================
   복대리 탐방 미디어킷 — Supabase 스키마 (2·3단계)
   ------------------------------------------------------------
   Supabase Dashboard → SQL Editor 에서 이 파일 전체를 실행하세요.
   여러 번 실행해도 안전하도록(create table if not exists, add column
   if not exists, drop policy if exists, on conflict do nothing)
   작성했습니다. 이미 2단계 DB 라면 이 파일을 다시 실행하거나
   supabase/migration-stage3.sql · migration-stage4-approval.sql 만
   실행해도 됩니다(결과 동일).

   구성
   1. 확장 · 공통 함수
   2. 관리자 판별 (RLS 기준)
   3. 테이블: mediakit_channels / portfolio_items / brand_partners
             / case_studies / admin_users / integration_settings
             / ig_daily_metrics(3단계 · 인스타 자동 수집)
             synced_metrics(4단계 · 자동 수집 전용 수치) / metrics_published_at
             / inquiries(Phase 1 · 인앱 협업 문의) / agency_partnership · process_faqs
   4. RLS 정책 (공개 읽기 / 관리자 쓰기 / 문의는 anon INSERT 만)
   5. Storage 버킷 mediakit-assets + 정책
   6. 트리거 · 인덱스 · GRANT
   ============================================================ */

create extension if not exists pgcrypto;

/* ---------- 1. 공통 ---------- */

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

/* ---------- 2. 관리자 판별 ----------
   · Supabase Auth 로 로그인한 사용자의 이메일이
     bbbxks@naver.com 이거나 admin_users 에 등록되어 있으면 true.
   · security definer 로 admin_users 의 RLS 를 우회해 재귀를 막습니다. */
create table if not exists public.admin_users (
  email      text primary key,
  label      text,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

create or replace function public.is_mediakit_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when lower(coalesce(auth.jwt() ->> 'email', '')) = '' then false
    when lower(auth.jwt() ->> 'email') = 'bbbxks@naver.com' then true
    else exists (
      select 1 from public.admin_users au
      where lower(au.email) = lower(auth.jwt() ->> 'email')
        and au.is_active
    )
  end;
$$;

grant execute on function public.is_mediakit_admin() to anon, authenticated;

/* ---------- 3. 테이블 ---------- */

/* 3-1. 채널 기본정보 — 채널(복대리 탐방·서울여지도·경상여지도…)마다 한 행 */
create table if not exists public.mediakit_channels (
  id            uuid primary key default gen_random_uuid(),
  channel_slug  text not null unique default 'luck__manager',
  name          text not null default '복대리 탐방',
  brand_en      text default 'BOKDAERI MEDIA',
  handle        text default '@luck__manager',
  label         text default 'MEDIA KIT 2026',
  as_of         text default '',
  source        text default 'Instagram Insights',
  /* 화면에 그대로 쓰는 JSONB 묶음 — data.js 의 섹션 구조와 1:1 */
  hero          jsonb not null default '{}'::jsonb,
  performance   jsonb not null default '{}'::jsonb,
  why           jsonb not null default '{}'::jsonb,
  audience      jsonb not null default '{}'::jsonb,
  content_data  jsonb not null default '{}'::jsonb,
  /* 광고 상품·단가(공개) — { plans:[{id,no,en,ko,price,priceNote,desc,fit,includes[],highlight,
     recommended,badge,is_public}], options:[{id,title,price,priceNote,desc,is_public}],
     dm:{enabled,title,price,priceLabel,desc,flow[],cases[],note},
     agency:{title,body}, disclaimer, estimator:{enabled,title,sub,note}, note, ctaLabel } */
  service       jsonb not null default '{}'::jsonb,
  contact       jsonb not null default '{}'::jsonb,
  /* 업종 카테고리 [{key,label}] */
  categories    jsonb not null default '[]'::jsonb,
  /* 섹션별 공개/비공개 {hero:true, performance:true, ...} */
  sections      jsonb not null default '{}'::jsonb,
  /* 관리자 설정(비밀값 아님) — 공개 읽기 허용되므로 토큰은 넣지 않습니다 */
  admin_settings jsonb not null default '{}'::jsonb,
  /* 인스타 자동 수집 상태(3단계) — 마지막 수집 시각·결과 요약 */
  ig_last_synced_at timestamptz,
  ig_sync_status    jsonb not null default '{}'::jsonb,
  /* 4단계 — 관리자가 승인해 공개 수치를 마지막으로 반영한 시각 */
  metrics_published_at timestamptz,
  /* Phase 1 — 대행사 파트너십 섹션 · 협업 FAQ (관리자 수정) */
  agency_partnership jsonb not null default '{}'::jsonb,
  process_faqs       jsonb not null default '{}'::jsonb,
  is_published  boolean not null default true,
  published_at  timestamptz,
  updated_at    timestamptz not null default now(),
  created_at    timestamptz not null default now()
);

/* 3-2. 콘텐츠 포트폴리오 */
create table if not exists public.portfolio_items (
  id                  uuid primary key default gen_random_uuid(),
  channel_slug        text not null default 'luck__manager',
  slug                text not null,              -- 공유 주소 ?item=slug
  title               text not null default '',
  brand               text,
  type                text check (type in ('reels', 'cardnews')),
  categories          text[] not null default '{}',
  collab              text check (collab in ('paid', 'editorial')),
  pinned              boolean not null default false,
  sort_order          integer not null default 0,
  is_public           boolean not null default true,
  thumb_url           text,
  post_url            text,
  published_at        date,
  metrics_updated_at  date,
  views               bigint,
  reach               bigint,
  likes               bigint,
  comments            bigint,
  saves               bigint,
  shares              bigint,
  non_follower_ratio  numeric(6,2),
  campaign_goal       text,
  production_note     text,
  /* 성과 지표별 공개 여부 {"views":true,"reach":false,...} */
  visible_metrics     jsonb not null default '{}'::jsonb,
  /* 인스타 자동 수집 메타(3단계) */
  ig_media_id         text,                      -- 인스타 미디어 ID (중복 방지 키)
  caption             text,                      -- 원본 캡션
  media_product_type  text,                      -- FEED / REELS / STORY …
  sync_source         text default 'manual',     -- manual | instagram
  last_synced_at      timestamptz,               -- 마지막 수집 시각
  /* 4단계 — 자동 수집 전용 최신 수치(공개 컬럼과 분리, 관리자 승인 후 반영)
     {views,reach,likes,comments,saves,shares,synced_at,thumb_url} */
  synced_metrics      jsonb not null default '{}'::jsonb,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  unique (channel_slug, slug)
);

/* 이미 2단계 표를 만든 DB 를 위해 같은 컬럼을 한 번 더 보장합니다 */
alter table public.portfolio_items add column if not exists ig_media_id        text;
alter table public.portfolio_items add column if not exists caption            text;
alter table public.portfolio_items add column if not exists media_product_type text;
alter table public.portfolio_items add column if not exists sync_source        text default 'manual';
alter table public.portfolio_items add column if not exists last_synced_at     timestamptz;
alter table public.portfolio_items add column if not exists synced_metrics      jsonb not null default '{}'::jsonb;
alter table public.mediakit_channels add column if not exists metrics_published_at timestamptz;
alter table public.mediakit_channels add column if not exists agency_partnership jsonb not null default '{}'::jsonb;
alter table public.mediakit_channels add column if not exists process_faqs       jsonb not null default '{}'::jsonb;

update public.portfolio_items set sync_source = 'manual' where sync_source is null;

/* 3-3. 브랜드 파트너 */
create table if not exists public.brand_partners (
  id            uuid primary key default gen_random_uuid(),
  channel_slug  text not null default 'luck__manager',
  name          text not null default '',
  logo_url      text,
  collab        text check (collab in ('paid', 'editorial')),
  sort_order    integer not null default 0,
  is_public     boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

/* 3-4. 광고 캠페인 사례 */
create table if not exists public.case_studies (
  id                  uuid primary key default gen_random_uuid(),
  channel_slug        text not null default 'luck__manager',
  brand               text,
  campaign_name       text,
  image_url           text,
  goal                text,
  approach            text,
  views               bigint,
  reach               bigint,
  saves               bigint,
  shares              bigint,
  saves_shares        text,          -- 숫자 대신 요약 문구로만 있을 때
  highlights          text,
  metrics_updated_at  date,
  post_url            text,
  sort_order          integer not null default 0,
  is_public           boolean not null default true,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

/* 3-5. 연동 설정(관리자 전용) — 공개 읽기 금지 */
create table if not exists public.integration_settings (
  channel_slug  text primary key default 'luck__manager',
  instagram     jsonb not null default '{}'::jsonb,
  updated_at    timestamptz not null default now()
);

/* 3-6. 인스타 일별 성과 스냅샷(3단계) — 관리자 전용
   GitHub Actions 수집 스크립트가 (channel_slug, metric_date) 로 upsert 합니다. */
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

/* 3-7. 인앱 협업 문의(Phase 1) — 공개 페이지에서 접수, 관리자만 열람
   anon 은 INSERT 만 할 수 있고 SELECT/UPDATE/DELETE 는 정책·권한 모두 없습니다. */
create table if not exists public.inquiries (
  id                 uuid primary key default gen_random_uuid(),
  channel_slug       text not null default 'luck__manager',
  company_name       text not null,
  contact_name       text not null,
  contact_info       text not null,
  selected_plan      text,
  selected_options   jsonb not null default '[]'::jsonb,
  estimated_total    text,
  preferred_schedule text,
  message            text,
  source_ref         text,
  status             text not null default 'new',
  admin_memo         text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint inquiries_status_check
    check (status in ('new', 'in_progress', 'quoted', 'contracted', 'closed'))
);

/* 이미 2~4단계 표를 만든 DB 에도 같은 컬럼을 보장합니다 */
alter table public.inquiries add column if not exists selected_plan       text;
alter table public.inquiries add column if not exists selected_options   jsonb not null default '[]'::jsonb;
alter table public.inquiries add column if not exists estimated_total    text;
alter table public.inquiries add column if not exists preferred_schedule text;
alter table public.inquiries add column if not exists message            text;
alter table public.inquiries add column if not exists source_ref         text;
alter table public.inquiries add column if not exists admin_memo         text;

/* ---------- 4. RLS ---------- */

alter table public.mediakit_channels    enable row level security;
alter table public.inquiries            enable row level security;
alter table public.portfolio_items      enable row level security;
alter table public.brand_partners       enable row level security;
alter table public.case_studies         enable row level security;
alter table public.admin_users          enable row level security;
alter table public.integration_settings enable row level security;
alter table public.ig_daily_metrics     enable row level security;

/* 채널 정보 — 누구나 읽기, 관리자만 쓰기 */
drop policy if exists "channels public read"  on public.mediakit_channels;
create policy "channels public read"  on public.mediakit_channels
  for select to anon, authenticated using (true);

drop policy if exists "channels admin write"  on public.mediakit_channels;
create policy "channels admin write"  on public.mediakit_channels
  for all to authenticated using (public.is_mediakit_admin())
  with check (public.is_mediakit_admin());

/* 공개 항목은 누구나, 비공개 항목은 관리자만 읽기 / 쓰기는 관리자만 */
drop policy if exists "portfolio public read" on public.portfolio_items;
create policy "portfolio public read" on public.portfolio_items
  for select to anon, authenticated
  using (is_public or public.is_mediakit_admin());

drop policy if exists "portfolio admin write" on public.portfolio_items;
create policy "portfolio admin write" on public.portfolio_items
  for all to authenticated using (public.is_mediakit_admin())
  with check (public.is_mediakit_admin());

drop policy if exists "partners public read" on public.brand_partners;
create policy "partners public read" on public.brand_partners
  for select to anon, authenticated
  using (is_public or public.is_mediakit_admin());

drop policy if exists "partners admin write" on public.brand_partners;
create policy "partners admin write" on public.brand_partners
  for all to authenticated using (public.is_mediakit_admin())
  with check (public.is_mediakit_admin());

drop policy if exists "cases public read" on public.case_studies;
create policy "cases public read" on public.case_studies
  for select to anon, authenticated
  using (is_public or public.is_mediakit_admin());

drop policy if exists "cases admin write" on public.case_studies;
create policy "cases admin write" on public.case_studies
  for all to authenticated using (public.is_mediakit_admin())
  with check (public.is_mediakit_admin());

/* 관리자 목록 — 관리자만 */
drop policy if exists "admin_users admin read" on public.admin_users;
create policy "admin_users admin read" on public.admin_users
  for select to authenticated using (public.is_mediakit_admin());

/* 연동 설정 — 관리자만 */
drop policy if exists "integration admin all" on public.integration_settings;
create policy "integration admin all" on public.integration_settings
  for all to authenticated using (public.is_mediakit_admin())
  with check (public.is_mediakit_admin());

/* 인스타 일별 성과 — 관리자만(공개 페이지 읽기 불가) */
drop policy if exists "ig_daily admin all" on public.ig_daily_metrics;
create policy "ig_daily admin all" on public.ig_daily_metrics
  for all to authenticated using (public.is_mediakit_admin())
  with check (public.is_mediakit_admin());

/* 인앱 문의(Phase 1) — anon 은 INSERT 만, 열람·변경은 관리자만 */
drop policy if exists "inquiries anon insert" on public.inquiries;
create policy "inquiries anon insert" on public.inquiries
  for insert to anon
  with check (true);

drop policy if exists "inquiries admin all" on public.inquiries;
create policy "inquiries admin all" on public.inquiries
  for all to authenticated
  using (public.is_mediakit_admin())
  with check (public.is_mediakit_admin());

/* ---------- 5. Storage 버킷 ---------- */
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'mediakit-assets', 'mediakit-assets', true, 10485760,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml']
)
on conflict (id) do update
  set public = true,
      file_size_limit = 10485760,
      allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'];

drop policy if exists "mediakit assets public read" on storage.objects;
create policy "mediakit assets public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'mediakit-assets');

drop policy if exists "mediakit assets admin write" on storage.objects;
create policy "mediakit assets admin write" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'mediakit-assets' and public.is_mediakit_admin());

drop policy if exists "mediakit assets admin update" on storage.objects;
create policy "mediakit assets admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'mediakit-assets' and public.is_mediakit_admin())
  with check (bucket_id = 'mediakit-assets' and public.is_mediakit_admin());

drop policy if exists "mediakit assets admin delete" on storage.objects;
create policy "mediakit assets admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'mediakit-assets' and public.is_mediakit_admin());

/* ---------- 6. 트리거 · 인덱스 ---------- */

drop trigger if exists trg_channels_updated on public.mediakit_channels;
create trigger trg_channels_updated before update on public.mediakit_channels
  for each row execute function public.set_updated_at();

drop trigger if exists trg_portfolio_updated on public.portfolio_items;
create trigger trg_portfolio_updated before update on public.portfolio_items
  for each row execute function public.set_updated_at();

drop trigger if exists trg_partners_updated on public.brand_partners;
create trigger trg_partners_updated before update on public.brand_partners
  for each row execute function public.set_updated_at();

drop trigger if exists trg_cases_updated on public.case_studies;
create trigger trg_cases_updated before update on public.case_studies
  for each row execute function public.set_updated_at();

drop trigger if exists trg_integration_updated on public.integration_settings;
create trigger trg_integration_updated before update on public.integration_settings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_ig_daily_updated on public.ig_daily_metrics;
create trigger trg_ig_daily_updated before update on public.ig_daily_metrics
  for each row execute function public.set_updated_at();

drop trigger if exists trg_inquiries_updated on public.inquiries;
create trigger trg_inquiries_updated before update on public.inquiries
  for each row execute function public.set_updated_at();

create index if not exists idx_portfolio_channel on public.portfolio_items (channel_slug, sort_order);
create index if not exists idx_partners_channel  on public.brand_partners (channel_slug, sort_order);
create index if not exists idx_cases_channel     on public.case_studies (channel_slug, sort_order);

/* 인스타 자동 수집(3단계) */
create unique index if not exists portfolio_items_ig_media_id_key
  on public.portfolio_items (ig_media_id)
  where ig_media_id is not null;
create index if not exists idx_portfolio_sync   on public.portfolio_items (channel_slug, sync_source);
create index if not exists idx_portfolio_public on public.portfolio_items (channel_slug, is_public);
create index if not exists idx_ig_daily_channel_date
  on public.ig_daily_metrics (channel_slug, metric_date desc);
create index if not exists idx_inquiries_channel_created
  on public.inquiries (channel_slug, created_at desc);

/* ---------- 7. GRANT ----------
   RLS 정책과 별개로 테이블 권한이 필요합니다.
   · anon  : 공개 읽기 대상 4개 테이블만 SELECT
             (portfolio_items 는 공개 컬럼만 — synced_metrics 등 제외)
             (integration_settings · ig_daily_metrics · admin_users 제외)
   · authenticated / service_role : 전 테이블 권한 부여(실제 통과는 RLS 가 결정)
   여러 번 실행해도 안전합니다. */

grant usage on schema public to anon, authenticated, service_role;

grant select on public.mediakit_channels to anon, authenticated;
grant select on public.portfolio_items   to authenticated;

/* 공개(anon)는 공개 컬럼만 — synced_metrics 등 자동 수집 전용 컬럼은 숨깁니다 */
revoke select on public.portfolio_items from anon;
grant select (
  id, channel_slug, slug, title, brand, type, categories, collab, pinned, sort_order,
  is_public, thumb_url, post_url, published_at, metrics_updated_at,
  views, reach, likes, comments, saves, shares, non_follower_ratio,
  campaign_goal, production_note, visible_metrics, created_at, updated_at
) on public.portfolio_items to anon;
grant select on public.brand_partners    to anon, authenticated;
grant select on public.case_studies      to anon, authenticated;

grant select, insert, update, delete on public.mediakit_channels    to authenticated;
grant select, insert, update, delete on public.portfolio_items      to authenticated;
grant select, insert, update, delete on public.brand_partners       to authenticated;
grant select, insert, update, delete on public.case_studies         to authenticated;
grant select, insert, update, delete on public.admin_users          to authenticated;
grant select, insert, update, delete on public.integration_settings to authenticated;
grant select, insert, update, delete on public.ig_daily_metrics     to authenticated;

/* 문의 — anon 은 INSERT 만, 열람·수정·삭제 권한은 주지 않습니다 */
revoke all on public.inquiries from anon;
grant insert on public.inquiries to anon;
grant all    on public.inquiries to authenticated;   /* 실제 통과는 RLS(관리자)가 결정 */
grant all    on public.inquiries to service_role;

grant all on public.mediakit_channels    to service_role;
grant all on public.portfolio_items      to service_role;
grant all on public.brand_partners       to service_role;
grant all on public.case_studies         to service_role;
grant all on public.admin_users          to service_role;
grant all on public.integration_settings to service_role;
grant all on public.ig_daily_metrics     to service_role;
/* inquiries service_role 권한은 위(문의) 블록에서 함께 부여됩니다 */

grant execute on function public.is_mediakit_admin() to anon, authenticated, service_role;
grant execute on function public.set_updated_at()    to anon, authenticated, service_role;

/* ---------- 8. 관리자 이메일 등록(선택) ----------
   RLS 는 bbbxks@naver.com 을 기본 관리자로 인정합니다.
   다른 계정도 관리자로 쓰려면 아래 주석을 풀고 이메일을 넣으세요. */
insert into public.admin_users (email, label)
values ('bbbxks@naver.com', '대표 관리자')
on conflict (email) do nothing;

-- insert into public.admin_users (email, label) values ('another@example.com', '공동 관리자')
--   on conflict (email) do nothing;

/* 안내
   · 표(table) 는 Supabase Dashboard → Table Editor 에서 바로 보입니다.
   · 최초 1회 관리자 계정 생성: Dashboard → Authentication → Users → Add user
     (email: bbbxks@naver.com, Auto Confirm User 체크)
     또는 /admin/ 로그인 화면의 "관리자 계정 만들기"로 가입 후 메일 인증.
   · 초기 데이터는 이 파일 실행 후 /admin/ 대시보드의
     "초기 데이터 DB에 불러오기" 버튼을 누르거나 supabase/seed.sql 을 실행하세요. */
