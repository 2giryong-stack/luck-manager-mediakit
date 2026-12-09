# 복대리 탐방 · 미디어킷 2026

팝업스토어 · 전시 · 브랜드 캠페인 · 라이프스타일 트렌드를 소개하는 인스타그램 미디어
**복대리 탐방(@luck__manager)** 의 광고주용 디지털 미디어킷입니다.

- 배포 URL: https://2giryong-stack.github.io/luck-manager-mediakit/
- 최근 6개월 누적 조회수 약 1,530만 회 · 월평균 약 255만 회 · 최근 90일 도달 계정 349.8만
- 문의: bbbxks@naver.com · https://www.instagram.com/luck__manager/

## 파일 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 레이아웃 · 차트(도넛/막대) · 카운트업 · 필터 · 스크롤 애니메이션 · 인앱 문의 |
| `assets/mediakit-ui.css` | B2B SaaS 디자인 시스템 — 화이트/쿨 뉴트럴 + 블루·인디고 포인트, 공통 카드·KPI·요금제·FAQ·문의 스타일 |
| `data.js` | 기본값(폴백) — 모든 수치 · 기준일 · 타깃 데이터 · 브랜드 파트너 · 포트폴리오 · 캠페인 사례 · 광고 상품 · 연락처 |
| `assets/mediakit-live.js` | Supabase REST 로 채널·콘텐츠·브랜드·사례를 읽어 화면에 반영 (실패 시 data.js 폴백) |
| `assets/mediakit-pricing.js` | 상품·옵션·프리미엄 유형의 **포함 범위·중복 과금·견적 합계** 계산 공용 모듈 (카드·계산기 공통) |
| `tests/` | 가격·포함 범위 회귀 테스트 — `python3 tests/run-pricing-tests.py` (Node 없이 quickjs) |
| `admin/` | PC·모바일 통합 관리자 페이지 (`/admin/`) — 로그인 · 12개 메뉴 |
| `scripts/sync-instagram.mjs` | Instagram Graph API 자동 수집 (Node 20 내장 fetch · 외부 패키지 없음) |
| `deploy/sync-instagram.workflow.yml` | 매일 06:00 KST 자동 실행 워크플로 — **처음 한 번** `.github/workflows/sync-instagram.yml` 로 복사 |
| `supabase/schema.sql` | 테이블 · RLS · Storage 버킷 생성 SQL (최초 1회) |
| `supabase/migration-stage3.sql` | 2단계 DB 에 3단계 변경(인스타 수집 · 단가표)만 적용 |
| `supabase/migration-stage4-approval.sql` | 4단계 변경(자동 수집/공개 분리 · 승인 반영 · anon 컬럼 제한) |
| `supabase/migration-phase1-sales.sql` | Phase 1 변경(인앱 문의 접수 `inquiries` · 대행사 파트너십 · FAQ) |
| `supabase/seed.sql` | 현재 data.js 값으로 DB 초기 데이터 넣기 |
| `images/` | 콘텐츠 썸네일 · 브랜드 로고 이미지 (직접 경로를 넣을 때) |

빌드 과정은 없습니다. 파일을 고치고 `main` 브랜치에 push하면 GitHub Pages가 그대로 서빙합니다.

---

## 2단계: Supabase DB + 관리자 페이지

공개 페이지는 **Supabase DB → data.js 기본값** 순서로 데이터를 읽습니다.
DB 테이블이 없거나 비어 있거나 네트워크가 막혀도 기존 화면이 그대로 나옵니다(안전 폴백).
관리자에서 저장한 내용은 새로 고침 없이 공개 페이지 다음 로드에 바로 반영됩니다.

### 최초 1회 설정 (약 3분)

1. **Supabase SQL Editor** 에서 `supabase/schema.sql` 전체를 실행합니다.
   → 테이블 4개 + 관리자 테이블 + RLS 정책 + Storage 버킷 `mediakit-assets` 가 만들어집니다.
2. **Authentication → Users → Add user** 에서 관리자 계정을 만듭니다.
   - 이메일 `bbbxks@naver.com`, 비밀번호 지정, **Auto Confirm User** 체크
   - 다른 이메일도 관리자로 쓰려면 `admin_users` 테이블에 추가하세요.
3. `https://2giryong-stack.github.io/luck-manager-mediakit/admin/` 에 로그인합니다.
4. 대시보드에서 **초기 데이터 DB에 불러오기** 를 누릅니다.
   (또는 SQL Editor 에서 `supabase/seed.sql` 실행)

### 보안 구조

- 공개 키(Publishable)만 사용하고 `service_role` 키는 쓰지 않습니다.
- `anon` 은 공개(`is_public = true`) 항목만 읽을 수 있습니다.
- 쓰기(`insert/update/delete`)와 Storage 업로드는 `authenticated` 중
  `bbbxks@naver.com`(또는 `admin_users` 등록자)만 가능합니다(RLS).
- 인스타그램 토큰 등 민감값은 공개 읽기가 막힌 `integration_settings` 테이블에만 저장합니다.
- 자동 수집 스크립트의 액세스 토큰·서비스 키는 **GitHub Actions Secrets** 에만 두고,
  코드·커밋·공개 페이지에는 넣지 않습니다.

### 관리자 메뉴

