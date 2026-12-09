/* ============================================================
   복대리 탐방 미디어킷 — 가격·포함 범위 계산 공용 모듈
   ------------------------------------------------------------
   공개 페이지(index.html)의 상품 카드·추가 옵션·견적 계산기가
   모두 이 모듈을 통해 단가와 포함 범위를 계산합니다.
   단가는 data.js(또는 DB service_data)에만 두고 여기서 계산만 합니다.

   · premium.types[].includesOptions : 그 유형에 포함된 추가 옵션 id
   · premium.commonOptions           : 모든 유형에 공통 포함된 추가 옵션 id
   · options[].group                 : optionGroups 의 그룹 id
   · optionGroups[].requiresReels    : 릴스 포함 상품에서만 선택 가능

   테스트: python3 tests/run-pricing-tests.py
   ============================================================ */
(function (root) {
  'use strict';

  var PLATFORMS = {
    instagram: { key: 'instagram', label: '인스타그램', short: '릴스', tiny: '인스타' },
    naver: { key: 'naver', label: '네이버 클립', short: '클립', tiny: '클립' },
    tiktok: { key: 'tiktok', label: '틱톡', short: '틱톡', tiny: '틱톡' },
    youtube: { key: 'youtube', label: '유튜브 쇼츠', short: '쇼츠', tiny: '쇼츠' }
  };

  function num(v) {
    if (v === null || v === undefined || v === '') return null;
    var n = Number(v);
    return isFinite(n) ? n : null;
  }
  function unique(list) {
    var out = [];
    (list || []).forEach(function (x) {
      if (x != null && x !== '' && out.indexOf(x) < 0) out.push(x);
    });
    return out;
  }
  function serviceOf(service) { return service || {}; }

  function allPlans(service) { return serviceOf(service).plans || []; }
  function plans(service) {
    return allPlans(service).filter(function (p) { return p && p.is_public !== false; });
  }
  function planById(service, id) {
    var hit = null;
    allPlans(service).forEach(function (p) { if (p && p.id === id) hit = p; });
    return hit;
  }

  function allOptions(service) {
    var s = serviceOf(service);
    return s.options || (s.extras && s.extras.items) || [];
  }
  function options(service) {
    return allOptions(service).filter(function (o) { return o && o.is_public !== false; });
  }
  function optionById(service, id) {
    var hit = null;
    allOptions(service).forEach(function (o) { if (o && o.id === id) hit = o; });
    return hit;
  }

  function groups(service) {
    return (serviceOf(service).optionGroups || []).filter(function (g) { return g && g.is_public !== false; });
  }
  function groupById(service, id) {
    var hit = null;
    groups(service).forEach(function (g) { if (g.id === id) hit = g; });
    return hit;
  }
  function groupOptions(service, groupId) {
    return options(service).filter(function (o) { return o.group === groupId; });
  }
  function ungroupedOptions(service) {
    return options(service).filter(function (o) { return !o.group; });
  }

  /* '별도 협의' 옵션 — 단가(기간 단가 포함)가 숫자로 정해져 있지 않은 옵션.
     원본·클린본·2차 활용·파트너십 광고·서울 외 출장이 여기에 해당합니다. */
  function isConsultOption(option) {
    if (!option) return false;
    if (option.periods && option.periods.length) {
      return option.periods.every(function (p) { return !num(p && p.price); });
    }
    return num(option.price) == null;
  }

  /* 추가 옵션 접이식(더 보기) 분류
     · collapsed:true  → 접힘 / collapsed:false → 항상 노출
     · 값을 비우면 '별도 협의' 옵션만 접습니다(관리자 저장으로 값이 빠져도 유지). */
  function optionCollapsed(option) {
    if (!option) return false;
    if (option.collapsed === true) return true;
    if (option.collapsed === false) return false;
    return isConsultOption(option);
  }
  function groupCollapsed(group) {
    /* 그룹은 기본 접힘 — collapsed:false 로만 펼칩니다. */
    return !!group && group.collapsed !== false;
  }

  /* 공개 페이지·견적 계산기가 쓰는 추가 옵션 노출 구분 */
  function optionDisclosure(service) {
    var s = serviceOf(service);
    var out = {
      singles: [],          /* 기본 노출 단품 옵션 */
      collapsedSingles: [], /* 접힘 단품 옵션(별도 협의) */
      groups: [],           /* 기본 노출 그룹 */
      collapsedGroups: [],  /* 접힘 그룹(다채널 콘텐츠 홍보) */
      collapsedCount: 0
    };
    ungroupedOptions(s).forEach(function (o) {
      (optionCollapsed(o) ? out.collapsedSingles : out.singles).push(o);
    });
    groups(s).forEach(function (g) {
      if (!groupOptions(s, g.id).length) return;
      (groupCollapsed(g) ? out.collapsedGroups : out.groups).push(g);
    });
    out.collapsedCount = out.collapsedSingles.length + out.collapsedGroups.reduce(function (acc, g) {
      return acc + groupOptions(s, g.id).length;
    }, 0);
    return out;
  }

  function premiumTypes(plan) {
    if (!plan || !plan.premium || !Array.isArray(plan.premium.types)) return [];
    return plan.premium.types.filter(function (t) { return t && t.id && t.is_public !== false; });
  }
  function hasPremium(plan) { return premiumTypes(plan).length > 0; }
  function typeById(plan, id) {
    var hit = null;
    premiumTypes(plan).forEach(function (t) { if (t.id === id) hit = t; });
    return hit;
  }
  function defaultType(plan) {
    var list = premiumTypes(plan);
    return list.filter(function (t) { return t.isDefault; })[0] || list[0] || null;
  }

  /* 릴스 포함 여부 — data 의 hasReels 를 우선하고, 없으면 문구에서 판단합니다(구버전 DB 호환). */
  function planHasReels(plan) {
    if (!plan) return false;
    if (plan.hasReels !== undefined && plan.hasReels !== null) return !!plan.hasReels;
    var text = [plan.ko, plan.en]
      .concat(plan.includes || [], plan.bullets || []).join(' ');
    return /릴스|reels/i.test(text);
  }

  function optionNeedsReels(service, option) {
    if (!option) return false;
    if (option.requiresReels === true) return true;
    var g = option.group ? groupById(service, option.group) : null;
    return !!(g && g.requiresReels === true);
  }

  /* 해당 상품·유형에 이미 포함된 추가 옵션 id — 견적에서 중복 과금하지 않습니다. */
  function includedOptionIds(plan, typeId) {
    if (!plan || !plan.premium) return [];
    var ids = (plan.premium.commonOptions || []).slice();
    var t = typeId ? typeById(plan, typeId) : defaultType(plan);
    if (t && Array.isArray(t.includesOptions)) ids = ids.concat(t.includesOptions);
    return unique(ids);
  }

  function pinDaysOf(type) { return type ? num(type.pinDays) : null; }

  /* 추가 옵션 상태 — 사용 가능/잠김(이미 포함)/선택 불가(릴스 미포함 상품) */
  function optionState(service, plan, option, typeId) {
    if (!option) return { state: 'missing' };
    var type = typeId ? typeById(plan, typeId) : (plan ? defaultType(plan) : null);
    var included = plan && includedOptionIds(plan, type ? type.id : null).indexOf(option.id) >= 0;
    if (included) {
      var label;
      if (option.id === 'story') label = '패키지 포함 2회';
      else if (option.id === 'pin') {
        var days = pinDaysOf(type);
        label = days ? '상단 고정 ' + days + '일 포함' : '패키지 포함';
      } else if (type) label = (type.tier || ('TYPE ' + type.id)) + ' 포함';
      else label = '패키지 포함';
      return { state: 'included', label: label, type: type };
    }
    if (optionNeedsReels(service, option) && !planHasReels(plan)) {
      return { state: 'needsReels', label: '릴스 포함 상품에서 선택', type: type };
    }
    return { state: 'available', type: type };
  }

  function typeTotals(plan, type) {
    var price = plan ? num(plan.price) : null;
    var listPrice = (type && num(type.listPrice)) || (plan && num(plan.listPrice)) || null;
    var save = (type && num(type.saveAmount)) || (plan && num(plan.saveAmount)) || null;
    if (save == null && listPrice != null && price != null) save = listPrice - price;
    var rate = (type && num(type.discountRate)) || (plan && num(plan.discountRate)) || null;
    if (rate == null && listPrice && save != null) rate = Math.round(save / listPrice * 100);
    return { price: price, listPrice: listPrice, save: save, rate: rate };
  }

  function optionLine(option, periodIndex, summarizePeriod) {
    var label = option.title || '';
    var periodLabel = '';
    var amount = null;
    var consult = false;
    if (option.periods && option.periods.length) {
      var idx = periodIndex == null ? 0 : Number(periodIndex);
      if (!isFinite(idx) || idx < 0 || idx >= option.periods.length) idx = 0;
      var per = option.periods[idx];
      periodLabel = per && per.label ? per.label : '';
      amount = per ? num(per.price) : null;
      if (amount == null) consult = true;
      if (periodLabel) label += ' · ' + periodLabel;
    } else {
      amount = num(option.price);
      if (amount == null) consult = true;
      if (summarizePeriod && option.priceNote) label += ' · ' + option.priceNote;
    }
    return { id: option.id, title: option.title || '', label: label, period: periodLabel, price: amount, consult: consult };
  }

  /* 견적 계산 — 상품 1개 + 선택한 추가 옵션.
     picks: { 옵션id: 기간index } (값이 truthy/0 이면 선택) */
  function priceSelections(service, selection) {
    selection = selection || {};
    var plan = planById(service, selection.planId) || plans(service)[0] || null;
    var type = plan ? (typeById(plan, selection.typeId) || defaultType(plan)) : null;
    var totals = typeTotals(plan, type);
    var total = 0;
    var consult = false;
    var lines = [];
    var items = [];
    var included = [];
    var blocked = [];

    if (plan) {
      if (totals.price != null) total += totals.price; else consult = true;
      var label = plan.ko || plan.en || '';
      if (type) label += ' · ' + (type.name || '') + ' (' + (type.tier || ('TYPE ' + type.id)) + ')';
      lines.push({ id: plan.id, label: label, price: totals.price, consult: totals.price == null });
    }

    options(service).forEach(function (o) {
      var picked = selection.options && Object.prototype.hasOwnProperty.call(selection.options, o.id)
        && selection.options[o.id] !== false && selection.options[o.id] !== null
        && selection.options[o.id] !== undefined;
      var st = optionState(service, plan, o, type ? type.id : null);
      if (st.state === 'included') { included.push({ id: o.id, label: st.label }); return; }
      if (st.state === 'needsReels') { blocked.push({ id: o.id, label: st.label }); if (picked) return; }
      if (!picked) return;
      var line = optionLine(o, selection.options[o.id] === true ? null : selection.options[o.id]);
      if (line.consult) consult = true; else total += line.price;
      lines.push({ id: o.id, label: line.title + (line.period ? ' · ' + line.period : ''), price: line.price, consult: line.consult });
      items.push(line);
    });

    return {
      plan: plan,
      type: type,
      lines: lines,
      items: items,
      included: included,
      blocked: blocked,
      total: total,
      consult: consult,
      listPrice: totals.listPrice,
      save: totals.listPrice != null && totals.price != null ? totals.listPrice - totals.price : totals.save,
      rate: totals.rate
    };
  }

  root.MKPricing = {
    PLATFORMS: PLATFORMS,
    plans: plans,
    allPlans: allPlans,
    planById: planById,
    options: options,
    allOptions: allOptions,
    optionById: optionById,
    groups: groups,
    groupById: groupById,
    groupOptions: groupOptions,
    ungroupedOptions: ungroupedOptions,
    isConsultOption: isConsultOption,
    optionCollapsed: optionCollapsed,
    groupCollapsed: groupCollapsed,
    optionDisclosure: optionDisclosure,
    premiumTypes: premiumTypes,
    hasPremium: hasPremium,
    typeById: typeById,
    defaultType: defaultType,
    planHasReels: planHasReels,
    optionNeedsReels: optionNeedsReels,
    includedOptionIds: includedOptionIds,
    pinDaysOf: pinDaysOf,
    optionState: optionState,
    typeTotals: typeTotals,
    priceSelections: priceSelections
  };
})(typeof window !== 'undefined' ? window : globalThis);
