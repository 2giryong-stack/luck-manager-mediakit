/* 임시 테스트용 모의 백엔드 — 배포 전 삭제합니다. 실제 앱 코드는 이 파일을 쓰지 않습니다. */
(function () {
  'use strict';
  var D = window.MEDIAKIT;
  var CH = 'luck__manager';
  var seq = 100;

  function nid(p) { return p + '-' + (++seq); }

  var STORE = {
    channel: {
      id: 'ch-1', channel_slug: CH,
      name: D.meta.brandKo, brand_en: D.meta.brandEn, handle: D.meta.handle,
      label: D.meta.label, as_of: D.meta.asOf, source: D.meta.source,
      hero: JSON.parse(JSON.stringify(D.hero)),
      performance: JSON.parse(JSON.stringify(D.performance)),
      why: JSON.parse(JSON.stringify(D.why)),
      audience: JSON.parse(JSON.stringify(D.audience)),
      content_data: JSON.parse(JSON.stringify(D.content)),
      service: JSON.parse(JSON.stringify(D.service)),
      contact: JSON.parse(JSON.stringify(D.contact)),
      categories: JSON.parse(JSON.stringify(D.portfolio.categories)),
      sections: { performance: true, why: true, audience: true, partners: true, portfolio: true, cases: true, content: true, service: true, contact: true },
      admin_settings: { items_initialized: true },
      is_published: true,
      published_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    },
    items: D.portfolio.items.map(function (it, i) {
      return {
        id: nid('it'),
        channel_slug: CH,
        slug: it.id,
        title: it.title,
        brand: null,
        type: it.type || null,
        categories: it.categories,
        collab: null,
        pinned: i === 1,
        sort_order: i * 10,
        is_public: true,
        thumb_url: null, post_url: null,
        published_at: null, metrics_updated_at: null,
        views: i === 0 ? 128400 : (i === 1 ? 96300 : null),
        reach: i === 0 ? 101200 : null,
        likes: i === 0 ? 3420 : null, comments: i === 0 ? 118 : null,
        saves: i === 0 ? 620 : null, shares: i === 0 ? 240 : null,
        non_follower_ratio: i === 0 ? 62.4 : null,
        campaign_goal: null, production_note: null,
        visible_metrics: {},
        updated_at: new Date().toISOString()
      };
    }),
    partners: [
      { id: nid('br'), channel_slug: CH, name: '탑토이', logo_url: null, collab: 'paid', sort_order: 10, is_public: true },
      { id: nid('br'), channel_slug: CH, name: '대원씨아이', logo_url: null, collab: 'editorial', sort_order: 20, is_public: true }
    ],
    cases: []
  };
  var IG = { channel_slug: CH, instagram: {}, updated_at: null };

  function delay(v) { return new Promise(function (res) { setTimeout(function () { res(v); }, 30); }); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function table(name) {
    if (name === 'portfolio_items') return STORE.items;
    if (name === 'brand_partners') return STORE.partners;
    if (name === 'case_studies') return STORE.cases;
    return [];
  }

  window.AdminBackend = {
    mode: 'mock',
    config: { url: 'https://blcujzgszfylhdeuwkqf.supabase.co', key: 'mock-key', channel: CH, bucket: 'mediakit-assets' },
    auth: {
      configured: function () { return true; },
      initError: function () { return ''; },
      baseUrl: function () { return location.href; },
      getSession: function () { return delay({ user: { id: 'mock-user', email: 'bbbxks@naver.com' } }); },
      onChange: function () {},
      signIn: function () { return delay({}); },
      signOut: function () { return delay(null); },
      signUp: function () { return delay({}); },
      resetPassword: function () { return delay(true); },
      updatePassword: function () { return delay(true); },
      user: function () { return delay({ email: 'bbbxks@naver.com' }); }
    },
    api: {
      loadAll: function () {
        return delay({
          channel: clone(STORE.channel),
          items: clone(STORE.items),
          partners: clone(STORE.partners),
          cases: clone(STORE.cases)
        });
      },
      insertChannel: function (row) {
        STORE.channel = Object.assign({ id: 'ch-1', created_at: new Date().toISOString() }, row, { updated_at: new Date().toISOString() });
        return delay(clone(STORE.channel));
      },
      saveChannel: function (patch) {
        Object.assign(STORE.channel, patch, { updated_at: new Date().toISOString() });
        return delay(clone(STORE.channel));
      },
      insertRows: function (name, rows) {
        var out = rows.map(function (r) {
          var row = Object.assign({ id: nid('row'), channel_slug: CH, created_at: new Date().toISOString() }, r, { updated_at: new Date().toISOString() });
          table(name).push(row);
          return clone(row);
        });
        return delay(out);
      },
      updateRow: function (name, id, patch) {
        var list = table(name);
        var item = list.find(function (x) { return x.id === id; });
        if (!item) return Promise.reject(new Error('not found ' + id));
        Object.assign(item, patch, { updated_at: new Date().toISOString() });
        return delay(clone(item));
      },
      updateRows: function (name, ids, patch) {
        var list = table(name);
        ids.forEach(function (id) {
          var it = list.find(function (x) { return x.id === id; });
          if (it) Object.assign(it, patch);
        });
        return delay(true);
      },
      deleteRows: function (name, ids) {
        var list = table(name);
        ids.forEach(function (id) {
          var k = list.findIndex(function (x) { return x.id === id; });
          if (k > -1) list.splice(k, 1);
        });
        return delay(true);
      },
      loadIntegration: function () { return delay(IG.updated_at ? clone(IG) : null); },
      saveIntegration: function (instagram) {
        IG = { channel_slug: CH, instagram: instagram, updated_at: new Date().toISOString() };
        return delay(clone(IG));
      },
      uploadImage: function (file) {
        return delay('data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="220"><rect width="300" height="220" fill="#E7E3DA"/><text x="150" y="115" font-family="sans-serif" font-size="16" fill="#8C877C" text-anchor="middle">UPLOAD OK</text></svg>'));
      }
    }
  };
})();