| 메뉴 | 기능 |
| --- | --- |
| 대시보드 | 공개 상태 · 개수 · 마지막 업데이트 · 초기 데이터 시드 · 공개 페이지 링크 |
| 채널 인사이트 | 성과 수치 · 기준일 · 성별/지역 분포 |
| 콘텐츠 관리 | 추가/수정/삭제 · CSV 일괄 업로드 · 일괄 수정 · 지표 공개 토글 · 고정 · 순서 · 썸네일 업로드 |
| 업종별 카테고리 | 추가·수정·삭제(라벨 변경 시 콘텐츠 태그 동기화) |
| 브랜드 관리 | 브랜드 · 로고 업로드 · 유료/일반 취재 · 공개 여부 |
| 광고 캠페인 관리 | 사례 CRUD · 섹션 전체 공개 토글 |
| 광고 상품 관리 | 상품·단가·포함 범위·추가 옵션(기간별 가격 포함)·DM 마케팅·대표 추천·공개 여부·상품 추가/삭제 |
| 문의 관리 | 인앱 협업 문의 목록(최신순)·신규 배지·상태 변경(신규/협의 중/견적 발송/계약 완료/종료)·선택 견적·옵션·요청사항 상세·관리자 메모 |
| 대행사·FAQ 설정 | 대행사 파트너십 섹션 문구·제공 항목, 협업 FAQ 질문/답변 추가·수정·순서·삭제 |
| 미디어킷 설정 | 섹션 공개 · HERO 문구 · 문의 정보 · 미리보기 · 최종 공개 반영 |
| 인스타그램 연동 | Graph API 절차 안내 · 계정/토큰 저장(실제 연동 전) |
| 데이터 백업·설정 | JSON 내보내기/가져오기 · 콘텐츠 CSV · 로그아웃 |

### CSV 일괄 업로드

- **Meta Business Suite → 콘텐츠 → 내보내기(CSV)** 파일을 그대로 올릴 수 있습니다.
  인식 열: 게시물/캡션, Permalink, 게시 시각, 조회, 도달, 좋아요, 댓글, 저장, 공유
- 관리자에서 **표준 CSV 양식**을 내려받아 채워도 됩니다.
- 헤더만 맞으면 열 순서는 자유이고, 제목이 없으면 캡션 첫 줄에서 만듭니다.
- 이미 있는 슬러그는 건너뜁니다.

### 미리보기 / 공개

- **미리보기**: 저장 전 초안을 공개 페이지와 같은 화면으로 새 탭에서 엽니다(`?preview=1`).
  초안은 그 브라우저의 localStorage에만 잠깐 쓰이고 공개 데이터에는 영향이 없습니다.
- **최종 공개 반영**: 설정을 저장하고 `is_published`/`published_at` 을 갱신한 뒤
  캐시를 피해 공개 페이지를 새로 엽니다.


## Phase 1: 세일즈 전환 구조 (문의 접수 · 대행사 · FAQ)

공개 미디어킷에 광고주가 바로 문의를 남길 수 있는 접수 동선을 더했습니다.
DB 변경이 한 번 필요합니다.

1. **Supabase → SQL Editor** 에서 `supabase/migration-phase1-sales.sql` 전체를 실행합니다.
   (이미 `schema.sql` 을 새로 실행해도 결과는 같습니다. 여러 번 실행해도 안전합니다.)
2. `/admin/` → **문의 관리** 메뉴에서 접수된 문의를 확인합니다.

| 공개 페이지 | 내용 |
| --- | --- |
| 모바일 하단 CTA | 940px 이하에서 `예상 견적` / `협업 문의` 두 버튼 고정. 문의 영역(`#contact`)에 닿으면 사라집니다. |
| AGENCY PARTNERSHIP | 대행사 전용 섹션 — 월 단위 다건 집행·장기 파트너십·레퍼런스·일정 사전 협의·시안 피드백·인사이트 제공. 할인율·대행사 단가는 노출하지 않고 문의로 연결합니다. |
| 협업 프로세스 · FAQ | 7단계(문의 → 견적/일정 → 계약 → 제작 → 시안 → 업로드 → 성과 리포트)와 FAQ 아코디언. FAQ 는 관리자에서 수정합니다. |
| 인앱 협업 문의 | 견적 계산기의 `이 견적으로 협업 문의하기` 를 누르면 상품·옵션·예상 견적이 폼에 자동 입력되고, 제출 시 `inquiries` 에 저장됩니다. 저장이 안 되면(테이블 미생성 등) 이메일 보내기로 안내합니다. |

### 문의 접수 보안

- `anon`(공개 페이지)은 `inquiries` 에 **INSERT 만** 가능합니다. SELECT/UPDATE/DELETE 권한이 없어
  다른 문의자의 이름·연락처를 읽거나 지울 수 없습니다.
- 열람·상태 변경·메모는 `authenticated` 중 `is_mediakit_admin()`(bbbxks@naver.com 또는 admin_users)만 가능합니다.
- 공개 페이지는 반환값 없는 INSERT 만 요청합니다(anon SELECT 불필요).

### FAQ 기본 정책 (관리자에서 수정 가능)

- 광고 일정: 사전 일정 협의 및 긴급 일정 조율 가능
- 제작 기간: 평소 촬영 당일 업로드 원칙, 필요 시 일정 사전 조율
- 시안·수정: 단순 변심 포함 최대 2회
- 정산: 계약 협의 시 개별 안내
- 콘텐츠 유지: 업로드 후 최소 6개월
- 원본 영상·2차 활용·파트너십 광고: 추가 옵션으로 별도 협의
- 대행사 다건 집행: 월 단위·장기 파트너십 별도 협의
- 자동 DM: 적용 가능 상품·조건 별도 협의(성과 보장 표현 없음)

