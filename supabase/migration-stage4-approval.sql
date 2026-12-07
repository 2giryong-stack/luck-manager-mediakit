/* ============================================================
   복대리 탐방 미디어킷 — 4단계 마이그레이션
   자동 수집 데이터와 공개 데이터의 분리 · 관리자 승인 후 반영
   ------------------------------------------------------------
   ▸ 3단계까지 실행한 DB 에서 한 번 실행하세요.
     (schema.sql 을 처음부터 다시 실행해도 결과는 같습니다.)
   ▸ 여러 번 실행해도 안전합니다.
     (add column if not exists / 이미 값이 있는 행은 건드리지 않는 update)
   ▸ 비밀값(토큰·서비스 키)은 여기에 넣지 않습니다.

   추가되는 것
   1. portfolio_items.synced_metrics
      — 인스타 자동 수집 최신 수치(조회·도달·좋아요·댓글·저장·공유·수집시각·썸네일).
        공개 컬럼(views·reach·likes·comments·saves·shares·thumb_url)과 완전히 분리되어,
        관리자가 승인하기 전에는 공개 페이지 수치가 바뀌지 않습니다.
   2. mediakit_channels.metrics_published_at
      — 관리자가 승인해 공개 수치를 마지막으로 반영한 시각.
   3. 기존 인스타 항목의 synced_metrics 최초 채우기(공개 컬럼은 그대로).
   ============================================================ */

/* ---------- 1. 콘텐츠: 자동 수집 전용 수치 ---------- */

alter table public.portfolio_items
  add column if not exists synced_metrics jsonb not null default '{}'::jsonb;

comment on column public.portfolio_items.synced_metrics is
  '인스타 자동 수집 최신 수치 {views,reach,likes,comments,saves,shares,synced_at,thumb_url}. 관리자 승인 전에는 공개 컬럼에 반영되지 않습니다.';

/* ---------- 2. 채널: 공개 데이터 반영 일시 ---------- */

alter table public.mediakit_channels
  add column if not exists metrics_published_at timestamptz;

comment on column public.mediakit_channels.metrics_published_at is
  '관리자가 승인해 공개 수치(performance·audience)를 마지막으로 반영한 시각';

/* ---------- 3. 기존 인스타 항목 채우기 ----------
   지금까지 공개 컬럼에 들어 있던 수치를 synced_metrics 로 한 번만 복사합니다.
   · 공개 컬럼(views, reach, …, thumb_url)은 절대 바꾸지 않습니다.
   · 이미 synced_metrics 값이 있는 행은 그대로 둡니다. */

update public.portfolio_items p
   set synced_metrics = jsonb_strip_nulls(jsonb_build_object(
         'views',      p.views,
         'reach',      p.reach,
         'likes',      p.likes,
         'comments',   p.comments,
         'saves',      p.saves,
         'shares',     p.shares,
         'synced_at',  p.last_synced_at,
         'thumb_url',  p.thumb_url
       ))
 where p.sync_source = 'instagram'
   and coalesce(p.synced_metrics, '{}'::jsonb) = '{}'::jsonb
   and (p.views is not null or p.reach is not null or p.likes is not null
        or p.comments is not null or p.saves is not null or p.shares is not null);

/* ---------- 4. 공개 페이지(anon)에서 자동 수집 전용 컬럼 숨기기 ----------
   공개 페이지는 공개 컬럼만 읽습니다. synced_metrics(승인 전 최신 수집 수치)와
   caption·인스타 메타데이터는 로그인한 관리자(authenticated)만 읽습니다.
   (공개 로더 assets/mediakit-live.js 도 필요한 컬럼만 요청합니다.) */

revoke select on public.portfolio_items from anon;

grant select (
  id, channel_slug, slug, title, brand, type, categories, collab, pinned, sort_order,
  is_public, thumb_url, post_url, published_at, metrics_updated_at,
  views, reach, likes, comments, saves, shares, non_follower_ratio,
  campaign_goal, production_note, visible_metrics, created_at, updated_at
) on public.portfolio_items to anon;

/* ---------- 5. 확인(선택) ----------
   아래 select 로 상태를 볼 수 있습니다.

   select count(*) filter (where sync_source = 'instagram')            as ig_items,
          count(*) filter (where coalesce(synced_metrics,'{}') <> '{}') as has_synced_metrics
     from public.portfolio_items
    where channel_slug = 'luck__manager';

   select metrics_published_at from public.mediakit_channels
    where channel_slug = 'luck__manager';
*/
