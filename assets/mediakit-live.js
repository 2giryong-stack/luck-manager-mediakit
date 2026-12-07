/* ============================================================
   복대리 탐방 미디어킷 — Supabase 실시간 데이터 로더
   ------------------------------------------------------------
   · 공개용 Publishable Key 만 사용합니다. (secret 키 없음)
   · Supabase REST API 로 채널 정보·콘텐츠·브랜드·사례를 읽습니다.
   · 테이블이 아직 없거나 비어 있거나 네트워크가 막히면
     아무 것도 던지지 않고 null 을 돌려줍니다.
     → index.html 은 data.js 기본값으로 그대로 그립니다(안전 폴백).
   · 관리자 "미리보기"는 같은 도메인의 localStorage 에 저장된
     초안을 사용합니다(로그인 세션 불필요, 공개 데이터에는 영향 없음).
   ============================================================ */
(function () {
  'use strict';

  var CONFIG = {
    url: 'https://blcujzgszfylhdeuwkqf.supabase.co',
    key: 'sb_publishable_VCbogtXUBZryLSjoa_v9xg_FStgAF8W',
    channel: 'luck__manager',
    timeout: 5000,
    previewKey: 'mediakit:preview:v1'
  };

  /* 공개 페이지가 읽는 컬럼만 요청합니다.
     synced_metrics(자동 수집 전용 수치)는 관리자 승인 전 값이므로
     anon 역할에서는 컬럼 권한을 주지 않습니다(migration-stage4-approval.sql). */
  var ITEM_COLUMNS = [
    'id', 'channel_slug', 'slug', 'title', 'brand', 'type', 'categories', 'collab',
    'pinned', 'sort_order', 'is_public', 'thumb_url', 'post_url', 'published_at',
    'metrics_updated_at', 'views', 'reach', 'likes', 'comments', 'saves', 'shares',
    'non_follower_ratio', 'campaign_goal', 'production_note', 'visible_metrics'
  ].join(',');

  function q(slug) {
    var p = 'channel_slug=eq.' + encodeURIComponent(slug || CONFIG.channel);
    return p;
  }

  function readPreview() {
    try {
      var raw = window.localStorage.getItem(CONFIG.previewKey);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.channel) return null;
      var params = new URLSearchParams(window.location.search);
      if (params.get('preview') !== '1') return null;
      return data;
    } catch (e) { return null; }
  }

  function rest(path, signal) {
    return fetch(CONFIG.url + '/rest/v1/' + path, {
      headers: {
        apikey: CONFIG.key,
        Authorization: 'Bearer ' + CONFIG.key,
        Accept: 'application/json'
      },
      cache: 'no-store',
      signal: signal
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    });
  }

  function fetchAll(signal) {
    return Promise.all([
      rest('mediakit_channels?select=*&' + q(), signal),
      rest('portfolio_items?select=' + ITEM_COLUMNS + '&' + q() + '&order=pinned.desc,sort_order.asc', signal),
      rest('brand_partners?select=*&' + q() + '&order=sort_order.asc', signal),
      rest('case_studies?select=*&' + q() + '&order=sort_order.asc', signal)
    ]).then(function (r) {
      var channel = r[0] && r[0][0];
      if (!channel) throw new Error('channel row missing');
      return {
        source: 'db',
        channel: channel,
        items: r[1] || [],
        partners: r[2] || [],
        cases: r[3] || []
      };
    });
  }

  function load() {
    var preview = readPreview();
    if (preview) {
      return Promise.resolve({
        source: 'preview',
        channel: preview.channel,
        items: preview.items || [],
        partners: preview.partners || [],
        cases: preview.cases || []
      });
    }

    var controller = null;
    var timer = null;
    var abortable = null;
    if (typeof AbortController !== 'undefined') {
      controller = new AbortController();
      abortable = controller.signal;
    }
    var work = fetchAll(abortable);
    var timeout = new Promise(function (resolve) {
      timer = window.setTimeout(function () {
        if (controller) { try { controller.abort(); } catch (e) {} }
        resolve(null);
      }, CONFIG.timeout);
    });

    return Promise.race([work, timeout])
      .then(function (res) { window.clearTimeout(timer); return res; })
      .catch(function (err) {
        window.clearTimeout(timer);
        if (window.console && console.info) {
          console.info('[mediakit] DB 데이터를 읽지 못해 data.js 기본값으로 표시합니다.', err && err.message);
        }
        return null;
      });
  }

  window.MediakitLive = {
    config: CONFIG,
    load: load,
    readPreview: readPreview
  };
})();