## 3단계: Instagram Graph API 자동 수집

매일 06:00(KST) GitHub Actions 가 Meta 공식 API 로 팔로워·도달·조회수·게시물 성과를 모아
Supabase 에 넣습니다. 공개 저장소의 Actions 는 무료이고, 1회 실행은 수 분이면 끝납니다.

### 1회 설정

1. **Supabase SQL Editor** 에서 `supabase/migration-stage3.sql` → `supabase/migration-stage4-approval.sql`
   순서로 실행합니다.
   (이미 DB 가 있으면 4단계 파일만 실행해도 됩니다. `schema.sql` 을 다시 실행해도 결과는 같습니다.)
2. 저장소 **Settings → Secrets and variables → Actions** 에 아래를 등록합니다.

   | Secret | 필수 | 내용 |
   | --- | --- | --- |
   | `IG_ACCESS_TOKEN` | 필수 | Meta 장기 액세스 토큰 (약 60일마다 교체) |
   | `IG_USER_ID` | 선택 | 인스타 비즈니스 계정 ID (기본 `17841463387295909`) |
   | `IG_APP_ID` | 선택 | 토큰 유효기간 확인·연장에 사용 |
   | `IG_APP_SECRET` | 선택 | 위와 함께 사용하는 앱 시크릿 |
   | `SUPABASE_URL` | 필수 | `https://blcujzgszfylhdeuwkqf.supabase.co` |
   | `SUPABASE_SERVICE_ROLE_KEY` | 필수 | 서버 전용 키 (RLS 우회) — Actions Secret 에만 보관 |

3. 워크플로 파일을 저장소의 `.github/workflows/sync-instagram.yml` 로 한 번 옮깁니다.
   - GitHub 웹에서 **Add file → Create new file** → 경로 `.github/workflows/sync-instagram.yml` →
     저장소의 `deploy/sync-instagram.workflow.yml` 내용을 그대로 붙여 넣고 커밋.
   - (앱 권한으로 워크플로 파일을 직접 올릴 수 없어 이 한 단계만 손으로 합니다. 이후 수정은 웹에서.)
4. **Actions → sync-instagram → Run workflow** 로 한 번 수동 실행합니다.
   (`sync_limit`=게시물 수, `thumbs`=썸네일 업로드, `dry_run`=API만 읽기)
5. `/admin/` → **인스타그램 연동** 에서 마지막 동기화 시각·팔로워·상태(ok/error)를 확인합니다.

### 수집 내용

- **계정**: `id` · `username` · `followers_count` · `media_count`
- **인구통계**: `follower_demographics`(lifetime) 의 `city` · `gender` · `age`
  (지원되지 않는 breakdown 은 경고만 남기고 건너뜁니다)
