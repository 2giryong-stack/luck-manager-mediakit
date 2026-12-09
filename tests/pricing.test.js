/* 복대리 탐방 미디어킷 — 가격·포함 범위 회귀 테스트
   data.js + assets/mediakit-pricing.js 를 불러와 계산이 맞는지 확인합니다.
   실행: python3 tests/run-pricing-tests.py
   (Node.js 없이도 돌도록 quickjs 로 실행합니다.) */
(function (root) {
  'use strict';
  var MK = root.MKPricing;
  var D = root.MEDIAKIT;
  var S = D.service;
  var results = [];
  var failures = 0;

  function ok(name, cond, detail) {
    results.push((cond ? 'PASS ' : 'FAIL ') + name + (cond ? '' : ' — ' + (detail || '')));
    if (!cond) failures++;
  }
  function eq(name, actual, expected) {
    ok(name, actual === expected, 'expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual));
  }

  var premium = MK.planById(S, 'premium');
  var cardnews = MK.planById(S, 'cardnews');
  var reels = MK.planById(S, 'reels');
  var integrated = MK.planById(S, 'integrated');

  /* --- 기본 상품 --- */
  eq('공개 상품 4개', MK.plans(S).length, 4);
  eq('프리미엄 판매가 480,000', premium.price, 480000);
  eq('프리미엄 개별 구매 기준가 600,000', premium.listPrice, 600000);

  /* --- 프리미엄 3유형 --- */
  var types = MK.premiumTypes(premium);
  eq('프리미엄 유형 3개(A/B/C)', types.length, 3);
  eq('기본 선택 유형 = TYPE A', MK.defaultType(premium).id, 'A');
  types.forEach(function (t) {
    var tot = MK.typeTotals(premium, t);
    eq('TYPE ' + t.id + ' 개별 구매 기준가 600,000', tot.listPrice, 600000);
    eq('TYPE ' + t.id + ' 절감 120,000', tot.save, 120000);
    eq('TYPE ' + t.id + ' 할인율 20%', tot.rate, 20);
    eq('TYPE ' + t.id + ' 판매가 480,000', tot.price, 480000);
    ok('TYPE ' + t.id + ' 탭 짧은 이름 있음', !!t.short, 'short 없음');
    ok('TYPE ' + t.id + ' 추천 문구 있음', !!t.fit, 'fit 없음');
  });
  var typeC = MK.typeById(premium, 'C');
  eq('TYPE C 이름', typeC.name, '다채널 확산형');
  eq('TYPE C 상단 고정 7일', MK.pinDaysOf(typeC), 7);
  eq('TYPE C 플랫폼 4개', (typeC.platforms || []).length, 4);
  ok('TYPE C 플랫폼에 인스타그램 포함', (typeC.platforms || []).indexOf('instagram') >= 0);

  /* --- 가격 산정 근거: 공통 35만 + 유형 25만 = 60만 (스토리 중복 계산 없음) --- */
  var common = 100000 + 200000 + 50000; /* 카드뉴스 + 릴스(스토리 1회 포함) + 추가 스토리 1회 */
  var expectedTypeSum = { A: 50000 + 200000, B: 250000, C: 50000 * 3 + 100000 };
  types.forEach(function (t) {
    var sum = (t.includesOptions || []).reduce(function (acc, id) {
      var o = MK.optionById(S, id);
      if (!o) return acc;
      if (o.periods && o.periods.length) {
        if (id === 'pin') {
          var per = o.periods.filter(function (p) { return p.label === (t.pinDays + '일'); })[0];
          return acc + (per ? per.price : 0);
        }
        return acc;
      }
      return acc + (o.price || 0);
    }, 0);
    eq('TYPE ' + t.id + ' 제공 항목 합계 250,000', sum, 250000);
    eq('TYPE ' + t.id + ' 개별 합계 600,000', common + sum, 600000);
    eq('TYPE ' + t.id + ' 계산 근거 = 데이터 기준가', common + sum, t.listPrice);
  });
  eq('TYPE A 합계(자동 DM+고정 14일)', expectedTypeSum.A, 250000);
  eq('TYPE C 합계(클립+틱톡+쇼츠+고정 7일)', expectedTypeSum.C, 250000);

  /* --- 다채널 옵션 그룹 --- */
  var group = MK.groupById(S, 'multichannel');
  ok('다채널 콘텐츠 홍보 그룹 있음', !!group);
  eq('그룹 제목', group.title, '다채널 콘텐츠 홍보');
  ok('그룹은 릴스 포함 상품에서만 선택', group.requiresReels === true);
  var groupOpts = MK.groupOptions(S, 'multichannel');
  eq('그룹 옵션 3개', groupOpts.length, 3);
  eq('그룹 옵션 합계 150,000', groupOpts.reduce(function (a, o) { return a + o.price; }, 0), 150000);
  groupOpts.forEach(function (o) {
    ok('플랫폼 아이콘 키 유효: ' + o.id, !!MK.PLATFORMS[o.platform], 'platform=' + o.platform);
    eq(o.id + ' 단가 50,000', o.price, 50000);
  });
  eq('그룹에 묶이지 않은 옵션 8개', MK.ungroupedOptions(S).length, 8);

  /* --- 카드뉴스 상품: 스토리 홍보 1회 기본 포함 --- */
  eq('단가표 버전 rev 6', S.rev, 6);
  ok('카드뉴스 제공 범위에 스토리 1회 기본 포함', (cardnews.includes || []).indexOf('스토리 홍보 1회 기본 포함') >= 0, (cardnews.includes || []).join(' | '));
  ok('카드뉴스 안내 배지에 스토리 1회 기본 포함', /스토리 홍보 1회 기본 포함/.test(String(cardnews.highlight || '')), cardnews.highlight);
  eq('카드뉴스 단가 100,000 유지', cardnews.price, 100000);
  /* 릴스 단독처럼 스토리 추가 옵션은 그대로 선택 가능(추가 50,000원) */
  eq('카드뉴스 + 추가 스토리 1회 = 150,000', MK.priceSelections(S, { planId: 'cardnews', options: { story: true } }).total, 150000);
  eq('카드뉴스 단독 = 100,000', MK.priceSelections(S, { planId: 'cardnews' }).total, 100000);

  /* --- 추가 옵션 접이식 분류(별도 협의·다채널 기본 접힘) --- */
  var disc = MK.optionDisclosure(S);
  eq('기본 노출 단품 옵션 3개(스토리·자동 DM·상단 고정)', disc.singles.length, 3);
  eq('기본 노출 옵션 순서', disc.singles.map(function (o) { return o.id; }).join(','), 'story,dm,pin');
  eq('접힘 단품 옵션 5개(별도 협의)', disc.collapsedSingles.length, 5);
  eq('접힘 단품 옵션 목록', disc.collapsedSingles.map(function (o) { return o.id; }).join(','), 'raw,clean,reuse,partnership,travel');
  eq('기본 노출 그룹 0개(다채널은 접힘)', disc.groups.length, 0);
  eq('접힘 그룹 1개(다채널 콘텐츠 홍보)', disc.collapsedGroups.length, 1);
  eq('접힘 옵션 총 8개', disc.collapsedCount, 8);
  ok('스토리는 접히지 않음', MK.optionCollapsed(MK.optionById(S, 'story')) === false);
  ok('상단 고정은 접히지 않음', MK.optionCollapsed(MK.optionById(S, 'pin')) === false);
  ok('원본 영상 제공은 접힘', MK.optionCollapsed(MK.optionById(S, 'raw')) === true);
  ok('원본 영상 제공은 별도 협의 옵션', MK.isConsultOption(MK.optionById(S, 'raw')) === true);
  ok('스토리는 별도 협의 옵션이 아님', MK.isConsultOption(MK.optionById(S, 'story')) === false);
  ok('다채널 그룹은 기본 접힘', MK.groupCollapsed(group) === true);

  /* --- 옵션 상태: 포함/선택 가능/릴스 필요 --- */
  eq('TYPE C → 클립 포함', MK.optionState(S, premium, MK.optionById(S, 'clip'), 'C').state, 'included');
  eq('TYPE C → 틱톡 포함', MK.optionState(S, premium, MK.optionById(S, 'tiktok'), 'C').state, 'included');
  eq('TYPE C → 쇼츠 포함', MK.optionState(S, premium, MK.optionById(S, 'shorts'), 'C').state, 'included');
  eq('TYPE C → 상단 고정 포함', MK.optionState(S, premium, MK.optionById(S, 'pin'), 'C').state, 'included');
  eq('TYPE C → 상단 고정 7일 표기', MK.optionState(S, premium, MK.optionById(S, 'pin'), 'C').label, '상단 고정 7일 포함');
  eq('TYPE A → 상단 고정 14일 표기', MK.optionState(S, premium, MK.optionById(S, 'pin'), 'A').label, '상단 고정 14일 포함');
  eq('TYPE B → 상단 고정 21일 표기', MK.optionState(S, premium, MK.optionById(S, 'pin'), 'B').label, '상단 고정 21일 포함');
  eq('TYPE A → 자동 DM 포함', MK.optionState(S, premium, MK.optionById(S, 'dm'), 'A').state, 'included');
  eq('TYPE B → 자동 DM 선택 가능', MK.optionState(S, premium, MK.optionById(S, 'dm'), 'B').state, 'available');
  eq('TYPE C → 자동 DM 선택 가능', MK.optionState(S, premium, MK.optionById(S, 'dm'), 'C').state, 'available');
  eq('TYPE B → 클립 선택 가능', MK.optionState(S, premium, MK.optionById(S, 'clip'), 'B').state, 'available');
  eq('릴스 단독 → 클립 선택 가능', MK.optionState(S, reels, MK.optionById(S, 'clip'), null).state, 'available');
  eq('통합 패키지 → 클립 선택 가능', MK.optionState(S, integrated, MK.optionById(S, 'clip'), null).state, 'available');
  eq('카드뉴스 단독 → 클립 선택 불가', MK.optionState(S, cardnews, MK.optionById(S, 'clip'), null).state, 'needsReels');
  eq('카드뉴스 단독 → 쇼츠 선택 불가', MK.optionState(S, cardnews, MK.optionById(S, 'shorts'), null).state, 'needsReels');

  /* --- 견적 계산 --- */
  var est = MK.priceSelections(S, { planId: 'premium', typeId: 'C' });
  eq('프리미엄 TYPE C 견적 480,000', est.total, 480000);
  eq('프리미엄 TYPE C 절감 120,000', est.save, 120000);
  eq('프리미엄 TYPE C 할인율 20%', est.rate, 20);
  eq('프리미엄 TYPE C 포함 항목 5개(스토리·고정·클립·틱톡·쇼츠)', est.included.length, 5);
  eq('프리미엄 TYPE C 상품 라인 1개', est.lines.length, 1);
  ok('프리미엄 TYPE C 라벨에 유형 표기', est.lines[0].label.indexOf('다채널 확산형') >= 0, est.lines[0].label);
  ok('프리미엄 TYPE C 라벨에 TYPE C 표기', est.lines[0].label.indexOf('TYPE C') >= 0, est.lines[0].label);

  var estDup = MK.priceSelections(S, { planId: 'premium', typeId: 'C', options: { clip: true, pin: 3, shorts: true } });
  eq('TYPE C 에 포함된 옵션을 골라도 중복 과금 없음', estDup.total, 480000);

  var estB = MK.priceSelections(S, { planId: 'premium', typeId: 'B', options: { clip: true, tiktok: true, shorts: true } });
  eq('TYPE B + 다채널 3개 = 630,000', estB.total, 480000 + 150000);
  eq('TYPE B 다채널 항목 3개', estB.items.length, 3);

  var estBdm = MK.priceSelections(S, { planId: 'premium', typeId: 'B', options: { dm: true } });
  eq('TYPE B + 자동 DM = 530,000', estBdm.total, 530000);

  var estCclip = MK.priceSelections(S, { planId: 'cardnews', options: { clip: true } });
  eq('카드뉴스 단독 + 클립(불가) = 100,000', estCclip.total, 100000);

  var estReels = MK.priceSelections(S, { planId: 'reels', options: { clip: true, tiktok: true } });
  eq('릴스 단독 + 클립·틱톡 = 300,000', estReels.total, 300000);

  var estPin = MK.priceSelections(S, { planId: 'integrated', options: { pin: 3 } });
  eq('통합 + 상단 고정 30일(350,000) = 600,000', estPin.total, 600000);

  var estPremPin = MK.priceSelections(S, { planId: 'premium', typeId: 'A', options: { pin: 3 } });
  eq('프리미엄 TYPE A + 상단 고정(중복) = 480,000', estPremPin.total, 480000);

  var estStory = MK.priceSelections(S, { planId: 'reels', options: { story: true } });
  eq('릴스 단독 + 스토리 1회 = 250,000', estStory.total, 250000);

  /* --- 데이터 무결성 --- */
  MK.allOptions(S).forEach(function (o) {
    if (!o.group) return;
    ok('옵션 ' + o.id + ' 그룹 참조 유효', !!MK.groupById(S, o.group), 'group=' + o.group);
  });
  types.forEach(function (t) {
    (t.includesOptions || []).forEach(function (id) {
      ok('TYPE ' + t.id + ' 포함 옵션 id 유효: ' + id, !!MK.optionById(S, id));
    });
  });

  var failed = results.filter(function (r) { return r.indexOf('FAIL ') === 0; });
  console.log(results.join('\n'));
  console.log('\n' + results.length + ' checks · ' + failed.length + ' failed');
  if (failed.length) throw new Error('pricing tests failed: ' + failed.length);
})(typeof window !== 'undefined' ? window : globalThis);
