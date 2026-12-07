# 복대리 탐방 · 미디어킷 2026

팝업스토어 · 전시 · 브랜드 캠페인 · 라이프스타일 트렌드를 소개하는 인스타그램 미디어
**복대리 탐방(@luck__manager)** 의 광고주용 디지털 미디어킷입니다.

- 배포 URL: https://2giryong-stack.github.io/luck-manager-mediakit/
- 최근 6개월 누적 조회수 약 1,530만 회 · 월평균 약 255만 회 · 최근 90일 도달 계정 349.8만
- 문의: bbbxks@naver.com · https://www.instagram.com/luck__manager/

## 파일 구성

| 파일 | 역할 |
| --- | --- |
| `index.html` | 레이아웃 · 스타일 · 차트(도넛/막대) · 카운트업 · 필터 · 스크롤 애니메이션 |
| `data.js` | 모든 수치 · 기준일 · 타깃 데이터 · 브랜드 파트너 · 포트폴리오 · 광고 상품 · 연락처 |
| `images/` | 콘텐츠 썸네일 · 브랜드 로고 이미지 (추가 후 `data.js`에 경로 입력) |

빌드 과정은 없습니다. 파일을 고치고 `main` 브랜치에 push하면 GitHub Pages가 그대로 서빙합니다.

## 수정 방법

### 1. 수치 · 기준일
`data.js`의 `performance.metrics` 값을 바꿉니다. `value`는 카운트업에 쓰이는 숫자,
`decimals`는 소수 자릿수, `approx: true`는 화면에 "약"을 붙입니다.
집계 기준 각주는 `performance.footnote` 한 줄로 관리합니다.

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

### 6. 콘텐츠 포트폴리오
`portfolio.items` 배열을 수정합니다.

```js
{
  title: "콘텐츠 제목",
  type: "reels",              // "reels" | "cardnews" | "" (미지정)
  categories: ["팝업스토어"],  // 아래 7개 분야 중 선택
  collab: "paid",             // "paid" | "press" | ""
  priority: 10,               // 클수록 먼저 노출
  thumb: "images/xx.jpg",     // 썸네일 (없으면 대기 상태 표시)
  views: "조회수 12.3만",      // 비워 두면 표시되지 않음
  link: "https://www.instagram.com/p/..."  // 게시물 링크 (선택)
}
```

- 분야 태그 7개: 팝업스토어 · 브랜드 캠페인 · 전시 및 문화생활 · 캐릭터 및 IP 컬래버레이션 · 뷰티 및 패션 · 신제품 출시 · 라이프스타일
- `type`이 비어 있는 항목은 "전체" 탭에만 나타납니다. 형식이 확정되면 `reels` 또는 `cardnews`를 넣어 주세요.

### 7. 광고 상품 · 문의
`service.plans`, `service.extras`, `contact`에서 문구와 링크를 관리합니다.
**광고 단가는 이 페이지에 표기하지 않습니다.** (`service.note` 문구로 별도 문의를 안내)

## 배포

```bash
git add -A
git commit -m "미디어킷 2026 리뉴얼"
git push origin main
```

GitHub Pages(`main` / root)가 자동으로 다시 빌드합니다.