- **일별 성과**: `follower_count` · `reach`(시간순) · `views` · `profile_views`(total_value)
  → `ig_daily_metrics` (`channel_slug` + `metric_date` 기준 upsert, 같은 날짜는 한 행)
  - `views` 는 Meta API 가 `metric_type=total_value` 로만 제공합니다(#100 오류).
    기간 합계를 받은 뒤 하루 단위로 다시 조회해 날짜별 값을 채웁니다.
  - 지원되지 않는 지표는 `ig_sync_status.metrics.supported` 에 이유와 함께 기록됩니다.
- **게시물/릴스**: 최근 `SYNC_LIMIT`(기본 100, 최대 500)건의 reach · saved · shares · views ·
  좋아요 · 댓글 · permalink
- **썸네일**: `thumbnail_url || media_url` 을 내려받아 Storage `mediakit-assets/ig/{media_id}.jpg`
  로 올리고 **영구 Public URL** 을 `thumb_url` 에 저장합니다. 이미 올린 파일은 재사용합니다.
- **새 게시물은 `is_public = false`** 로 저장됩니다. 관리자가 `/admin/` 콘텐츠 관리에서 공개를 켭니다.
- **이미 DB 에 있는 항목**은 `synced_metrics` · `caption` · `post_url` · `last_synced_at` 만 갱신합니다.
  공개 수치(`views`·`reach`·`likes`·`comments`·`saves`·`shares`)와 `thumb_url`(값이 있을 때),
  제목 · 브랜드 · 카테고리 · 협업 · 공개 여부 · 고정 · 캠페인 목적 · 제작 메모 · 지표 공개 설정은
  **절대 건드리지 않습니다.** 관리자가 승인해야 공개 페이지 수치가 바뀝니다.
- 기존 수동 누적 데이터(**6개월 1,530만 회**)와 `performance`·`hero` 수치는 덮어쓰지 않습니다.
  API 기준 최신 팔로워·30일/90일 합계·마지막 동기화·상태는
  `mediakit_channels.ig_sync_status` 와 `integration_settings.instagram.api` 에 기록합니다.
- `mediakit_channels` 는 `ig_last_synced_at` · `ig_sync_status` 만 갱신합니다.
- CSV 로 먼저 들어온 같은 게시물은 `permalink` 의 shortcode 로 찾아 **중복 생성 없이 연결**합니다.

### 관리자 화면

- **채널 인사이트**: 마지막 자동 수집 · 공개 데이터 반영 일시 · 수집 상태/오류 · 토큰 상태,
  **공개 중 수치 vs 인스타 최신 수집** 비교 표(팔로워 · 30/90일 도달·조회 · 프로필 방문 · 성별·연령·서울/지역),
  **지표별 반영 / 전체 지표 일괄 반영**, 최근 14일 `ig_daily_metrics` 추이(스파크라인 + 표),
  기존 직접 수정과 기준일(`as_of`) 설정 유지
- **콘텐츠 관리**: `수치 반영` 버튼과 **최신 수집 수치 있음** 배지(공개 값 vs 최신 수집 값 비교),
  필터 `최신 수집 수치 있음`, 선택 일괄 `수치 반영`, 공개 필터 `비공개(인스타 수집 대기)`,
  출처 배지(`인스타 자동`/`수동`), **대기 N건 선택 → 선택 공개**
- **인스타그램 연동**: 마지막 동기화 · 결과(ok/error) · 팔로워 · 30일/90일 도달·조회 ·
  토큰 만료 · 인구통계 · 오류 메시지 · 실행 로그 링크, Secrets 목록과 수동 실행 링크,
  기존 **CSV 일괄 업로드** 유지

### 로컬 실행 · 문제 해결

```bash
node scripts/sync-instagram.mjs             # 실제 수집 + DB 반영
DRY_RUN=1 node scripts/sync-instagram.mjs   # API 만 읽고 DB 는 건드리지 않음
```

- `190` 오류: 액세스 토큰 만료/해지 → `IG_ACCESS_TOKEN` 교체
- `100` 오류 중 지표 관련: API 가 해당 지표를 지원하지 않는 경우 → 스크립트가 자동으로 건너뜁니다
- 토큰·서비스 키는 로그와 리포트에서 `***` 로 가려집니다.

---

## 4단계: 자동 수집 ↔ 공개 데이터 분리 · 관리자 승인 반영

자동 수집 수치는 `portfolio_items.synced_metrics` 에만 쌓이고, 공개 페이지가 읽는 컬럼
(`views`·`reach`·`likes`·`comments`·`saves`·`shares`·`thumb_url`)은 **관리자가 승인할 때만** 바뀝니다.
승인 시각은 `mediakit_channels.metrics_published_at` 에 기록됩니다.

### 1회 설정

1. Supabase **SQL Editor** 에서 `supabase/migration-stage4-approval.sql` 을 실행합니다.
   - `portfolio_items.synced_metrics jsonb` · `mediakit_channels.metrics_published_at` 추가
   - 기존 인스타 항목의 공개 수치를 `synced_metrics` 로 1회 복사(공개 컬럼은 그대로)
   - 공개(anon) 역할은 `synced_metrics` 등 자동 수집 전용 컬럼을 읽을 수 없게 제한
2. 이 마이그레이션 전에는 수집 스크립트가 **공개 데이터를 건드리지 않고 중단**하고,
   `ig_sync_status.error` 에 “migration-stage4-approval.sql 을 실행하세요” 를 남깁니다.

### 흐름

| 단계 | 저장 위치 | 공개 페이지 |
| --- | --- | --- |
| 매일 06:00 자동 수집 | `ig_sync_status` · `synced_metrics` · `ig_daily_metrics` | 변화 없음 |
| 관리자 **채널 인사이트 → 반영** | `performance` · `audience` · `hero.chips` + `metrics_published_at` | 바로 반영 |
| 관리자 **콘텐츠 관리 → 수치 반영** | 해당 항목의 `views`·`reach`·`likes`·`comments`·`saves`·`shares` · `metrics_updated_at` | 바로 반영 |

- 채널 인사이트 비교 표: 팔로워 · 최근 30/90일 도달 · 조회수 · 프로필 방문 ·
  성별 · 핵심 연령층 · 서울/지역 분포 (공개 값 vs 인스타 최신 수집 값)
- 지표별 `반영` 버튼 + `전체 지표 일괄 반영`. 반영 시 히어로 칩(`최근 90일 도달`·`서울 팔로워`·`핵심 연령층`)도
  같은 값으로 맞춥니다. `최근 6개월 누적 조회수`와 `월평균`은 자동 계산하지 않습니다(수동 유지).
- 콘텐츠 관리: 공개 값과 `synced_metrics` 가 다르면 **최신 수집 수치 있음** 배지와 `수치 반영` 버튼.
  제목·브랜드·카테고리·협업·공개 여부·고정·지표 공개 설정은 그대로 둡니다.
- 90일 합계는 일별 데이터가 60일 이상 쌓이기 전까지 `부분`으로 표시하고 조회수는 비워 둡니다.

### 60일 장기 토큰 자동 연장

- `IG_APP_ID` · `IG_APP_SECRET` 이 있으면 만료가 **30일 이하**(`IG_TOKEN_REFRESH_DAYS`)일 때
  `fb_exchange_token` 으로 60일 토큰을 받아 `integration_settings.instagram.token_override`
  (관리자 전용, anon 접근 불가)에 보관합니다. GitHub Secrets 는 바꿀 수 없지만, 다음 실행은
  DB 에 보관된 토큰을 이어 쓰므로 자동 수집이 끊기지 않습니다.
- `token_override` 와 `IG_ACCESS_TOKEN` 을 모두 점검해 **만료가 더 긴 쪽**을 사용합니다.
- 앱 시크릿이 틀리면 연장은 실패하지만 토큰 유효기간은 계속 표시됩니다(토큰 자체로 `debug_token` 재시도).
- 토큰은 로그·리포트·`ig_sync_status` 에 남기지 않습니다.

### Supabase 신규 키

`SUPABASE_SERVICE_ROLE_KEY` 가 `sb_secret_…` 이면 `apikey` 헤더만,
JWT(`eyJ…`)이면 `apikey` + `Authorization: Bearer` 를 보냅니다.

---

## 광고 상품 단가표 (2026.12 · service.rev 6)

| No | 상품 | 단가 | 비고 |
| --- | --- | --- | --- |
| 01 | CARD NEWS · 사전 홍보형 카드뉴스 | 100,000원 | 스토리 홍보 1회 기본 포함 (50,000원 상당) |
| 02 | REELS · 현장 방문형 릴스 | 200,000원 | 스토리 홍보 1회 기본 포함 (50,000원 상당) |
| 03 | INTEGRATED CAMPAIGN · 통합 홍보 패키지 | 250,000원 | **대표 추천** · 개별 구매 300,000원 대비 **50,000원 절감 (17%)** · 스토리 1회 포함 |
| 04 | PREMIUM CAMPAIGN · 프리미엄 홍보 패키지 | **480,000원** | 개별 구매 600,000원 대비 **120,000원 절감 (20%)** · TYPE A/B/C 선택 |

추가 옵션 11종: ① 스토리 홍보 50,000원 ② 댓글 기반 자동 DM +50,000원
③ 게시물 상단 고정 7일 100,000 / 14일 200,000 / 21일 250,000 / 30일 350,000 ④ 원본 영상 제공
⑤ 클린본 제공 ⑥ 콘텐츠 2차 활용 ⑦ 파트너십 광고 ⑧ 서울 외 지역 출장 — ④~⑧은 별도 협의.
⑨~⑪ **다채널 콘텐츠 홍보** 그룹(네이버 클립 · 틱톡 · 유튜브 쇼츠 각 50,000원, 3개 모두 150,000원).

**카드뉴스도 스토리 홍보 1회를 기본 포함**합니다(추가 스토리는 릴스 단독과 똑같이 50,000원).
카드에 `스토리 홍보 1회 기본 포함 (50,000원 상당)` 배지가 붙고, 견적 계산기의 **총 제공 구성**에도
같은 문구가 표시됩니다. 단가·패키지 절감 계산(통합 300,000→250,000 · 17%, 프리미엄 600,000→480,000 · 20%)은 그대로입니다.

### 추가 옵션 접이식(더 보기)

추가 옵션이 11종이라 첫 화면이 길어지던 것을 줄이기 위해, 공개 페이지와 견적 계산기 모두
**자주 고르는 유료 단품 3종(스토리 · 자동 DM · 상단 고정)만 기본 노출**하고
**별도 협의 5종 + 다채널 3종은 접힌 패널(`추가 옵션 더 보기`) 안에** 둡니다.

- 분류는 `assets/mediakit-pricing.js` 의 `optionDisclosure()` 가 담당합니다.
  `options[].collapsed` / `optionGroups[].collapsed` 값으로 정하고, 값이 비어 있으면
  **단가가 없는 '별도 협의' 옵션은 자동으로 접힙니다**(관리자에서 저장해 값이 빠져도 유지).
- 그룹은 `collapsed:false` 로 명시해야 펼쳐집니다(기본 접힘).
- 견적 계산기 패널은 비어 있으면 닫혀 있고, 안의 옵션을 체크했거나 상품에 이미 포함(TYPE C의 다채널·상단 고정 등)되면
  **자동으로 펼쳐지며** 요약 줄에 `다채널 확산형 포함` / `2개 선택` 같은 뱃지가 붙습니다.
  사용자가 직접 접으면 다시 선택을 바꾸기 전까지 접힌 채로 둡니다.

⑨~⑪은 공개 페이지에서 카드 하나로 묶이며 릴스가 포함된 상품에서만 선택할 수 있습니다.

### 프리미엄 패키지 (선택형 · TYPE A / TYPE B / TYPE C)

공통 제공: 카드뉴스 1회 · 현장 방문형 릴스 1회 · 스토리 2회 · 단계별 집중 홍보 · 맞춤형 옵션 택 1.

| 유형 | 포함 범위 | 추천 캠페인 | 개별 구매 | 판매가 |
| --- | --- | --- | --- | --- |
| **TYPE A** 고객 전환형 (기본) | 댓글 기반 자동 DM + 게시물 상단 고정 14일 | 방문·예약·구매 전환 | 600,000원 | 480,000원 (120,000원 · 20% 절감) |
| **TYPE B** 지속 노출형 | 게시물 상단 고정 21일 (자동 DM 미포함) | 인지도 확대·장기 노출 | 600,000원 | 480,000원 (120,000원 · 20% 절감) |
| **TYPE C** 다채널 확산형 | 네이버 클립·틱톡·유튜브 쇼츠 업로드 각 1회 + 게시물 상단 고정 7일 | 단기 팝업·신제품 출시 등 다채널 확산 | 600,000원 | 480,000원 (120,000원 · 20% 절감) |

개별 구매 기준가 계산(공개 옵션 단가와 동일, 모든 유형 250,000원):

    100,000 카드뉴스 + 200,000 현장 릴스(스토리 1회 포함) + 50,000 스토리 1회
      + TYPE A: 50,000 자동 DM + 200,000 상단 고정 14일 = 250,000 → 합계 600,000
      + TYPE B: 250,000 상단 고정 21일                        = 250,000 → 합계 600,000
      + TYPE C: 50,000 네이버 클립 + 50,000 틱톡 + 50,000 유튜브 쇼츠
                + 100,000 상단 고정 7일                       = 250,000 → 합계 600,000

- 21일 단가 250,000원은 기존 7일 100,000 / 14일 200,000 / 30일 350,000 체계 안에서
  일당 단가가 기간이 늘수록 비싸지지 않도록(14,286 → 11,905 → 11,667원) 산정했습니다.
  세 유형의 기준가가 같아져 "같은 480,000원에서 목적만 고르는" 구조가 됩니다.
- 자동 DM을 제외·차감하는 상품이 아닙니다. 카드·계산기 모두 "빼는 방식이 아니라 고르는 방식"으로 안내합니다.
  카드 하단 문구는 "동일한 금액으로 캠페인 목적에 맞는 홍보 전략을 선택할 수 있습니다."입니다.
- 공개 카드는 PC 4열 한 줄에 01~04번이 나란히 놓이고(4번도 같은 폭), 4번 카드 안의
  **[TYPE A 전환형] / [TYPE B 노출형] / [TYPE C 확산형] 2단 탭**을 누르면 선택 유형의 포함·미포함·추천 대상·
  CTA(`이 유형으로 견적 보기`)만 펼쳐집니다. 탭 패널은 같은 칸에 겹쳐 두어 전환해도 카드 높이가 움직이지 않고,
  TYPE C 패널에는 인스타그램·네이버 클립·틱톡·유튜브 쇼츠 4개 플랫폼 아이콘이 함께 표시됩니다. 공통 제공 범위와 유형 탭이 들어가도 1~3번 카드와 높이가 균형을 이룹니다.
  카드에서 TYPE B 탭을 본 뒤 CTA를 누르면 견적 계산기도 TYPE B가 선택된 상태로 내려갑니다(탭 자체도 계산기 유형을 동기화).
- 견적 계산기에서 프리미엄을 고르면 TYPE A/B/C 라디오가 나타나고, 선택 유형에 포함된 항목
  (스토리·자동 DM·상단 고정·다채널 업로드)은 패키지 포함으로 잠겨 중복 과금되지 않습니다.
  릴스가 없는 카드뉴스 단독 상품에서는 다채널 업로드 3종이 비활성화됩니다(다른 상품으로 바꾸면 다시 선택 가능).
- 계산기 **우측 요약 패널(모바일에서는 아래)**에 **총 제공 구성**이 실시간으로 나옵니다.
  기본 상품 구성 → 프리미엄 유형 구성(고객 전환형: 자동 DM + 상단 고정 14일 / 지속 노출형: 상단 고정 21일,
  미포함 항목은 별도 줄) → 체크한 추가 옵션 순서로 묶이고, 그 아래 금액 내역·예상 견적·절감액이 같이 갱신됩니다.
  절감액은 `listPrice` 가 있는 상품만 표시합니다(프리미엄 600,000→480,000 · 20%, 통합 300,000→250,000 · 17%).
  상품 카드도 같은 형식으로 `개별 구매 300,000원`(취소선) + `50,000원 절감 · 17%` 를 강조 줄에 보여 줍니다
  (`discountRate` 가 비어 있으면 `saveAmount / listPrice` 로 자동 계산, 16.67% → 17%).
- 문의 payload(`inquiries.selected_plan` / `selected_options`)에 선택 유형과 포함 범위가 담깁니다
  (`{id:"premium-type"}` · `{id:"premium-scope"}`). DB 스키마 변경은 필요 없습니다.
- 관리자 `/admin/` → **광고 상품 관리**에서 판매가·개별 기준가·공통 범위·TYPE A/B/C 문구와
  탭 짧은 이름·상단 고정 기간·포함 옵션 id·플랫폼 키·유형별 공개 여부를 수정하고,
  추가 옵션 표에서 **그룹/아이콘**을, **추가 옵션 그룹** 카드에서 그룹 제목·안내 문구·릴스 필요 여부를 바꿉니다.
  **문의 관리**에서 접수된 프리미엄 유형(전환형 / 노출형 / 확산형)을 확인합니다.
  일반 상품(01·02·03)도 같은 화면에서 **개별 구매 기준가 / 절감 금액 / 할인율**을 비우거나 채워
  카드 강조 줄과 계산기 절감 표기를 그대로 바꿀 수 있습니다(통합 상품은 300,000 / 50,000 / 17).

- 공개 페이지의 **예상 견적 계산기**는 기본 상품 4종 + 옵션(기간 선택 포함)을 실시간 합산합니다.
- 이미 운영 중인 DB 의 단가표를 바꾸려면 `/admin/` → **광고 상품 관리** →
  **"기본 상품·단가표 최신화"** (또는 `migration-stage3.sql` 의 5번 블록).
  최신화 전에는 공개 페이지가 `data.js` 의 최신 단가표를 보여 줍니다.

---

## 수정 방법

### 1. 수치 · 기준일
`data.js`의 `performance.metrics` 값을 바꿉니다. `value`는 카운트업에 쓰이는 숫자,
`decimals`는 소수 자릿수, `approx: true`는 화면에 "약"을 붙입니다.
집계 기준 각주는 `performance.footnote` 한 줄로 관리합니다.

**02 CHANNEL PERFORMANCE 레이아웃** — 왼쪽 1/3 은 채널 프로필 카드, 오른쪽 2/3 는 핵심 수치 카드 그리드입니다.
- 왼쪽 프로필: `performance.profile` 의 `image`(권장 4:5, 예: `images/channel-profile.jpg`) · `name` · `handle` ·
  `role`(한 줄 소개) · `intro` · `tags[]` · `link`(`linkLabel`) 를 수정합니다. `image`/`intro`/`role` 이 모두 비면
  프로필 카드가 빠지고 수치 그리드가 전체 폭을 씁니다. 사진은 `object-position:50% 26%` 로 상반신이 보이게 잘립니다.
- 오른쪽: `performance.metrics` 를 그대로 6칸 그리드에 배치합니다(`level:'primary'` 2개가 첫 줄, `'sub'`가 둘째 줄).
- 940px 이하에서는 프로필이 위로 가고 사진·소개가 가로 배치, 640px 이하에서는 사진이 위·소개가 아래로 가며
  수치 카드는 2열(주요 지표는 한 줄 전체)로 떨어집니다.

### 2. 타깃 분석
- `audience.ageHighlights` — 연령대 문구 (비율 %는 넣지 않습니다)
- `audience.gender.rows` — 여성/남성 비율
- `audience.region.groups` — 팔로워 / 콘텐츠 반응 / 콘텐츠 도달 지역. `key: true`인 행이 강조 색으로 표시됩니다.

### 3. 콘텐츠 조회수 구성
`content.views`의 `items`(라벨 · 표시 문구 · share %)와 `totalDisplay`를 수정합니다.
`content.views.period`가 비어 있으면 집계 기간은 화면에 나오지 않습니다.
기간이 확정되면 `"2026.00.00~2026.00.00"` 형식으로 입력하세요.

### 4. 릴스 / 카드뉴스 프리뷰 이미지
`content.formats[].image`에 `images/파일명.jpg`를 넣으면 플레이스홀더가 실제 이미지로 바뀝니다.

### 5. 브랜드 파트너
`partners.brands` 배열에 항목을 추가합니다.

```js
{ name: "브랜드명", logo: "images/brand-logo.png", type: "paid" }
```

- `type`: `"press"`(일반 취재) · `"paid"`(유료 광고 협업) · `""`(배지 없음)
- 배열이 비어 있으면 `emptySlots` 개수의 로고 슬롯이 표시됩니다.

### 6. 업종별 콘텐츠 포트폴리오 (INDUSTRY PORTFOLIO)
`portfolio.categories` 의 업종 카테고리(`key` / `label`)를 추가·수정·삭제하면
필터 버튼과 URL 파라미터(`?cat=key`)가 그대로 따라갑니다.

`portfolio.items` 배열의 항목:

```js
{
  id: "spao-naruto",             // 콘텐츠 링크 공유 주소(?item=spao-naruto)
  title: "콘텐츠 제목",
  type: "reels",                 // "reels" | "cardnews" | "" (미지정)
  categories: ["캐릭터·IP", "패션·라이프스타일"],  // 업종 카테고리 label, 복수 지정
  collab: "paid",                // "paid"(유료 광고 협업) | "press"(일반 취재) | ""
  priority: 10,                  // 대표 추천순 정렬 기준 (클수록 먼저)
  thumb: "images/xx.jpg",       // 썸네일 (없으면 대기 상태 표시)
  link: "https://www.instagram.com/p/...",  // 게시물 링크 (선택)
  publishedAt: "2026-11-07",     // 최신 콘텐츠 순 정렬 기준
  collectedAt: "2026.12.07",     // 성과 집계 기준일
  objective: "캠페인 목적",
  work: "콘텐츠 제작 및 진행 내용",
  metrics: { views: null, reach: null, likes: null, comments: null, saves: null, shares: null, nonFollowerPct: null }
}
```

- 업종 카테고리 8개: 캐릭터·IP · 패션·라이프스타일 · 뷰티·코스메틱 · F&B · 게임·이스포츠 · 전시·문화 · 여행·레저 · 유통·테크
- `metrics`에 모르는 값은 `null`로 둡니다. 값이 없는 지표는 카드와 상세 모달에서 표시되지 않습니다.
- `portfolio.visibleMetrics` 배열에서 key를 빼면 해당 성과 지표가 모달에서 숨겨집니다.
- 상세 모달에 보이는 모든 값이 비어 있으면 "상세 성과 데이터 연동 예정" 안내가 표시됩니다.
- 카드 클릭 시 상세 모달이 열리고, `link`가 있을 때만 인스타그램 게시물 이동 버튼이 나옵니다.
- 모달의 **이 콘텐츠 링크 복사** 버튼은 해당 콘텐츠가 바로 열리는 주소(`?item=id#portfolio`)를 복사합니다.
- 업종·형식 필터와 정렬 선택은 URL(`?cat=...&type=...&sort=...`)에 자동 반영되며, 상단 **현재 필터 URL 복사** 버튼으로 광고주에게 그대로 보낼 수 있습니다.
- 포트폴리오는 처음에 12개만 보이고, 더 있으면 그리드 아래 **더 보기 (12 / 24)** 버튼으로 12개씩 더 펼칩니다. 업종·형식·정렬을 바꾸면 다시 12개부터 표시됩니다.

### 7. 광고 캠페인 사례 (CAMPAIGN CASE STUDY)
`caseStudies.enabled`가 `false`이면 섹션과 상단 메뉴가 화면에서 완전히 숨겨집니다.
실제 성과가 준비되면 `true`로 바꾸고 `items`를 채우세요.

```js
{
  brand: "브랜드명",
  campaign: "캠페인명",
  thumb: "images/case-01.jpg",
  objective: "광고 캠페인 목적",
  work: "콘텐츠 기획 및 진행 방식",
  metrics: { views: null, reach: null, saves: null, shares: null },
  other: "기타 주요 성과",
  collectedAt: "2026.00.00",
  link: "https://www.instagram.com/p/..."
}
```

### 8. 광고 상품 · 문의
광고 단가는 **공개**합니다. `service.plans` 배열의 각 상품:

```js
{
  id: "reels", no: "02", en: "REELS", ko: "현장 방문형 릴스",
  price: 200000,            // 원 단위 숫자. null 이면 priceNote("별도 협의")로 표시됩니다.
  priceNote: "", desc: "…", fit: "이런 캠페인에 추천 (한 줄)",
  includes: ["현장 방문 및 직접 촬영", "…"],   // 포함 범위
  highlight: "스토리 홍보 1회 기본 포함 (50,000원 상당)",
  recommended: false,       // true 인 상품은 '대표 추천' 배지 + 강조 카드 (1개만)
  badge: "대표 추천",
  is_public: true           // false 면 공개 페이지·견적 계산기에서 빠집니다.
}
```

- `service.options` — 추가 옵션(`title`·`price`·`priceNote`·`desc`·`is_public`). 단가 `null`이면 "별도 협의".
  - `periods: [{label:"7일",price:100000}, …]` 를 넣으면 한 옵션 안에 **기간별 가격표**로 표시되고,
    견적 계산기에서 기간을 골라 합계에 반영합니다(현재 `03. 게시물 상단 고정` — 7·14·21·30일).
  - `collapsed: true` — 그 옵션을 `추가 옵션 더 보기` 안으로 접습니다(`false` 면 항상 노출,
    비우면 단가 없는 '별도 협의' 옵션이 자동으로 접힘). `optionGroups[].collapsed` 도 같은 방식이며 기본값은 접힘입니다.
- **협업 문의서 '희망 광고 상품'** 은 글자 입력이 아니라 드롭다운(`select#inqPlan`)입니다.
  목록은 `index.html` 에 기본값이 있고, 페이지가 뜰 때 `data.js`/DB 상품·단가로 다시 그립니다
  (상품명·가격을 바꾸면 드롭다운 문구도 같이 바뀝니다). 값은 `cardnews` · `reels` · `integrated` ·
  `premium-A/B/C` · `agency` 이고, DB `inquiries.selected_plan` 에는 사람이 읽는 문구가 저장됩니다.
  견적 계산기의 `이 견적으로 협업 문의하기` 는 고른 상품·프리미엄 유형에 맞는 값을 자동으로 선택합니다.
- 프리미엄 패키지의 선택형 옵션은 `plans[].premium` 에 있습니다.
  `premium.types[]`(TYPE A/B)의 `name`·`tagline`·`bullets`·`excludes`·`fit`·`listPrice`,
  `plans[].listPrice`·`saveAmount`·`discountRate`·`premium.typesNote`·`premium.breakdown` 을 수정합니다.
  `tone:"premium"` + `premium.types` 가 있으면 공개 카드가 4열 안의 선택형(탭 전환) 카드로 그려집니다.
- `service.rev` — 단가표 버전. DB(`mediakit_channels.service`)의 `rev` 와 다르면
  공개 페이지가 `data.js` 최신 단가표를 먼저 보여 줍니다. DB 는
  **/admin/ → 광고 상품 관리 → "기본 상품·단가표 최신화"** 로 맞춥니다(또는 `migration-stage3.sql`).
- `service.dm` — 댓글 기반 자동 DM 마케팅 소개(진행 단계·활용 사례·유의 문구).
- `service.agency` — 광고대행사·정기 협업 안내, `service.disclaimer` — 하단 단가 유의 문구.
- `service.estimator` — 공개 페이지의 **예상 견적 계산기** 설정. 기본 상품 1개 + 옵션 합계를 계산하고,
  `mailto:bbbxks@naver.com` 로 선택 내역이 담긴 문의 메일을 만듭니다. `enabled:false` 면 숨깁니다.
- 문의 링크·연락처는 `contact`에서 관리합니다.
- 금지 표현: 실적을 과장하거나 성과를 약속하는 문구, "1위·최고" 같은 최상급 표현은 쓰지 않습니다.

### 9. HERO · WHY · 섹션 번호
- `hero.followers` — 숫자 앞에 놓이는 팔로워 라인 (`팔로워 1만,`)
- `hero.chips` — HERO 보조 지표 칩 배열 (월평균·90일 도달·서울 비중·핵심 연령)
- `why.items` — WHY BOKDAERI 경쟁력 4개 (`no`·`title`·`stat`·`desc`)
- 섹션 번호는 화면에 그려지는 순서대로 자동 부여됩니다. `caseStudies.enabled`가 `false`면 케이스 스터디 섹션이 빠지고 뒤 번호가 한 칸씩 당겨집니다.
- `data.js`의 `sections` 가 섹션 공개 기본값입니다(DB `mediakit_channels.sections` 값이 있으면 그쪽이 우선).
  `sections.partners: false` 가 기본이라 **BRAND PARTNERS 섹션과 상단 메뉴 '브랜드' 링크가 숨겨지고**,
  업종별 레퍼런스가 05번으로 올라오며 뒤 섹션(콘텐츠 06 · 광고 상품 07 · 대행사 08 · 진행 09 · 문의 10)이 자동으로 당겨집니다.
  브랜드 로고 데이터는 그대로 남아 있어 `/admin/` → 미디어킷 설정 → 섹션 공개에서 `partners` 를 켜면 원래 번호로 돌아옵니다.

## 배포

```bash
git add -A
git commit -m "미디어킷 2026 리뉴얼"
git push origin main
```

GitHub Pages(`main` / root)가 자동으로 다시 빌드합니다.
