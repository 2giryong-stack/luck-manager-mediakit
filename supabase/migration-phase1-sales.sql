/* ============================================================
   복대리 탐방 미디어킷 — Phase 1 마이그레이션 (세일즈 전환 구조)
   ------------------------------------------------------------
   ▸ 4단계까지 실행한 DB 에서 한 번 실행하세요.
     (schema.sql 을 처음부터 다시 실행해도 결과는 같습니다.)
   ▸ 여러 번 실행해도 안전합니다.
     (create table if not exists / add column if not exists /
      drop policy if exists 후 create / 제약조건 존재 확인)
   ▸ 비밀값(토큰·서비스 키)은 여기에 넣지 않습니다.

   추가되는 것
   1. public.inquiries — 공개 미디어킷의 인앱 협업 문의 접수함
      · anon(공개 페이지)  : INSERT 만 가능 (SELECT/UPDATE/DELETE 전면 차단)
      · authenticated 관리자: is_mediakit_admin() 인 계정만 SELECT/UPDATE/DELETE
   2. mediakit_channels.agency_partnership — 대행사 파트너십 섹션 문구
      mediakit_channels.process_faqs      — 협업 프로세스 FAQ (관리자 수정)
   ============================================================ */

/* ---------- 1. 문의 접수 테이블 ---------- */

create table if not exists public.inquiries (
  id               uuid primary key default gen_random_uuid(),
  channel_slug     text not null default 'luck__manager',
  company_name     text not null,
  contact_name     text not null,
  contact_info     text not null,
  selected_plan    text,
  selected_options jsonb not null default '[]'::jsonb,
  estimated_total  text,
  preferred_schedule text,
  message          text,
  source_ref       text,
  status           text not null default 'new',
  admin_memo       text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

/* 이미 만들어진 테이블이 있어도 같은 컬럼을 보장합니다 */
alter table public.inquiries add column if not exists channel_slug       text not null default 'luck__manager';
alter table public.inquiries add column if not exists company_name       text;
alter table public.inquiries add column if not exists contact_name       text;
alter table public.inquiries add column if not exists contact_info       text;
alter table public.inquiries add column if not exists selected_plan      text;
alter table public.inquiries add column if not exists selected_options   jsonb not null default '[]'::jsonb;
alter table public.inquiries add column if not exists estimated_total    text;
alter table public.inquiries add column if not exists preferred_schedule text;
alter table public.inquiries add column if not exists message            text;
alter table public.inquiries add column if not exists source_ref         text;
alter table public.inquiries add column if not exists status             text not null default 'new';
alter table public.inquiries add column if not exists admin_memo         text;
alter table public.inquiries add column if not exists created_at         timestamptz not null default now();
alter table public.inquiries add column if not exists updated_at         timestamptz not null default now();

comment on table  public.inquiries is
  '공개 미디어킷 인앱 협업 문의. anon 은 INSERT 만, 관리자는 SELECT/UPDATE/DELETE.';
comment on column public.inquiries.selected_options is
  '문의 시 선택한 추가 옵션 [{id,title,period,price}] — 견적 계산기에서 자동 채움';
comment on column public.inquiries.source_ref is
  '문의가 시작된 위치 (contact / estimator / agency / mobile-bar 등)';
comment on column public.inquiries.status is
  'new(신규) / in_progress(협의 중) / quoted(견적 발송) / contracted(계약 완료) / closed(종료)';

/* status 값 제한 — 이미 있으면 건너뜁니다 */
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'inquiries_status_check'
      and conrelid = 'public.inquiries'::regclass
  ) then
    alter table public.inquiries
      add constraint inquiries_status_check
      check (status in ('new', 'in_progress', 'quoted', 'contracted', 'closed'));
  end if;
end
$$;

/* updated_at 자동 갱신 */
drop trigger if exists trg_inquiries_updated on public.inquiries;
create trigger trg_inquiries_updated before update on public.inquiries
  for each row execute function public.set_updated_at();

create index if not exists idx_inquiries_channel_created
  on public.inquiries (channel_slug, created_at desc);

/* ---------- 2. RLS + 권한 ----------
   · anon        : INSERT 만. SELECT 로 문의자 개인정보를 읽거나
                   UPDATE/DELETE 로 지울 수 없습니다.
   · authenticated: 관리자(is_mediakit_admin)만 전체 허용.
   · service_role : 전체 허용(서버 작업용). */

alter table public.inquiries enable row level security;

drop policy if exists "inquiries anon insert" on public.inquiries;
create policy "inquiries anon insert" on public.inquiries
  for insert to anon
  with check (true);

drop policy if exists "inquiries admin all" on public.inquiries;
create policy "inquiries admin all" on public.inquiries
  for all to authenticated
  using (public.is_mediakit_admin())
  with check (public.is_mediakit_admin());

/* 테이블 권한 — RLS 정책과 별도로 필요합니다 */
revoke all on public.inquiries from anon;
grant insert on public.inquiries to anon;
grant all on public.inquiries to authenticated;
grant all on public.inquiries to service_role;

/* ---------- 3. 채널: 대행사 파트너십 · FAQ ----------
   공개 페이지 AGENCY PARTNERSHIP 섹션과 협업 FAQ 아코디언의 내용입니다.
   관리자(/admin/ → 대행사·FAQ 설정)에서 수정합니다. */

alter table public.mediakit_channels
  add column if not exists agency_partnership jsonb not null default '{}'::jsonb;
alter table public.mediakit_channels
  add column if not exists process_faqs jsonb not null default '{}'::jsonb;

comment on column public.mediakit_channels.agency_partnership is
  '대행사 파트너십 섹션 {label,kicker,title,sub,items:[{title,desc}],ctaLabel,note}';
comment on column public.mediakit_channels.process_faqs is
  '협업 FAQ {title,note,items:[{id,q,a}]} — 관리자 수정';

/* ---------- 4. 확인(선택) ----------

   -- anon 권한: INSERT 만 있어야 합니다
   select grantee, privilege_type
     from information_schema.role_table_grants
    where table_schema = 'public' and table_name = 'inquiries'
    order by grantee, privilege_type;

   -- RLS 정책
   select policyname, roles, cmd
     from pg_policies
    where schemaname = 'public' and tablename = 'inquiries';
*/
