/* ============================================================
   복대리 탐방 미디어킷 관리자 — Supabase 백엔드
   ------------------------------------------------------------
   · 공개용 Publishable Key 만 사용합니다.
   · 앱(app.js)은 이 파일의 AdminBackend 만 호출합니다.
     (테스트용 모의 백엔드로 같은 인터페이스를 구현할 수 있게 분리)
   ============================================================ */
(function () {
  'use strict';

  var CONFIG = {
    url: 'https://blcujzgszfylhdeuwkqf.supabase.co',
    key: 'sb_publishable_VCbogtXUBZryLSjoa_v9xg_FStgAF8W',
    channel: 'luck__manager',
    bucket: 'mediakit-assets'
  };

  var client = null;
  var initError = null;
  if (window.supabase && window.supabase.createClient) {
    client = window.supabase.createClient(CONFIG.url, CONFIG.key, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
    });
  } else {
    initError = 'supabase-js 를 불러오지 못했습니다. 네트워크를 확인하세요.';
  }

  function need() {
    if (!client) throw new Error(initError || '클라이언트가 준비되지 않았습니다.');
    return client;
  }
  function fail(error) {
    if (!error) return;
    var err = new Error(error.message || String(error));
    err.code = error.code || '';
    err.details = error.details || '';
    err.hint = error.hint || '';
    throw err;
  }
  function adminUrl() {
    return window.location.origin + window.location.pathname;
  }

  /* ---------- 인증 ---------- */
  var auth = {
    configured: function () { return !!client; },
    initError: function () { return initError; },
    baseUrl: adminUrl,
    getSession: function () {
      return need().auth.getSession().then(function (r) { return r.data ? r.data.session : null; });
    },
    onChange: function (cb) {
      need().auth.onAuthStateChange(function (event, session) { cb(event, session); });
    },
    signIn: function (email, password) {
      return need().auth.signInWithPassword({ email: email, password: password }).then(function (r) {
        if (r.error) fail(r.error);
        return r.data.session;
      });
    },
    signOut: function () {
      return need().auth.signOut();
    },
    signUp: function (email, password) {
      return need().auth.signUp({
        email: email,
        password: password,
        options: { emailRedirectTo: adminUrl() }
      }).then(function (r) {
        if (r.error) fail(r.error);
        return r.data;
      });
    },
    resetPassword: function (email) {
      return need().auth.resetPasswordForEmail(email, { redirectTo: adminUrl() }).then(function (r) {
        if (r.error) fail(r.error);
        return true;
      });
    },
    updatePassword: function (password) {
      return need().auth.updateUser({ password: password }).then(function (r) {
        if (r.error) fail(r.error);
        return true;
      });
    },
    user: function () {
      return need().auth.getUser().then(function (r) { return r.data ? r.data.user : null; });
    }
  };

  /* ---------- 데이터 ---------- */
  var api = {
    /* 채널 + 목록 전체 */
    loadAll: function () {
      var db = need();
      return Promise.all([
        db.from('mediakit_channels').select('*').eq('channel_slug', CONFIG.channel).maybeSingle(),
        db.from('portfolio_items').select('*').eq('channel_slug', CONFIG.channel).order('sort_order', { ascending: true }),
        db.from('brand_partners').select('*').eq('channel_slug', CONFIG.channel).order('sort_order', { ascending: true }),
        db.from('case_studies').select('*').eq('channel_slug', CONFIG.channel).order('sort_order', { ascending: true })
      ]).then(function (r) {
        if (r[0].error) fail(r[0].error);
        for (var i = 1; i < r.length; i++) if (r[i].error) fail(r[i].error);
        return {
          channel: r[0].data || null,
          items: r[1].data || [],
          partners: r[2].data || [],
          cases: r[3].data || []
        };
      });
    },

    insertChannel: function (row) {
      return need().from('mediakit_channels').insert(row).select().single()
        .then(function (r) { if (r.error) fail(r.error); return r.data; });
    },
    saveChannel: function (patch) {
      return need().from('mediakit_channels').update(patch).eq('channel_slug', CONFIG.channel).select().single()
        .then(function (r) { if (r.error) fail(r.error); return r.data; });
    },

    insertRows: function (table, rows) {
      return need().from(table).insert(rows).select()
        .then(function (r) { if (r.error) fail(r.error); return r.data || []; });
    },
    updateRow: function (table, id, patch) {
      return need().from(table).update(patch).eq('id', id).select().single()
        .then(function (r) { if (r.error) fail(r.error); return r.data; });
    },
    updateRows: function (table, ids, patch) {
      return need().from(table).update(patch).in('id', ids).select()
        .then(function (r) { if (r.error) fail(r.error); return r.data || []; });
    },
    deleteRows: function (table, ids) {
      return need().from(table).delete().in('id', ids)
        .then(function (r) { if (r.error) fail(r.error); return true; });
    },

    /* 연동 설정(관리자 전용 테이블) */
    loadIntegration: function () {
      return need().from('integration_settings').select('*').eq('channel_slug', CONFIG.channel).maybeSingle()
        .then(function (r) {
          if (r.error && r.error.code !== 'PGRST205') fail(r.error);
          return r.data || null;
        });
    },
    saveIntegration: function (instagram) {
      return need().from('integration_settings')
        .upsert({ channel_slug: CONFIG.channel, instagram: instagram }, { onConflict: 'channel_slug' })
        .select().single()
        .then(function (r) { if (r.error) fail(r.error); return r.data; });
    },

    /* 인스타 일별 성과(관리자 전용) — 최근 N일 추이 */
    loadDailyMetrics: function (days) {
      var db = need();
      var span = Math.max(1, Math.min(60, Number(days) || 30));
      var from = new Date(Date.now() - (span - 1) * 86400000).toISOString().slice(0, 10);
      return db.from('ig_daily_metrics')
        .select('*')
        .eq('channel_slug', CONFIG.channel)
        .gte('metric_date', from)
        .order('metric_date', { ascending: true })
        .then(function (r) {
          if (r.error) {
            if (r.error.code === 'PGRST205') return [];
            fail(r.error);
          }
          return r.data || [];
        });
    },

    /* 인앱 문의(Phase 1) — 관리자 전용
       테이블이 아직 없으면(PGRST205) 빈 목록 + missing 플래그를 돌려줍니다. */
    loadInquiries: function (limit) {
      var db = need();
      var n = Math.max(1, Math.min(500, Number(limit) || 200));
      return db.from('inquiries')
        .select('*')
        .eq('channel_slug', CONFIG.channel)
        .order('created_at', { ascending: false })
        .limit(n)
        .then(function (r) {
          if (r.error) {
            if (r.error.code === 'PGRST205') return { rows: [], missing: true };
            fail(r.error);
          }
          return { rows: r.data || [], missing: false };
        });
    },
    updateInquiry: function (id, patch) {
      return need().from('inquiries').update(patch).eq('id', id).select().single()
        .then(function (r) { if (r.error) fail(r.error); return r.data; });
    },

    /* 이미지 업로드 → 공개 URL */
    uploadImage: function (file, folder) {
      var db = need();
      var name = String(file.name || 'image');
      var ext = (name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      var path = (folder || 'assets') + '/' + Date.now().toString(36) + '-' +
        Math.random().toString(36).slice(2, 7) + '.' + ext;
      return db.storage.from(CONFIG.bucket).upload(path, file, {
        cacheControl: '31536000',
        upsert: false,
        contentType: file.type || undefined
      }).then(function (r) {
        if (r.error) fail(r.error);
        var pub = db.storage.from(CONFIG.bucket).getPublicUrl(path);
        return pub.data.publicUrl;
      });
    }
  };

  window.AdminBackend = {
    mode: 'supabase',
    config: CONFIG,
    auth: auth,
    api: api
  };
})();
