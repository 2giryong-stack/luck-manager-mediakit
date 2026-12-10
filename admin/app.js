/* ============================================================
   복대리 탐방 미디어킷 관리자 — 화면/동작
   ------------------------------------------------------------
   AdminBackend(backend.js) 위에서 동작합니다.
   뷰 전환은 renderView(), 모든 클릭은 [data-act] 위임으로 처리합니다.
   ============================================================ */
(function () {
  'use strict';

  var B = window.AdminBackend;
  var DEFAULTS = window.MEDIAKIT || null;
  var CH = (B && B.config && B.config.channel) || 'luck__manager';

  /* 3단계 — 인스타 자동 수집 링크 */
  var IG_ACTIONS_URL = 'https://github.com/2giryong-stack/luck-manager-mediakit/actions/workflows/sync-instagram.yml';
  var IG_SECRETS_URL = 'https://github.com/2giryong-stack/luck-manager-mediakit/settings/secrets/actions';

  if (!B) {
    document.getElementById('boot').innerHTML = '<p style="max-width:320px;text-align:center;line-height:1.7">관리자 스크립트를 불러오지 못했습니다.<br>페이지를 새로고침해 주세요.</p>';
    return;
  }

  /* ---------- 상태 ---------- */
  var S = {
    view: 'dashboard',
    session: null,
    channel: null,
    draft: null,
    items: [],
    partners: [],
    cases: [],
    inquiries: [],
    inquiriesMissing: false,
    integration: null,
    daily: [],
    setupIssue: null,
    selected: {},
    filter: { q: '', cat: 'all', type: 'all', collab: 'all', pub: 'all' },
    csv: null,
    busy: false
  };

  var MENU = [
    { key: 'dashboard', label: '대시보드', ico: '▥' },
    { key: 'inquiries', label: '문의 관리', ico: '✉' },
    { key: 'insights', label: '채널 인사이트', ico: '◔' },
    { key: 'contents', label: '콘텐츠 관리', ico: '▤' },
    { key: 'categories', label: '업종별 카테고리', ico: '◇' },
    { key: 'brands', label: '브랜드 관리', ico: '◈' },
    { key: 'cases', label: '광고 캠페인 관리', ico: '◎' },
    { key: 'plans', label: '광고 상품 관리', ico: '▣' },
    { key: 'agency', label: '대행사·FAQ 설정', ico: '✎' },
    { key: 'settings', label: '미디어킷 설정', ico: '⚙' },
    { key: 'instagram', label: '인스타그램 연동', ico: '⌾' },
    { key: 'backup', label: '데이터 백업·설정', ico: '⇩' }
  ];

  var SECTION_KEYS = [
    { key: 'performance', label: '채널 성과' },
    { key: 'why', label: '협업 이유 (WHY)' },
    { key: 'audience', label: '타깃 분석' },
    { key: 'partners', label: '브랜드 파트너' },
    { key: 'portfolio', label: '업종별 레퍼런스' },
    { key: 'cases', label: '케이스 스터디' },
    { key: 'content', label: '콘텐츠 성과' },
    { key: 'service', label: '광고 상품' },
    { key: 'contact', label: '문의' }
  ];

  var METRIC_DEFS = [
    { key: 'views', label: '조회수' }, { key: 'reach', label: '도달 계정' },
    { key: 'likes', label: '좋아요' }, { key: 'comments', label: '댓글' },
    { key: 'saves', label: '저장' }, { key: 'shares', label: '공유' },
    { key: 'nonFollowerPct', label: '비팔로워 비중' }
  ];

  /* ---------- 유틸 ---------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function fmt(n) {
    if (n === null || n === undefined || n === '') return '—';
    var v = Number(n);
    if (!isFinite(v)) return '—';
    return v.toLocaleString('ko-KR');
  }
  function today() { return new Date().toISOString().slice(0, 10); }
  function dtText(v) {
    if (!v) return '—';
    var d = new Date(v);
    if (isNaN(d.getTime())) return String(v);
    try { return d.toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' }); }
    catch (e) { return d.toISOString(); }
  }
  function nowStamp() {
    try { return new Date().toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' }); }
    catch (e) { return new Date().toISOString(); }
  }
  function val(el) {
    if (!el) return '';
    if (el.type === 'checkbox') return el.checked;
    if (el.type === 'number') return el.value === '' ? null : Number(el.value);
    return el.value;
  }
  function setPath(obj, path, v) {
    var parts = path.split('.');
    var cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      var k = parts[i];
      if (cur[k] == null || typeof cur[k] !== 'object') {
        cur[k] = /^\d+$/.test(parts[i + 1]) ? [] : {};
      }
      cur = cur[k];
    }
    cur[parts[parts.length - 1]] = v;
  }
  function getPath(obj, path) {
    return path.split('.').reduce(function (o, k) { return o == null ? undefined : o[k]; }, obj);
  }
  function debounce(fn, ms) {
    var t = null;
    return function () {
      var args = arguments, self = this;
      window.clearTimeout(t);
      t = window.setTimeout(function () { fn.apply(self, args); }, ms || 200);
    };
  }

  var toastTimer = null;
  function toast(msg, kind) {
    var t = $('#toast');
    t.textContent = msg;
    t.className = 'toast' + (kind ? ' is-' + kind : '');
    t.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { t.hidden = true; }, kind === 'error' ? 5200 : 2600);
  }
  function errText(e) {
    if (!e) return '알 수 없는 오류가 발생했습니다.';
    if (e.code === 'PGRST205') return 'DB 테이블이 아직 없습니다. Supabase SQL Editor 에서 supabase/schema.sql 을 먼저 실행하세요.';
    if (e.code === 'PGRST204' || /agency_partnership|process_faqs/i.test(e.message || '')) {
      return 'DB에 Phase 1 컬럼이 없습니다. Supabase SQL Editor 에서 supabase/migration-phase1-sales.sql 을 실행하세요.';
    }
    if (e.code === '42501' || /permission|policy/i.test(e.message || '')) return '권한이 없습니다. 관리자 계정(bbbxks@naver.com)으로 로그인했는지 확인하세요.';
    if (/Invalid login credentials/i.test(e.message || '')) return '이메일 또는 비밀번호가 올바르지 않습니다.';
    if (/Email not confirmed/i.test(e.message || '')) return '이메일 인증이 필요합니다. 받은 메일의 인증 링크를 먼저 열어 주세요.';
    return e.message || String(e);
  }

  /* ---------- 모달 ---------- */
  function openModal(title, body, foot, opts) {
    var root = $('#modalRoot');
    root.innerHTML =
      '<div class="modal" role="dialog" aria-modal="true">' +
        '<div class="modal-back" data-close></div>' +
        '<div class="modal-card' + (opts && opts.wide ? ' modal-card--wide' : '') + '">' +
          '<div class="modal-head"><h2>' + esc(title) + '</h2><button class="x" type="button" data-close aria-label="닫기">✕</button></div>' +
          '<div class="modal-body">' + body + '</div>' +
          '<div class="modal-foot">' + (foot || '<button class="btn" type="button" data-close>닫기</button>') + '</div>' +
        '</div>' +
      '</div>';
    var first = root.querySelector('input,select,textarea,button:not(.x)');
    if (first) window.setTimeout(function () { try { first.focus(); } catch (e) {} }, 30);
  }
  function closeModal() { $('#modalRoot').innerHTML = ''; }
  function confirmBox(msg, okLabel) {
    return new Promise(function (resolve) {
      openModal('확인', '<p style="font-size:13.5px;line-height:1.75">' + msg + '</p>',
        '<button class="btn" type="button" data-close>취소</button>' +
        '<button class="btn btn--danger" type="button" id="confirmOk">' + esc(okLabel || '확인') + '</button>');
      $('#confirmOk').addEventListener('click', function () { closeModal(); resolve(true); });
      $('#modalRoot').addEventListener('click', function (e) {
        if (e.target.closest('[data-close]')) resolve(false);
      }, { once: true });
    });
  }

  /* ============================================================
     인증 / 부트
     ============================================================ */
  function showLogin() {
    $('#app').hidden = true;
    $('#login').hidden = false;
    $('#boot').hidden = true;
    $('#loginForm').hidden = false;
    $('#forgotForm').hidden = true;
    $('#signupForm').hidden = true;
    $('#recoveryForm').hidden = true;
  }
  function showLoginPanel(which) {
    $('#loginForm').hidden = which !== 'login';
    $('#forgotForm').hidden = which !== 'forgot';
    $('#signupForm').hidden = which !== 'signup';
    $('#recoveryForm').hidden = which !== 'recovery';
    var err = $('#loginError'); if (err) err.hidden = true;
  }

  function enterApp(session) {
    S.session = session;
    $('#login').hidden = true;
    $('#boot').hidden = true;
    $('#app').hidden = false;
    renderNav();
    loadData();
  }

  function loadData(opts) {
    opts = opts || {};
    S.setupIssue = null;
    var prevDraft = S.draft, prevChannel = S.channel;
    var dirty = false;
    try { dirty = !!(prevDraft && prevChannel && JSON.stringify(prevDraft) !== JSON.stringify(prevChannel)); } catch (e) { dirty = false; }
    return B.api.loadAll().then(function (data) {
      S.channel = data.channel;
      S.draft = data.channel ? clone(data.channel) : null;
      S.items = data.items || [];
      S.partners = data.partners || [];
      S.cases = data.cases || [];
      S.selected = S.selected || {};
      /* 다른 목록을 새로고침해도 저장 안 한 설정 초안은 유지 */
      if (S.draft && dirty && prevDraft) S.draft = prevDraft;
      if (S.channel) ensureDraftShape();
      renderTopState();
      if (!opts.silent) renderView();
      return B.api.loadIntegration().then(function (ig) {
        S.integration = ig;
        return B.api.loadDailyMetrics(30).then(function (daily) {
          S.daily = Array.isArray(daily) ? daily : [];
          return loadInquiries();
        }).then(function () {
          return data;
        }).catch(function () { S.daily = []; return data; });
      }).catch(function () { return data; });
    }).catch(function (e) {
      S.setupIssue = e;
      S.channel = null;
      S.draft = null;
      S.items = [];
      S.partners = [];
      S.cases = [];
      renderTopState();
      if (!opts.silent) renderView();
      return null;
    });
  }

  function ensureDraftShape() {
    var d = S.draft;
    var base = DEFAULTS || {};
    ['hero', 'performance', 'why', 'audience', 'content_data', 'service', 'contact', 'sections', 'admin_settings'].forEach(function (k) {
      if (!d[k] || typeof d[k] !== 'object' || Array.isArray(d[k])) d[k] = clone(base[k === 'content_data' ? 'content' : k]) || {};
    });
    /* Phase 1 — 대행사 파트너십 · FAQ */
    if (!d.agency_partnership || typeof d.agency_partnership !== 'object' || Array.isArray(d.agency_partnership)) {
      d.agency_partnership = clone(base.agencyPartnership) || {};
    }
    if (!d.process_faqs || typeof d.process_faqs !== 'object' || Array.isArray(d.process_faqs)) {
      d.process_faqs = clone(base.processFaqs) || {};
    }
    if (!Array.isArray(d.agency_partnership.items)) d.agency_partnership.items = [];
    if (!Array.isArray(d.process_faqs.items)) d.process_faqs.items = [];
    if (!Array.isArray(d.categories) || !d.categories.length) {
      d.categories = clone((base.portfolio && base.portfolio.categories) || []);
    }
    if (!d.hero.total) d.hero.total = { approx: true, value: 1530, wan: '만', suffix: '회 달성' };
    if (!Array.isArray(d.hero.chips)) d.hero.chips = [];
    if (!d.contact.info) d.contact.info = [];
    if (!d.service.plans) d.service.plans = [];
    if (!Array.isArray(d.service.optionGroups)) {
      d.service.optionGroups = clone((base.service && base.service.optionGroups) || []);
    }
  }

  function renderTopState() {
    var name = (S.draft && S.draft.name) || '복대리 탐방';    $('#topName').textContent = name;
    var st = $('#topState');
    if (S.setupIssue) {
      st.className = 'pill pill--danger';
      st.textContent = 'DB 준비 필요';
      return;
    }
    if (!S.channel) {
      st.className = 'pill pill--warn';
      st.textContent = '초기 데이터 없음';
      return;
    }
    st.className = S.channel.is_published ? 'pill pill--ok' : 'pill pill--muted';
    st.textContent = S.channel.is_published ? '공개 중' : '초안';
  }

  /* ---------- Phase 1: 문의 ---------- */
  var INQ_STATUS = [
    { key: 'new', label: '신규' },
    { key: 'in_progress', label: '협의 중' },
    { key: 'quoted', label: '견적 발송' },
    { key: 'contracted', label: '계약 완료' },
    { key: 'closed', label: '종료' }
  ];
  function inqStatusLabel(key) {
    var hit = INQ_STATUS.filter(function (s) { return s.key === key; })[0];
    return hit ? hit.label : '신규';
  }
  function inqStatusOptions(cur) {
    return INQ_STATUS.map(function (s) {
      return '<option value="' + s.key + '"' + (s.key === cur ? ' selected' : '') + '>' + s.label + '</option>';
    }).join('');
  }
  function newInquiryCount() {
    return (S.inquiries || []).filter(function (i) { return i.status === 'new'; }).length;
  }
  function loadInquiries() {
    S.inquiriesMissing = false;
    if (!B.api.loadInquiries) { S.inquiries = []; return Promise.resolve(); }
    return B.api.loadInquiries(200).then(function (res) {
      S.inquiries = (res && res.rows) || [];
      S.inquiriesMissing = !!(res && res.missing);
      renderNav();
      if (S.view === 'inquiries') renderView();
      return true;
    }).catch(function (e) {
      S.inquiries = [];
      S.inquiriesMissing = !!(e && e.code === 'PGRST205');
      renderNav();
      return false;
    });
  }

  function renderNav() {
    var newCount = newInquiryCount();    $('#sideNav').innerHTML = MENU.map(function (m) {
      var badge = (m.key === 'inquiries' && newCount)
        ? '<span class="nav-badge">' + newCount + '</span>'
        : '';
      return '<button class="nav-item' + (S.view === m.key ? ' is-active' : '') + '" type="button" data-act="nav" data-val="' + m.key + '">' +
        '<span class="n-ico">' + m.ico + '</span>' + esc(m.label) + badge + '</button>';
    }).join('');
  }

  /* ============================================================
     뷰 렌더
     ============================================================ */
  function renderView() {
    renderNav();
    var html = '';
    switch (S.view) {
      case 'insights': html = viewInsights(); break;
      case 'inquiries': html = viewInquiries(); break;
      case 'agency': html = viewAgency(); break;
      case 'contents': html = viewContents(); break;
      case 'categories': html = viewCategories(); break;
      case 'brands': html = viewBrands(); break;
      case 'cases': html = viewCases(); break;
      case 'plans': html = viewPlans(); break;
      case 'settings': html = viewSettings(); break;
      case 'instagram': html = viewInstagram(); break;
      case 'backup': html = viewBackup(); break;
      default: html = viewDashboard();
    }
    $('#view').innerHTML = html;
    if (S.view === 'contents') {
      var q = $('#fq');
      if (q) q.value = S.filter.q;
    }
    $('#app').classList.remove('drawer-open');
  }

  function pageHead(title, desc, actions) {
    return '<div class="page-head"><div><h1>' + esc(title) + '</h1>' +
      (desc ? '<p>' + desc + '</p>' : '') + '</div>' +
      (actions ? '<div class="btn-row">' + actions + '</div>' : '') + '</div>';
  }

  function setupCard() {
    if (!S.setupIssue) return '';
    return '<div class="card setup-card">' +
      '<div class="card-head"><h2>DB 준비가 필요합니다</h2><span class="pill pill--warn">1회 설정</span></div>' +
      '<p class="card-sub">' + esc(errText(S.setupIssue)) + '</p>' +
      '<ol class="setup-steps" style="margin-top:12px">' +
        '<li>Supabase Dashboard → <b>SQL Editor</b> → 저장소의 <code>supabase/schema.sql</code> 전체 실행</li>' +
        '<li><b>Authentication → Users → Add user</b> 로 <b>bbbxks@naver.com</b> 관리자 계정 생성 (Auto Confirm 체크)</li>' +
        '<li>이 화면을 새로고침한 뒤 대시보드에서 <b>초기 데이터 DB에 불러오기</b> 클릭</li>' +
      '</ol>' +
      '<div class="btn-row" style="margin-top:14px"><button class="btn btn--solid" type="button" data-act="reload">새로고침</button>' +
      '<a class="btn" href="../supabase/schema.sql" target="_blank" rel="noopener">schema.sql 보기</a></div>' +
      '</div>';
  }

  /* ---------- 1. 대시보드 ---------- */
  function viewDashboard() {
    var d = S.draft;
    var pubCount = S.items.filter(function (i) { return i.is_public; }).length;
    var upd = S.channel && S.channel.updated_at
      ? new Date(S.channel.updated_at).toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' })
      : '—';
    var hiddenSections = SECTION_KEYS.filter(function (s) { return d && d.sections && d.sections[s.key] === false; });

    var html = pageHead('대시보드',
      '미디어킷 공개 상태와 콘텐츠 현황입니다. 저장한 내용은 공개 페이지에 바로 반영됩니다.',
      '<button class="btn" type="button" data-act="preview">미리보기</button>' +
      '<a class="btn btn--solid" href="../" target="_blank" rel="noopener">공개 미디어킷 ↗</a>');

    if (S.setupIssue) return html + setupCard();

    html += '<div class="stat-grid">' +
      stat('공개 상태', S.channel && S.channel.is_published ? '공개 중' : (S.channel ? '초안' : '미설정'),
        S.channel && S.channel.published_at ? '최종 반영 ' + new Date(S.channel.published_at).toLocaleDateString('ko-KR') : '') +
      stat('콘텐츠', fmt(S.items.length), '공개 ' + fmt(pubCount) + '개') +
      stat('브랜드 파트너', fmt(S.partners.length), '공개 ' + fmt(S.partners.filter(function (p) { return p.is_public; }).length) + '개') +
      stat('캠페인 사례', fmt(S.cases.length), '공개 ' + fmt(S.cases.filter(function (c) { return c.is_public; }).length) + '개') +
      stat('승인 대기 수치', fmt(syncedPendingCount()), '인스타 최신값 반영 전') +
      stat('신규 문의', fmt(newInquiryCount()), '전체 ' + fmt((S.inquiries || []).length) + '건') +
      stat('마지막 업데이트', '<span style="font-size:13px;font-weight:600">' + esc(upd) + '</span>', '') +
      '</div>';

    html += '<div class="split">';

    html += '<div class="card"><div class="card-head"><h2>공개 미디어킷</h2></div>' +
      '<p class="card-sub">광고주에게 공유하는 페이지입니다. 모든 저장이 실시간으로 반영되며, 아래 버튼은 캐시를 피해 새로 엽니다.</p>' +
      '<div class="btn-row" style="margin-top:12px">' +
        '<button class="btn" type="button" data-act="copy-link">주소 복사</button>' +
        '<button class="btn" type="button" data-act="preview">미리보기(새 탭)</button>' +
        '<a class="btn" href="../" target="_blank" rel="noopener">페이지 열기 ↗</a>' +
      '</div>' +
      (hiddenSections.length
        ? '<p class="hint">현재 비공개 섹션: ' + hiddenSections.map(function (s) { return esc(s.label); }).join(', ') + '</p>'
        : '<p class="hint">모든 섹션이 공개 중입니다.</p>') +
      '</div>';

    var syncPend = syncedPendingCount();
    var sy = igSummary();
    html += '<div class="card"><div class="card-head"><h2>인스타 자동 수집</h2>' +
      (sy.status === 'ok' ? '<span class="pill pill--ok">정상</span>' : sy.status === 'error' ? '<span class="pill pill--danger">오류</span>' : '<span class="pill pill--muted">기록 없음</span>') +
      '</div>' +
      '<p class="card-sub">마지막 수집 ' + esc(sy.last ? dtText(sy.last) : '없음') + ' · 공개 반영 ' + esc(sy.published ? dtText(sy.published) : '없음') + '</p>' +
      (syncPend ? '<div class="alert alert--info" style="margin-top:10px"><b>승인 대기 수치 ' + syncPend + '건</b> — 콘텐츠 관리에서 반영하세요.</div>' : '<p class="hint">승인을 기다리는 수치가 없습니다.</p>') +
      '<div class="btn-row" style="margin-top:12px">' +
        '<button class="btn" type="button" data-act="nav" data-val="insights">채널 인사이트</button>' +
        '<button class="btn" type="button" data-act="go-synced">콘텐츠 수치 승인</button>' +
      '</div></div>';

    html += '<div class="card"><div class="card-head"><h2>초기 데이터</h2></div>' +
      '<p class="card-sub">현재 미디어킷(data.js)의 수치·타깃·콘텐츠 11건·광고 상품을 DB로 한 번에 넣습니다. 이미 채널 데이터가 있으면 덮어쓰기 전에 확인합니다.</p>' +
      '<div class="btn-row" style="margin-top:12px">' +
        '<button class="btn btn--accent" type="button" data-act="seed">초기 데이터 DB에 불러오기</button>' +
      '</div>' +
      '<p class="hint">SQL 로 넣고 싶으면 저장소의 <code>supabase/seed.sql</code> 을 SQL Editor 에서 실행하세요.</p>' +
      '</div>';

    html += '</div>';

    html += '<div class="card"><div class="card-head"><h2>설정 체크리스트</h2></div><ul class="checklist">' +
      ck(!!S.channel, '채널 데이터', S.channel ? '연결됨' : '초기 데이터를 불러오세요') +
      ck(S.items.length > 0, '콘텐츠 등록', S.items.length + '건') +
      ck(!!(S.draft && S.draft.categories && S.draft.categories.length), '업종 카테고리', (S.draft && S.draft.categories ? S.draft.categories.length : 0) + '개') +
      igChecklistItem() +
      '</ul></div>';

    return html;
  }
  function igChecklistItem() {
    var st = (S.channel && S.channel.ig_sync_status) || {};
    var last = (S.channel && S.channel.ig_last_synced_at) || st.synced_at;
    var syncPend = syncedPendingCount();
    var tail = syncPend ? ' · 승인 대기 수치 ' + syncPend + '건' : '';
    if (st.status === 'ok') {
      return ck(!syncPend, '인스타 자동 수집', '마지막 ' + dtText(last) + ' · 팔로워 ' + fmt(st.followers_count) + ' · 이번 ' + fmt(st.collected) + '건' + tail);
    }
    if (st.status === 'error') {
      return ck(false, '인스타 자동 수집', '오류 — [인스타그램 연동] 메뉴에서 원인 확인');
    }
    var pending = S.items.filter(function (i) { return i.sync_source === 'instagram' && !i.is_public; }).length;
    if (pending) return ck(false, '인스타 자동 수집', '수집 대기 ' + pending + '건 — 공개 여부를 골라 주세요');
    return ck(false, '인스타 자동 수집', '설정 필요 — 인스타그램 연동 메뉴에서 GitHub Secrets 안내');
  }

  function stat(label, value, foot) {    return '<div class="stat"><p class="s-label">' + esc(label) + '</p>' +
      '<p class="s-value">' + value + '</p>' +
      (foot ? '<p class="s-foot">' + esc(foot) + '</p>' : '') + '</div>';
  }
  function ck(on, label, note) {
    return '<li><span class="ck ' + (on ? 'ck--on' : 'ck--off') + '">' + (on ? '✓' : '·') + '</span>' +
      '<span><b style="font-weight:600">' + esc(label) + '</b> — ' + esc(note) + '</span></li>';
  }

  /* ---------- 폼 도우미 ---------- */
  function f(label, inner, hint) {
    return '<label class="f"><span class="f-label">' + esc(label) + '</span>' + inner +
      (hint ? '<span class="f-hint">' + hint + '</span>' : '') + '</label>';
  }
  function tf(path, v, ph) {
    return '<input type="text" data-path="' + path + '" value="' + esc(v == null ? '' : v) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '>';
  }
  function nf(path, v, ph) {
    return '<input type="number" data-path="' + path + '" value="' + (v == null ? '' : esc(v)) + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '>';
  }
  function df(path, v) {
    return '<input type="date" data-path="' + path + '" value="' + esc(v || '') + '">';
  }
  function af(path, v, rows) {
    return '<textarea data-path="' + path + '" rows="' + (rows || 3) + '">' + esc(v == null ? '' : v) + '</textarea>';
  }
  function cb(path, on, label) {
    return '<label class="check"><input type="checkbox" data-path="' + path + '"' + (on ? ' checked' : '') + '> ' + esc(label) + '</label>';
  }
  /* select — options: [{id, label}] */
  function sel(path, cur, options) {
    return '<select data-path="' + path + '" style="width:100%">' + options.map(function (o) {
      return '<option value="' + esc(o.id) + '"' + (String(cur) === String(o.id) ? ' selected' : '') + '>' + esc(o.label) + '</option>';
    }).join('') + '</select>';
  }
  function ro(v, ph) {
    return '<input type="text" value="' + esc(v == null ? '' : v) + '" placeholder="' + esc(ph || '') + '" disabled>';
  }

  /* ============================================================
     4단계 — 자동 수집 수치 ↔ 공개 수치 비교·승인 반영
     ============================================================ */

  var CITY_KO = {
    Seoul: '서울', Incheon: '인천', Hwaseong: '화성', Suwon: '수원', Seongnam: '성남',
    Geoje: '거제', Yongin: '용인', Busan: '부산', Daejeon: '대전', Goyang: '고양',
    Gimpo: '김포', Nonsan: '논산', Daegu: '대구', Namyangju: '남양주', Ansan: '안산',
    Bucheon: '부천', Pyeongtaek: '평택', Seosan: '서산', Uijeongbu: '의정부', Paju: '파주',
    Yangju: '양주', Changwon: '창원', Chungju: '충주', Cheonan: '천안', Icheon: '이천',
    Gwangju: '광주', Anyang: '안양', Gyeongju: '경주', Dangjin: '당진', Haman: '함안',
    Siheung: '시흥', Jeonju: '전주', Cheongju: '청주', Yanggu: '양구', Jincheon: '진천',
    Eumseong: '음성', Gimhae: '김해', Pocheon: '포천', Iksan: '익산', Jeongeup: '정읍',
    Ulsan: '울산', Jeju: '제주', Sejong: '세종', Chuncheon: '춘천', Wonju: '원주',
    Mokpo: '목포', Yeosu: '여수', Suncheon: '순천', Pohang: '포항', Gumi: '구미',
    Andong: '안동', Jinju: '진주', Yangsan: '양산', Miryang: '밀양', Gimcheon: '김천',
    Gunsan: '군산', Gwangmyeong: '광명', Hanam: '하남', Guri: '구리', Osan: '오산',
    Gunpo: '군포', Uiwang: '의왕', Gwacheon: '과천', Dongducheon: '동두천', Pochun: '포천'
  };

  function igSummary() {
    var st = (S.channel && S.channel.ig_sync_status) || {};
    var ig = (S.integration && S.integration.instagram) || {};
    var api = ig.api || {};
    return {
      st: st, api: api,
      token: st.token || api.token || {},
      last: (S.channel && S.channel.ig_last_synced_at) || st.synced_at || api.last_synced_at || '',
      published: (S.channel && S.channel.metrics_published_at) || '',
      error: (st.error && st.error.message) || api.last_error || '',
      status: st.status || api.status || '',
      a30: st.last_30d || api.last_30d || null,
      a90: st.last_90d || api.last_90d || null,
      metrics: st.metrics || {}
    };
  }

  function metricByLabel(metrics, label) {
    var list = Array.isArray(metrics) ? metrics : [];
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].label === label) return list[i];
    return null;
  }

  function metricText(m) {
    if (!m) return '';
    if (m.badge) return String(m.badge);
    var v = Number(m.value);
    if (!isFinite(v)) return String(m.value == null ? '' : m.value);
    var s = m.decimals ? v.toFixed(Number(m.decimals)) : String(Math.round(v));
    return (m.approx ? '약 ' : '') + s + (m.unit || '');
  }

  function followerMetric(n) {
    var v = Number(n);
    if (!isFinite(v)) return null;
    if (v >= 1000000) {
      var mm = Math.round(v / 100000) / 10;
      return { value: mm, unit: 'M+', decimals: mm % 1 ? 1 : 0 };
    }
    if (v >= 1000) {
      var k = v / 1000;
      var kk = k >= 100 ? Math.round(k) : Math.round(k * 10) / 10;
      return { value: kk, unit: 'K+', decimals: kk % 1 ? 1 : 0 };
    }
    return { value: v, unit: '명', decimals: 0 };
  }

  /** 10,000 이상은 '만' 단위로 (예: 1,936,709 → 193.7만) */
  function manMetric(n, suffix) {
    var v = Number(n);
    if (!isFinite(v)) return null;
    if (v >= 10000) {
      return { value: Math.round(v / 1000) / 10, unit: '만' + (suffix || ''), decimals: 1 };
    }
    return { value: v, unit: suffix || '', decimals: 0 };
  }

  function dailySum(key, days) {
    var rows = (S.daily || []).filter(function (r) { return r && r[key] != null; });
    if (days) rows = rows.slice(-days);
    if (!rows.length) return null;
    return rows.reduce(function (s, r) { return s + Number(r[key]); }, 0);
  }

  function cityKo(key) {
    var first = String(key || '').split(',')[0].trim();
    return CITY_KO[first] || first || '기타';
  }

  function regionRowsFrom(cityRows, topN) {
    if (!Array.isArray(cityRows) || !cityRows.length) return null;
    var total = 0;
    cityRows.forEach(function (r) { var v = Number(r.value); if (isFinite(v)) total += v; });
    if (!total) return null;
    var sorted = cityRows.slice().sort(function (a, b) { return Number(b.value) - Number(a.value); });
    var n = Math.min(topN || 3, sorted.length);
    var used = 0;
    var rows = [];
    for (var i = 0; i < n; i++) {
      var v = Number(sorted[i].value) || 0;
      used += v;
      rows.push({
        name: cityKo(sorted[i].key),
        value: Math.round(v / total * 1000) / 10,
        key: i === 0
      });
    }
    rows.push({ name: '기타', value: Math.round((total - used) / total * 1000) / 10, rest: true });
    return rows;
  }

  function genderShare(rows) {
    var f = 0, m = 0;
    (rows || []).forEach(function (r) {
      var v = Number(r.value) || 0;
      if (r.key === 'F') f += v;
      else if (r.key === 'M') m += v;
    });
    if (!f && !m) return null;
    var fp = Math.round(f / (f + m) * 100);
    return { female: fp, male: 100 - fp, female_raw: Math.round(f / (f + m) * 1000) / 10 };
  }

  function topAgeBand(rows) {
    if (!Array.isArray(rows) || !rows.length) return null;
    var total = 0;
    rows.forEach(function (r) { var v = Number(r.value); if (isFinite(v)) total += v; });
    var sorted = rows.slice().sort(function (a, b) { return Number(b.value) - Number(a.value); });
    var top = sorted[0];
    var key = String(top.key || '');
    var label = /\+$/.test(key) ? key : key.replace(/-/g, '~') + '세';
    return {
      band: key,
      label: label,
      share: total ? Math.round(Number(top.value) / total * 1000) / 10 : null
    };
  }

  /** 공개 중인 값 vs 인스타 최신 수집 값 — 비교 표 행 */
  function insRows() {
    var s = igSummary();
    var st = s.st;
    var perf = (S.draft && S.draft.performance) || {};
    var aud = (S.draft && S.draft.audience) || {};
    var m = perf.metrics || [];
    var rows = [];

    rows.push({
      key: 'followers', group: '채널 규모', label: '인스타그램 팔로워',
      pub: metricText(metricByLabel(m, '인스타그램 팔로워')) || '공개 안 함',
      latest: st.followers_count != null ? fmt(st.followers_count) + '명' : '—',
      can: st.followers_count != null,
      note: '공개 표기는 10K+ 형태로 바꿔 반영합니다.'
    });

    var a30 = s.a30, a90 = s.a90;
    rows.push({
      key: 'reach30', group: '도달 · 조회', label: '최근 30일 도달 계정',
      pub: metricText(metricByLabel(m, '최근 30일 도달 계정')) || '공개 안 함',
      latest: a30 && a30.reach != null ? fmt(a30.reach) + '명' + (a30.days ? ' · ' + a30.days + '일분' : '') : '—',
      can: !!(a30 && a30.reach != null),
      note: '일별 도달을 더한 기간 합계입니다.'
    });
    rows.push({
      key: 'reach90', group: '도달 · 조회', label: '최근 90일 도달 계정',
      pub: metricText(metricByLabel(m, '최근 90일 도달 계정')) || '공개 안 함',
      latest: a90 && a90.reach != null
        ? fmt(a90.reach) + '명' + (a90.partial ? ' · 수집 ' + a90.days + '일분(부분)' : '')
        : '—',
      can: !!(a90 && a90.reach != null),
      warn: !!(a90 && a90.partial),
      note: a90 && a90.partial ? '아직 90일치가 쌓이지 않아 실제 90일보다 적게 계산됩니다.' : '일별 도달을 더한 기간 합계입니다.'
    });
    rows.push({
      key: 'views30', group: '도달 · 조회', label: '최근 30일 조회수',
      pub: metricText(metricByLabel(m, '최근 30일 조회수')) || '공개 안 함',
      latest: a30 && a30.views != null ? fmt(a30.views) + '회' : '—',
      can: !!(a30 && a30.views != null),
      note: a30 && a30.views_source === 'range_total' ? '기간 합계(total_value)로 받은 값입니다.' : '일별 조회수를 더한 값입니다.'
    });
    rows.push({
      key: 'views90', group: '도달 · 조회', label: '최근 90일 조회수',
      pub: metricText(metricByLabel(m, '최근 90일 조회수')) || '공개 안 함',
      latest: a90 && a90.views != null ? fmt(a90.views) + '회' : '—',
      can: !!(a90 && a90.views != null),
      note: a90 && a90.views == null ? '일별 조회수가 60일 이상 쌓인 뒤 제공됩니다.' : '일별 조회수를 더한 값입니다.'
    });

    var pv = (s.metrics.range_totals && s.metrics.range_totals.profile_views != null)
      ? s.metrics.range_totals.profile_views
      : dailySum('profile_views', 30);
    rows.push({
      key: 'profile_views', group: '도달 · 조회', label: '최근 30일 프로필 방문',
      pub: metricText(metricByLabel(m, '최근 30일 프로필 방문')) || '공개 안 함',
      latest: pv != null ? fmt(pv) + '회' : '—',
      can: pv != null,
      note: 'profile_views 지표가 지원될 때만 표시됩니다.'
    });

    var g = genderShare(st.audience && st.audience.gender);
    var pubG = aud.gender && aud.gender.rows && aud.gender.rows[0];
    rows.push({
      key: 'gender', group: '타깃 분포', label: '팔로워 성별 분포',
      pub: pubG ? '여 ' + pubG.female + '% · 남 ' + pubG.male + '%' : '공개 안 함',
      latest: g ? '여 ' + g.female + '% · 남 ' + g.male + '%' : '—',
      can: !!g,
      note: '성별 미상(U)을 제외한 F·M 비율입니다.'
    });

    var age = topAgeBand(st.audience && st.audience.age);
    var pubA = aud.ageHighlights && aud.ageHighlights[0];
    rows.push({
      key: 'age', group: '타깃 분포', label: '핵심 소비자 연령층',
      pub: pubA ? pubA.value : '공개 안 함',
      latest: age ? age.label + (age.share != null ? ' (' + age.share + '%)' : '') : '—',
      can: !!age,
      note: '팔로워 인구통계에서 가장 큰 연령대입니다.'
    });

    var region = regionRowsFrom(st.audience && st.audience.city, 3);
    var pubR = aud.region && aud.region.groups && aud.region.groups[0] && aud.region.groups[0].rows;
    rows.push({
      key: 'region', group: '타깃 분포', label: '팔로워 주요 지역',
      pub: pubR && pubR.length
        ? pubR.slice(0, 3).map(function (r) { return r.name + ' ' + Number(r.value).toFixed(1) + '%'; }).join(' · ')
        : '공개 안 함',
      latest: region && region.length
        ? region.slice(0, 3).map(function (r) { return r.name + ' ' + r.value.toFixed(1) + '%'; }).join(' · ')
        : '—',
      can: !!region,
      note: '지역을 알 수 있는 팔로워 기준 비율입니다.'
    });

    return rows;
  }

  /** 반영할 항목을 모아 저장용 패치를 만듭니다 */
  function buildInsightPatch(keys) {
    var s = igSummary();
    var d = clone(S.draft || {});
    var perf = d.performance || {};
    perf.metrics = Array.isArray(perf.metrics) ? perf.metrics : [];
    var aud = d.audience || {};
    var applied = [];
    var chips = { reach90: null, region: null, age: null };

    function has(k) { return keys.indexOf(k) !== -1; }
    function put(label, obj) {
      var hit = null;
      for (var i = 0; i < perf.metrics.length; i++) {
        if (perf.metrics[i] && perf.metrics[i].label === label) { hit = perf.metrics[i]; break; }
      }
      if (hit) Object.assign(hit, obj);
      else perf.metrics.push(Object.assign({ label: label, level: 'sub' }, obj));
    }
    function count(key, label, n, suffix, note) {
      if (!has(key) || n == null) return false;
      var mm = manMetric(n, suffix);
      if (!mm) return false;
      put(label, { value: mm.value, unit: mm.unit, decimals: mm.decimals, approx: false, note: note || '' });
      applied.push(label);
      return true;
    }

    if (has('followers') && s.st.followers_count != null) {
      var fm = followerMetric(s.st.followers_count);
      if (fm) {
        put('인스타그램 팔로워', { value: fm.value, unit: fm.unit, decimals: fm.decimals, approx: false });
        applied.push('팔로워');
      }
    }

    count('reach30', '최근 30일 도달 계정', s.a30 && s.a30.reach, '', '최근 30일(Instagram)');
    if (count('reach90', '최근 90일 도달 계정', s.a90 && s.a90.reach, '',
      s.a90 && s.a90.partial ? '수집 ' + s.a90.days + '일분(부분)' : '최근 90일(Instagram)')) {
      chips.reach90 = '최근 90일 도달 ' + (Number(s.a90.reach) / 10000).toFixed(1) + '만';
    }
    count('views30', '최근 30일 조회수', s.a30 && s.a30.views, ' 회', '최근 30일(Instagram)');
    count('views90', '최근 90일 조회수', s.a90 && s.a90.views, ' 회', '최근 90일(Instagram)');
    var pv = (s.metrics.range_totals && s.metrics.range_totals.profile_views != null)
      ? s.metrics.range_totals.profile_views
      : dailySum('profile_views', 30);
    count('profile_views', '최근 30일 프로필 방문', pv, '', '최근 30일(Instagram)');

    if (has('gender')) {
      var g = genderShare(s.st.audience && s.st.audience.gender);
      if (g) {
        if (!aud.gender) aud.gender = { title: '성별 분포', caption: '팔로워 기준', rows: [] };
        if (!Array.isArray(aud.gender.rows)) aud.gender.rows = [];
        var grow = aud.gender.rows[0] || { label: '팔로워' };
        grow.label = grow.label || '팔로워';
        grow.female = g.female;
        grow.male = g.male;
        aud.gender.rows[0] = grow;
        applied.push('성별 분포');
      }
    }

    if (has('age')) {
      var age = topAgeBand(s.st.audience && s.st.audience.age);
      if (age) {
        if (!Array.isArray(aud.ageHighlights) || !aud.ageHighlights.length) {
          aud.ageHighlights = [{ label: '핵심 소비자 연령층' }];
        }
        aud.ageHighlights[0] = Object.assign({}, aud.ageHighlights[0], {
          label: aud.ageHighlights[0].label || '핵심 소비자 연령층',
          value: age.label
        });
        applied.push('연령층');
        chips.age = '핵심 ' + age.label;
      }
    }

    if (has('region')) {
      var region = regionRowsFrom(s.st.audience && s.st.audience.city, 3);
      if (region) {
        if (!aud.region) aud.region = { title: '지역 분포', caption: '주요 지역 기준 · 서울 강조', groups: [] };
        if (!Array.isArray(aud.region.groups)) aud.region.groups = [];
        var grp = aud.region.groups[0] || { label: '팔로워 주요 지역', rows: [] };
        grp.label = grp.label || '팔로워 주요 지역';
        grp.rows = region;
        aud.region.groups[0] = grp;
        applied.push('지역 분포');
        chips.region = '서울 팔로워 ' + region[0].value.toFixed(1) + '%';
      }
    }

    /* 히어로 칩 — 새 값과 어긋나는 문구만 조용히 맞춥니다 */
    if ((chips.reach90 || chips.region || chips.age) && d.hero && Array.isArray(d.hero.chips)) {
      d.hero.chips = d.hero.chips.map(function (c) {
        var t = String(c);
        if (/^최근 90일 도달/.test(t) && chips.reach90) return chips.reach90;
        if (/^서울 팔로워/.test(t) && chips.region) return chips.region;
        if (/^핵심 \d/.test(t) && chips.age) return chips.age;
        return c;
      });
    }

    d.performance = perf;
    d.audience = aud;
    return { draft: d, applied: applied };
  }

  async function applyInsights(keys, okMsg) {
    if (!S.channel) { toast('초기 데이터를 먼저 불러오세요.', 'error'); return false; }
    var built = buildInsightPatch(keys);
    if (!built.applied.length) {
      toast('반영할 수집 수치가 없습니다. 인스타 자동 수집이 먼저 실행되어야 합니다.', 'error');
      return false;
    }
    var d = built.draft;
    prepareListsForSave(d);
    var patch = channelPatch(d);
    patch.metrics_published_at = new Date().toISOString();
    try {
      var row = await B.api.saveChannel(patch);
      S.channel = row;
      S.draft = clone(row);
      ensureDraftShape();
      renderTopState();
      renderView();
      toast((okMsg || (built.applied.join(' · ') + ' 반영 완료')) + ' — 공개 페이지에 바로 적용됩니다.', 'ok');
      return true;
    } catch (e) {
      toast(errText(e), 'error');
      return false;
    }
  }

  /* ---------- 콘텐츠: 개별 승인 ---------- */

  function syncedDiff(it) {
    var sm = it && it.synced_metrics;
    if (!sm || typeof sm !== 'object') return [];
    return ['views', 'reach', 'likes', 'comments', 'saves', 'shares'].filter(function (k) {
      if (sm[k] == null) return false;
      if (it[k] == null) return true;
      return Number(sm[k]) !== Number(it[k]);
    });
  }

  function syncedPatch(it) {
    var sm = it.synced_metrics || {};
    var patch = {};
    ['views', 'reach', 'likes', 'comments', 'saves', 'shares'].forEach(function (k) {
      if (sm[k] != null) patch[k] = sm[k];
    });
    if (!it.thumb_url && sm.thumb_url) patch.thumb_url = sm.thumb_url;
    patch.metrics_updated_at = sm.synced_at ? String(sm.synced_at).slice(0, 10) : today();
    return patch;
  }

  function syncedPendingCount() {
    return S.items.filter(function (i) { return syncedDiff(i).length > 0; }).length;
  }

  async function applySyncedItems(ids, confirmed) {
    var list = (ids || []).map(function (id) {
      return S.items.filter(function (x) { return x.id === id; })[0];
    }).filter(function (it) { return it && syncedDiff(it).length > 0; });
    if (!list.length) { toast('반영할 최신 수집 수치가 없습니다.', 'error'); return; }

    if (!confirmed && list.length > 1) {
      var ok = await confirmBox(
        '<b>' + list.length + '개 콘텐츠</b>의 공개 수치를 인스타 최신 수집 값으로 바꿉니다.<br>' +
        '제목·브랜드·카테고리·협업 구분·공개 여부·지표 공개 설정은 그대로 두고 조회·도달·저장·공유만 반영합니다.',
        '수치 반영');
      if (!ok) return;
    }

    var done = 0, failed = 0;
    toast(list.length + '건 수치 반영 중…');
    for (var i = 0; i < list.length; i++) {
      try {
        await B.api.updateRow('portfolio_items', list[i].id, syncedPatch(list[i]));
        done++;
      } catch (e) {
        failed++;
      }
    }
    toast(done + '건의 공개 수치를 반영했습니다.' + (failed ? ' (' + failed + '건 실패)' : ''), failed ? 'error' : 'ok');
    await loadData({ silent: true });
    renderView();
  }

  /* ---------- 자동 수집 · 공개 반영 상태 패널 ---------- */

  function tokenLabel(token) {
    if (!token) return '—';
    if (token.expires_at) {
      return '만료 ' + String(token.expires_at).slice(0, 10) +
        (token.days_left != null ? ' (' + token.days_left + '일 남음)' : '');
    }
    if (token.valid === true) return '장기 토큰 · 만료 없음';
    if (token.note) return String(token.note);
    return '—';
  }

  function syncPanel() {
    var s = igSummary();
    var token = s.token || {};
    var rows = insRows();
    var canAll = rows.filter(function (r) { return r.can; }).length;
    var pending = syncedPendingCount();
    var detail = s.st.metrics || {};
    var supported = detail.supported || {};
    var metricNotes = (detail.notes || []).slice(0, 4);

    var statusPill = s.status === 'ok'
      ? '<span class="pill pill--ok">수집 정상</span>'
      : s.status === 'error'
        ? '<span class="pill pill--danger">수집 오류</span>'
        : '<span class="pill pill--muted">수집 기록 없음</span>';

    var html = '<div class="card sync-card">' +
      '<div class="card-head"><h2>자동 수집 · 공개 반영 상태</h2>' + statusPill + '</div>' +
      '<div class="sync-grid">' +
        '<div class="sync-cell"><span>마지막 자동 수집</span><b>' + esc(s.last ? dtText(s.last) : '아직 없음') + '</b>' +
          '<i>' + (s.st.collected != null ? '게시물 ' + fmt(s.st.collected) + '건 · 새 ' + fmt(s.st.new_items || 0) + '건' : 'GitHub Actions 매일 06:00') + '</i></div>' +
        '<div class="sync-cell"><span>공개 데이터 반영</span><b>' + esc(s.published ? dtText(s.published) : '반영 기록 없음') + '</b>' +
          '<i>관리자가 승인한 시각</i></div>' +
        '<div class="sync-cell"><span>승인 대기 콘텐츠</span><b>' + fmt(pending) + '건</b>' +
          '<i>' + (pending ? '콘텐츠 관리에서 수치를 반영하세요' : '모두 최신 상태') + '</i></div>' +
        '<div class="sync-cell"><span>토큰</span><b>' + esc(tokenLabel(token)) + '</b>' +
          '<i>' + esc(token.source === 'token_override' ? 'DB 보관 토큰 사용 중' : token.source === 'refreshed' ? '이번 실행에서 연장됨' : 'GitHub Secrets 토큰') + '</i></div>' +
      '</div>';

    if (s.error) {
      html += '<div class="alert alert--error" style="margin-top:12px"><b>마지막 수집 오류</b><br>' + esc(s.error) + '</div>';
    }
    if (token.note && /실패|확인|없/.test(token.note)) {
      html += '<div class="alert alert--info" style="margin-top:12px"><b>토큰 점검</b> — ' + esc(token.note) + '</div>';
    }
    if (!s.last) {
      html += '<div class="alert alert--info" style="margin-top:12px">아직 자동 수집 기록이 없습니다. <b>인스타그램 연동</b> 메뉴의 1회 설정을 마치고 수집을 한 번 실행해 주세요.</div>';
    }

    /* 비교 표 */
    html += '<div class="cmp-head">' +
      '<div><h3>공개 중 수치 vs 인스타 최신 수집</h3><p class="card-sub">항목별로 반영하거나 전체를 한 번에 반영할 수 있습니다. 반영 전에는 공개 페이지 수치가 바뀌지 않습니다.</p></div>' +
      '<button class="btn btn--solid btn--xs" type="button" data-act="apply-insight-all"' + (canAll ? '' : ' disabled') + '>전체 지표 일괄 반영' + (canAll ? ' (' + canAll + ')' : '') + '</button>' +
    '</div>';

    html += '<div class="table-wrap"><table class="table cmp-table"><thead><tr><th>지표</th><th>현재 공개</th><th>인스타 최신 수집</th><th class="cmp-act-col">반영</th></tr></thead><tbody>';
    var lastGroup = '';
    rows.forEach(function (r) {
      if (r.group !== lastGroup) {
        html += '<tr class="cmp-group"><td colspan="4">' + esc(r.group) + '</td></tr>';
        lastGroup = r.group;
      }
      html += '<tr>' +
        '<td><b>' + esc(r.label) + '</b>' + (r.note ? '<span class="cmp-note">' + esc(r.note) + '</span>' : '') + '</td>' +
        '<td class="cmp-pub">' + esc(r.pub) + '</td>' +
        '<td class="cmp-new' + (r.warn ? ' is-warn' : '') + '">' + esc(r.latest) + '</td>' +
        '<td class="cmp-act-col">' +
          (r.can
            ? '<button class="btn btn--xs" type="button" data-act="apply-insight" data-val="' + esc(r.key) + '">반영</button>'
            : '<span class="hint">값 없음</span>') +
        '</td>' +
      '</tr>';
    });
    html += '</tbody></table></div>';

    if (metricNotes.length) {
      html += '<p class="hint" style="margin-top:10px">수집 메모 — ' + metricNotes.map(esc).join(' · ') + '</p>';
    }
    if (supported && Object.keys(supported).length) {
      var labels = { follower_count: '팔로워', reach: '도달', views: '조회수', profile_views: '프로필 방문', accounts_engaged: '참여 계정' };
      html += '<p class="hint">지표 수집 방식 — ' + Object.keys(supported).map(function (k) {
        var v = supported[k];
        var state = v === 'unsupported' ? '미지원' : v === 'empty' ? '값 없음' : v;
        return (labels[k] || k) + ' ' + state;
      }).join(' · ') + '</p>';
    }

    html += '</div>';
    return html;
  }

  function sparkline(rows, key, label) {
    var vals = rows.map(function (r) { return r[key]; })
      .filter(function (v) { return v != null; })
      .map(Number);
    if (!vals.length) {
      return '<div class="spark"><span>' + esc(label) + '</span><p class="hint" style="margin:6px 0 0">수집 값 없음</p></div>';
    }
    var max = Math.max.apply(null, vals);
    var min = Math.min.apply(null, vals);
    var w = 240, h = 44;
    var step = vals.length > 1 ? w / (vals.length - 1) : 0;
    var pts = vals.map(function (v, i) {
      var y = h - 3 - ((v - min) / ((max - min) || 1)) * (h - 10);
      return (i * step).toFixed(1) + ',' + y.toFixed(1);
    }).join(' ');
    return '<div class="spark"><span>' + esc(label) + '</span>' +
      '<svg viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">' +
        '<polyline points="' + pts + '" fill="none" stroke="currentColor" stroke-width="1.8" vector-effect="non-scaling-stroke"/>' +
      '</svg><b>' + fmt(vals[vals.length - 1]) + '</b></div>';
  }

  function dailyTrendCard() {
    var rows = (S.daily || []).slice(-14);
    if (!rows.length) {
      return '<div class="card"><div class="card-head"><h2>일별 수집 추이</h2><span class="card-sub">ig_daily_metrics</span></div>' +
        '<p class="card-sub">아직 일별 기록이 없습니다. 자동 수집이 한 번 실행되면 날짜별 팔로워·도달·조회수가 쌓입니다.</p></div>';
    }
    var html = '<div class="card"><div class="card-head"><h2>일별 수집 추이</h2>' +
      '<span class="card-sub">최근 ' + rows.length + '일 · ig_daily_metrics</span></div>' +
      '<div class="spark-grid">' +
        sparkline(rows, 'reach', '도달') +
        sparkline(rows, 'views', '조회수') +
        sparkline(rows, 'profile_views', '프로필 방문') +
      '</div>' +
      '<div class="table-wrap" style="margin-top:14px"><table class="table"><thead><tr>' +
        '<th>날짜</th><th class="num">팔로워</th><th class="num">도달</th><th class="num">조회수</th><th class="num">프로필 방문</th>' +
      '</tr></thead><tbody>';
    rows.slice().reverse().forEach(function (r) {
      html += '<tr><td>' + esc(r.metric_date) + '</td>' +
        '<td class="num">' + fmt(r.followers_count) + '</td>' +
        '<td class="num">' + fmt(r.reach) + '</td>' +
        '<td class="num">' + fmt(r.views) + '</td>' +
        '<td class="num">' + fmt(r.profile_views) + '</td></tr>';
    });
    html += '</tbody></table></div>' +
      '<p class="hint">값이 없는 날짜는 — 로 표시됩니다. 조회수는 Meta API 가 total_value 방식으로만 제공하는 경우 하루 단위로 다시 조회해 채웁니다.</p></div>';
    return html;
  }

  /* ---------- 2. 채널 인사이트 ---------- */
  function viewInsights() {
    if (S.setupIssue) return pageHead('채널 인사이트', '성과 수치와 타깃 분포를 수정합니다.') + setupCard();
    if (!S.channel) return pageHead('채널 인사이트') + emptyChannel();

    var p = S.draft.performance || {};
    var a = S.draft.audience || {};
    var html = pageHead('채널 인사이트',
      '자동 수집된 최신 수치와 공개 중인 수치를 비교하고, 반영할 항목만 골라 승인합니다. 승인 전에는 공개 페이지 수치가 바뀌지 않습니다.',
      '<button class="btn btn--solid" type="button" data-act="save-insights">직접 수정 저장</button>');

    html += syncPanel();
    html += dailyTrendCard();

    html += '<div class="card"><div class="card-head"><h2>직접 수정</h2><span class="card-sub">승인 없이 공개 수치를 직접 고칩니다</span></div><div class="form-row form-row--3">' +
      f('기준일 (표시용)', tf('as_of', S.draft.as_of, '2026.12.07')) +
      f('출처', tf('source', S.draft.source, 'Instagram Insights')) +
      f('페이지 라벨', tf('label', S.draft.label, 'MEDIA KIT 2026')) +
      '</div>' +
      f('집계 기준 각주', af('performance.footnote', p.footnote, 2)) +
      '</div>';

    html += '<div class="card"><div class="card-head"><h2>핵심 성과 수치</h2><span class="card-sub">히어로 큰 숫자는 아래 "최근 6개월 누적 조회수"와 연동됩니다.</span></div>';
    (p.metrics || []).forEach(function (m, i) {
      html += '<div style="padding:12px 0;border-bottom:1px solid var(--line-2)">' +
        '<p style="font-size:12.5px;font-weight:600;margin-bottom:8px">' + esc(m.label) +
          (m.level === 'primary' ? ' <span class="chip chip--paid">대표</span>' : '') + '</p>' +
        '<div class="form-row form-row--3">' +
          f('값', nf('performance.metrics.' + i + '.value', m.value)) +
          f('소수 자릿수', nf('performance.metrics.' + i + '.decimals', m.decimals || 0)) +
          f('단위', tf('performance.metrics.' + i + '.unit', m.unit)) +
        '</div>' +
        '<div class="form-row">' +
          f('보조 표기', tf('performance.metrics.' + i + '.note', m.note)) +
          '<div style="padding-top:22px">' + cb('performance.metrics.' + i + '.approx', !!m.approx, '"약" 붙이기') + '</div>' +
        '</div>' +
      '</div>';
    });
    html += '</div>';

    html += '<div class="card"><div class="card-head"><h2>성별 분포</h2></div>';
    (a.gender && a.gender.rows ? a.gender.rows : []).forEach(function (r, i) {
      html += '<div class="form-row form-row--3" style="align-items:end;margin-bottom:8px">' +
        f('구분', tf('audience.gender.rows.' + i + '.label', r.label)) +
        f('여성 %', nf('audience.gender.rows.' + i + '.female', r.female)) +
        f('남성 %', nf('audience.gender.rows.' + i + '.male', r.male)) +
        '</div>';
    });
    html += '</div>';

    html += '<div class="card"><div class="card-head"><h2>지역 분포</h2><span class="card-sub">서울 강조는 "강조" 체크로 조정합니다.</span></div>';
    (a.region && a.region.groups ? a.region.groups : []).forEach(function (g, gi) {
      html += '<div style="margin-bottom:14px"><p style="font-size:12.5px;font-weight:600;margin-bottom:8px">' + esc(g.label) + '</p><div class="table-wrap"><table class="table"><thead><tr><th>지역</th><th>비중(%)</th><th>강조</th><th>기타</th><th></th></tr></thead><tbody>';
      (g.rows || []).forEach(function (r, ri) {
        var base = 'audience.region.groups.' + gi + '.rows.' + ri;
        html += '<tr>' +
          '<td>' + tf(base + '.name', r.name) + '</td>' +
          '<td class="num">' + nf(base + '.value', r.value) + '</td>' +
          '<td>' + cb(base + '.key', !!r.key, '강조') + '</td>' +
          '<td>' + cb(base + '.rest', !!r.rest, '기타') + '</td>' +
          '<td><button class="mini-btn" type="button" data-act="region-del" data-val="' + gi + ':' + ri + '">✕</button></td>' +
          '</tr>';
      });
      html += '</tbody></table></div>' +
        '<button class="btn btn--xs" type="button" data-act="region-add" data-val="' + gi + '" style="margin-top:8px">+ 지역 행 추가</button></div>';
    });
    html += '</div>';

    html += '<div class="card"><div class="card-head"><h2>타깃 문구</h2></div>' +
      f('섹션 제목', tf('audience.title', a.title)) +
      f('섹션 설명', af('audience.sub', a.sub, 2)) +
      f('하단 한 줄', tf('audience.note', a.note)) + '</div>';

    html += '<div class="btn-row" style="justify-content:flex-end;margin-bottom:40px">' +
      '<button class="btn btn--solid" type="button" data-act="save-insights">저장</button></div>';
    return html;
  }

  function emptyChannel() {
    return '<div class="card"><div class="empty"><b>채널 데이터가 없습니다</b>' +
      '대시보드에서 초기 데이터를 불러오면 바로 편집할 수 있습니다.</div>' +
      '<div class="btn-row" style="justify-content:center"><button class="btn btn--accent" type="button" data-act="seed">초기 데이터 DB에 불러오기</button></div></div>' +
      setupCard();
  }

  /* ---------- 3. 콘텐츠 관리 ---------- */
  function sortedItems() {
    return S.items.slice().sort(function (a, b) {
      if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
      if ((a.sort_order || 0) !== (b.sort_order || 0)) return (a.sort_order || 0) - (b.sort_order || 0);
      return String(b.published_at || '').localeCompare(String(a.published_at || ''));
    });
  }
  function filteredItems() {
    var q = S.filter.q.trim().toLowerCase();
    return sortedItems().filter(function (it) {
      if (q) {
        var hay = [it.title, it.slug, it.brand, (it.categories || []).join(' ')].join(' ').toLowerCase();
        if (hay.indexOf(q) === -1) return false;
      }
      if (S.filter.cat !== 'all' && (it.categories || []).indexOf(S.filter.cat) === -1) return false;
      if (S.filter.type !== 'all' && (it.type || '') !== S.filter.type) return false;
      if (S.filter.collab !== 'all' && (it.collab || '') !== S.filter.collab) return false;
      if (S.filter.pub === 'pending') {
        if (it.is_public || it.sync_source !== 'instagram') return false;
      } else if (S.filter.pub === 'synced') {
        if (!syncedDiff(it).length) return false;
      } else if (S.filter.pub !== 'all' && String(!!it.is_public) !== S.filter.pub) return false;
      return true;
    });
  }
  function catLabelOf(item) {
    var cfg = S.draft && S.draft.categories ? S.draft.categories : [];
    var byKey = {};
    cfg.forEach(function (c) { byKey[c.key] = c.label; });
    return item.categories || [];
  }

  function viewContents() {
    if (S.setupIssue) return pageHead('콘텐츠 관리') + setupCard();
    if (!S.channel) return pageHead('콘텐츠 관리') + emptyChannel();

    var list = filteredItems();
    var selCount = Object.keys(S.selected).length;
    var cats = S.draft.categories || [];

    var html = pageHead('콘텐츠 관리',
      '업종별 레퍼런스 카드입니다. 순서·고정·공개 여부와 성과 지표를 관리하고, CSV 로 한 번에 올릴 수 있습니다.',
      '<button class="btn" type="button" data-act="csv-open">CSV 일괄 업로드</button>' +
      '<button class="btn btn--solid" type="button" data-act="item-new">+ 콘텐츠 추가</button>');

    html += '<div class="toolbar">' +
      '<input type="text" id="fq" placeholder="제목·슬러그·브랜드 검색" value="' + esc(S.filter.q) + '">' +
      '<select id="fcat"><option value="all">모든 업종</option>' +
        cats.map(function (c) { return '<option value="' + esc(c.label) + '"' + (S.filter.cat === c.label ? ' selected' : '') + '>' + esc(c.label) + '</option>'; }).join('') +
      '</select>' +
      '<select id="ftype"><option value="all">모든 형식</option><option value="reels"' + (S.filter.type === 'reels' ? ' selected' : '') + '>릴스</option><option value="cardnews"' + (S.filter.type === 'cardnews' ? ' selected' : '') + '>카드뉴스</option></select>' +
      '<select id="fcollab"><option value="all">협업 전체</option><option value="paid"' + (S.filter.collab === 'paid' ? ' selected' : '') + '>유료</option><option value="editorial"' + (S.filter.collab === 'editorial' ? ' selected' : '') + '>일반 취재</option><option value=""' + (S.filter.collab === '' ? ' selected' : '') + '>미지정</option></select>' +
      '<select id="fpub"><option value="all">공개 전체</option><option value="true"' + (S.filter.pub === 'true' ? ' selected' : '') + '>공개만</option><option value="pending"' + (S.filter.pub === 'pending' ? ' selected' : '') + '>비공개(인스타 수집 대기)</option><option value="synced"' + (S.filter.pub === 'synced' ? ' selected' : '') + '>최신 수집 수치 있음</option><option value="false"' + (S.filter.pub === 'false' ? ' selected' : '') + '>비공개만</option></select>' +
      '<span class="grow"></span><span class="card-sub">' + list.length + '개 표시 / 전체 ' + S.items.length + '개</span>' +
    '</div>';

    var pendAll = S.items.filter(function (i) { return i.sync_source === 'instagram' && !i.is_public; });
    if (pendAll.length) {
      html += '<div class="alert alert--info" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
        '<span style="flex:1;min-width:220px"><b>인스타 수집 대기 ' + pendAll.length + '건</b> — 자동 수집된 콘텐츠는 비공개로 저장됩니다. 공개할 항목을 골라 <b>선택 공개</b>를 누르세요.</span>' +
        '<button class="btn btn--xs btn--solid" type="button" data-act="select-pending">대기 ' + pendAll.length + '건 선택</button>' +
      '</div>';
    }

    var syncAll = S.items.filter(function (i) { return syncedDiff(i).length; });
    if (syncAll.length) {
      html += '<div class="alert alert--info" style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px">' +
        '<span style="flex:1;min-width:220px"><b>최신 수집 수치 ' + syncAll.length + '건</b> — 공개 중인 수치와 인스타 최신 값이 다릅니다. 승인한 항목만 공개 페이지에 반영됩니다.</span>' +
        '<button class="btn btn--xs" type="button" data-act="select-synced">대상 선택</button>' +
        '<button class="btn btn--xs btn--solid" type="button" data-act="apply-all-synced">' + syncAll.length + '건 수치 반영</button>' +
      '</div>';
    }

    if (selCount) {
      html += '<div class="bulkbar"><b>' + selCount + '개 선택</b>' +
        '<select id="bulkCat"><option value="">카테고리 선택</option>' + cats.map(function (c) { return '<option value="' + esc(c.label) + '">' + esc(c.label) + '</option>'; }).join('') + '</select>' +
        '<button class="btn btn--xs" type="button" data-act="bulk-cat-add">추가</button>' +
        '<button class="btn btn--xs" type="button" data-act="bulk-cat-remove">제거</button>' +
        '<span class="dot-sep">|</span>' +
        '<select id="bulkType"><option value="">형식 변경 안 함</option><option value="reels">릴스</option><option value="cardnews">카드뉴스</option><option value="none">형식 없음</option></select>' +
        '<select id="bulkCollab"><option value="">협업 변경 안 함</option><option value="paid">유료</option><option value="editorial">일반 취재</option><option value="none">미지정</option></select>' +
        '<button class="btn btn--xs" type="button" data-act="bulk-basic">적용</button>' +
        '<span class="dot-sep">|</span>' +
        '<button class="btn btn--xs" type="button" data-act="bulk-pub" data-val="1">선택 공개</button>' +
        '<button class="btn btn--xs" type="button" data-act="bulk-pub" data-val="0">선택 비공개</button>' +
        '<button class="btn btn--xs btn--solid" type="button" data-act="bulk-synced">선택 수치 반영</button>' + +
        '<button class="btn btn--xs btn--danger" type="button" data-act="bulk-del">삭제</button>' +
        '<button class="btn btn--xs" type="button" data-act="bulk-clear">선택 해제</button>' +
      '</div>';
    }

    html += '<div class="toolbar" style="margin-bottom:8px">' +
      '<label class="check"><input type="checkbox" data-act="select-all"' + (list.length && list.every(function (i) { return S.selected[i.id]; }) ? ' checked' : '') + '> 전체 선택</label>' +
      '<span class="card-sub">위/아래 화살표로 순서를 바꾸고, ☆은 대표 상단 고정입니다.</span></div>';

    html += '<div class="list">' + (list.length ? list.map(itemRow).join('') : '<div class="empty"><b>표시할 콘텐츠가 없습니다</b>필터를 바꾸거나 새 콘텐츠를 추가하세요.</div>') + '</div>';
    return html;
  }

  function itemRow(it) {
    var sel = !!S.selected[it.id];
    var thumb = it.thumb_url
      ? '<img src="' + esc(it.thumb_url) + '" alt="" loading="lazy">'
      : 'NO<br>IMAGE';
    var meta = [];
    var diffs = syncedDiff(it);
    meta.push('<span class="chip">' + (it.type === 'reels' ? '릴스' : it.type === 'cardnews' ? '카드뉴스' : '형식 미지정') + '</span>');
    if (it.collab === 'paid') meta.push('<span class="chip chip--paid">유료</span>');
    if (it.collab === 'editorial') meta.push('<span class="chip">일반 취재</span>');
    if (it.sync_source === 'instagram') meta.push('<span class="chip chip--ig">인스타 자동</span>');
    else meta.push('<span class="chip">수동</span>');
    (it.categories || []).forEach(function (c) { meta.push('<span class="chip">' + esc(c) + '</span>'); });
    if (diffs.length) {
      meta.push('<span class="chip chip--new">최신 수집 수치 있음</span>');
      if (it.synced_metrics && it.synced_metrics.views != null) {
        meta.push('<span>최신 조회 ' + fmt(it.synced_metrics.views) + '</span>');
      }
    } else {
      meta.push('<span>조회 ' + fmt(it.views) + '</span>');
    }
    meta.push('<span>순서 ' + (it.sort_order || 0) + '</span>');
    meta.push('<span class="' + (it.is_public ? 'chip chip--on' : 'chip chip--off') + '">' + (it.is_public ? '공개' : '비공개') + '</span>');

    return '<article class="row-item' + (sel ? ' is-selected' : '') + '">' +
      '<input type="checkbox" data-act="select" data-id="' + esc(it.id) + '"' + (sel ? ' checked' : '') + ' aria-label="선택">' +
      '<div class="thumb">' + thumb + '</div>' +
      '<div style="min-width:0">' +
        '<p class="r-title">' + esc(it.title || '(제목 없음)') +
          (it.pinned ? ' <span class="chip chip--paid">고정</span>' : '') +
          (it.is_public ? '' : ' <span class="chip chip--off">' + (it.sync_source === 'instagram' ? '수집 대기' : '비공개') + '</span>') + '</p>' +
        '<div class="r-meta">' + meta.join('') + '</div>' +
      '</div>' +
      '<div class="r-actions">' +
        (diffs.length ? '<button class="btn btn--xs btn--solid" type="button" data-act="item-synced" data-id="' + esc(it.id) + '" title="최신 수집 수치 반영">수치 반영</button>' : '') +
        '<button class="mini-btn" type="button" data-act="item-up" data-id="' + esc(it.id) + '" title="위로">↑</button>' +
        '<button class="mini-btn" type="button" data-act="item-down" data-id="' + esc(it.id) + '" title="아래로">↓</button>' +
        '<button class="mini-btn" type="button" data-act="item-pin" data-id="' + esc(it.id) + '" title="대표 상단 고정">' + (it.pinned ? '★' : '☆') + '</button>' +
        '<button class="mini-btn" type="button" data-act="item-vis" data-id="' + esc(it.id) + '" title="공개/비공개">' + (it.is_public ? '◉' : '◌') + '</button>' +
        '<button class="btn btn--xs" type="button" data-act="item-edit" data-id="' + esc(it.id) + '">수정</button>' +
        '<button class="btn btn--xs btn--danger" type="button" data-act="item-del" data-id="' + esc(it.id) + '">삭제</button>' +
      '</div>' +
    '</article>';
  }

  /* ---------- 4. 카테고리 ---------- */
  function viewCategories() {
    if (S.setupIssue) return pageHead('업종별 카테고리') + setupCard();
    if (!S.channel) return pageHead('업종별 카테고리') + emptyChannel();
    var cats = S.draft.categories || [];
    var usage = {};
    S.items.forEach(function (it) {
      (it.categories || []).forEach(function (c) { usage[c] = (usage[c] || 0) + 1; });
    });

    var html = pageHead('업종별 카테고리',
      '공개 페이지의 업종 필터와 URL(?cat=key)에 그대로 쓰입니다. 라벨을 바꾸면 콘텐츠 태그도 함께 바뀝니다.',
      '<button class="btn btn--solid" type="button" data-act="cat-save">변경 저장</button>');

    html += '<div class="card"><div class="card-head"><h2>카테고리 목록</h2><span class="card-sub">' + cats.length + '개</span></div>';
    cats.forEach(function (c, i) {
      html += '<div class="cat-edit">' +
        '<input type="text" data-path="categories.' + i + '.key" value="' + esc(c.key) + '" placeholder="key (영문)">' +
        '<input type="text" data-path="categories.' + i + '.label" value="' + esc(c.label) + '" placeholder="표시 이름">' +
        '<div style="display:flex;gap:6px;align-items:center;justify-content:flex-end">' +
          '<span class="card-sub">' + (usage[c.label] || 0) + '건</span>' +
          '<button class="mini-btn" type="button" data-act="cat-del" data-val="' + i + '" title="삭제">✕</button>' +
        '</div>' +
      '</div>';
    });
    html += '<div class="divider"></div><div class="form-row">' +
      f('새 카테고리 key', '<input type="text" id="newCatKey" placeholder="popup-food">') +
      f('새 카테고리 이름', '<input type="text" id="newCatLabel" placeholder="팝업 F&B">') +
      '</div><button class="btn" type="button" data-act="cat-add">+ 카테고리 추가</button>' +
      '<p class="hint">key 는 URL 에 쓰이는 영문 식별자입니다. 비워 두면 자동 생성됩니다.</p></div>';

    return html;
  }

  /* ---------- 5. 브랜드 ---------- */
  function viewBrands() {
    if (S.setupIssue) return pageHead('브랜드 관리') + setupCard();
    if (!S.channel) return pageHead('브랜드 관리') + emptyChannel();

    var html = pageHead('브랜드 관리',
      '공개 페이지 BRAND PARTNERS 슬롯입니다. 로고와 유료/일반 취재 구분을 표시합니다.',
      '<button class="btn btn--solid" type="button" data-act="brand-new">+ 브랜드 추가</button>');

    html += '<div class="card">';
    if (!S.partners.length) {
      html += '<div class="empty"><b>등록된 브랜드가 없습니다</b>공개 페이지에는 빈 로고 슬롯 ' +
        ((S.draft.partners && S.draft.partners.emptySlots) || 8) + '개가 표시됩니다.</div>';
    } else {
      html += '<div class="list">' + S.partners.map(function (p) {
        var logo = p.logo_url ? '<img src="' + esc(p.logo_url) + '" alt="">' : '<span style="font-size:9px">LOGO</span>';
        return '<article class="row-item">' +
          '<span></span>' +
          '<div class="thumb">' + logo + '</div>' +
          '<div style="min-width:0"><p class="r-title">' + esc(p.name) + '</p>' +
            '<div class="r-meta">' +
              '<span class="chip ' + (p.collab === 'paid' ? 'chip--paid' : '') + '">' + (p.collab === 'paid' ? '유료 광고 협업' : p.collab === 'editorial' ? '일반 취재' : '구분 없음') + '</span>' +
              '<span class="chip ' + (p.is_public ? 'chip--on' : 'chip--off') + '">' + (p.is_public ? '공개' : '비공개') + '</span>' +
              '<span>순서 ' + (p.sort_order || 0) + '</span>' +
            '</div></div>' +
          '<div class="r-actions">' +
            '<button class="btn btn--xs" type="button" data-act="brand-edit" data-id="' + esc(p.id) + '">수정</button>' +
            '<button class="btn btn--xs btn--danger" type="button" data-act="brand-del" data-id="' + esc(p.id) + '">삭제</button>' +
          '</div></article>';
      }).join('') + '</div>';
    }
    html += '</div>';
    return html;
  }

  /* ---------- 6. 캠페인 사례 ---------- */
  function viewCases() {
    if (S.setupIssue) return pageHead('광고 캠페인 관리') + setupCard();
    if (!S.channel) return pageHead('광고 캠페인 관리') + emptyChannel();
    var secOn = !S.draft.sections || S.draft.sections.cases !== false;

    var html = pageHead('광고 캠페인 관리',
      '확인된 성과만 등록하세요. 사례가 1건 이상이고 섹션이 공개일 때만 공개 페이지에 나타납니다.',
      '<button class="btn btn--solid" type="button" data-act="case-new">+ 사례 추가</button>');

    html += '<div class="card"><div class="switch">' +
      '<div><p class="sw-label">케이스 스터디 섹션 공개</p><p class="sw-desc">끄면 섹션과 상단 메뉴에서 사라지고 이후 섹션 번호가 당겨집니다.</p></div>' +
      '<button class="toggle" type="button" data-toggle="sections.cases" data-save="1" aria-checked="' + (secOn ? 'true' : 'false') + '" aria-label="케이스 섹션 공개"></button>' +
      '</div></div>';

    html += '<div class="card">';
    if (!S.cases.length) {
      html += '<div class="empty"><b>등록된 사례가 없습니다</b>실제 성과가 확인된 캠페인만 추가하세요.</div>';
    } else {
      html += '<div class="list">' + S.cases.map(function (c) {
        var img = c.image_url ? '<img src="' + esc(c.image_url) + '" alt="">' : '<span style="font-size:9px">CASE</span>';
        return '<article class="row-item">' +
          '<span></span>' +
          '<div class="thumb">' + img + '</div>' +
          '<div style="min-width:0"><p class="r-title">' + esc(c.brand || '(브랜드)') + ' · ' + esc(c.campaign_name || '(캠페인)') + '</p>' +
            '<div class="r-meta"><span>조회 ' + fmt(c.views) + '</span><span>도달 ' + fmt(c.reach) + '</span>' +
            '<span class="chip ' + (c.is_public ? 'chip--on' : 'chip--off') + '">' + (c.is_public ? '공개' : '비공개') + '</span></div></div>' +
          '<div class="r-actions">' +
            '<button class="btn btn--xs" type="button" data-act="case-edit" data-id="' + esc(c.id) + '">수정</button>' +
            '<button class="btn btn--xs btn--danger" type="button" data-act="case-del" data-id="' + esc(c.id) + '">삭제</button>' +
          '</div></article>';
      }).join('') + '</div>';
    }
    html += '</div>';
    return html;
  }

  /* ---------- 7. 광고 상품 ---------- */
  function serviceOutdated() {
    var base = (DEFAULTS && DEFAULTS.service) || null;
    var cur = (S.draft && S.draft.service) || null;
    if (!base || !cur) return false;
    /* 단가표 버전(rev)이 다르면 공개 페이지가 data.js 최신 단가표를 보여 주므로 최신화를 안내합니다. */
    if (String(base.rev == null ? '' : base.rev) !== String(cur.rev == null ? '' : cur.rev)) return true;
    var bp = base.plans || [], cp = cur.plans || [];
    if (bp.length !== cp.length) return true;
    for (var i = 0; i < bp.length; i++) {
      if (!cp[i] || bp[i].id !== cp[i].id || Number(bp[i].price) !== Number(cp[i].price)) return true;
      var bt = (bp[i].premium && bp[i].premium.types) || [];
      var ct = (cp[i].premium && cp[i].premium.types) || [];
      if (bt.length !== ct.length) return true;
      for (var k = 0; k < bt.length; k++) {
        if (!ct[k] || bt[k].id !== ct[k].id) return true;
      }
    }
    var bo = base.options || [], co = cur.options || [];
    if (bo.length !== co.length) return true;
    for (var j = 0; j < co.length; j++) {
      if (!bo[j] || bo[j].id !== co[j].id) return true;
    }
    return false;
  }

  /* 프리미엄 선택형 옵션 편집 — 공개 카드·견적 계산기에 그대로 반영됩니다. */
  function premiumEditor(base, p) {
    if (!p || !p.premium || !Array.isArray(p.premium.types) || !p.premium.types.length) return '';
    var pm = p.premium;
    var html = '<div style="margin-top:14px;padding-top:14px;border-top:1px dashed var(--line-strong)">' +
      '<div class="card-head" style="margin-bottom:10px"><h4>프리미엄 선택형 옵션 · TYPE A / B / C</h4>' +
        '<span class="card-sub">공개 카드와 견적 계산기에 그대로 반영됩니다</span></div>' +
      '<div class="form-row form-row--3">' +
        f('개별 구매 기준가 (원)', nf(base + '.listPrice', p.listPrice)) +
        f('절감 금액 (원)', nf(base + '.saveAmount', p.saveAmount)) +
        f('할인율 (%)', nf(base + '.discountRate', p.discountRate)) +
      '</div>' +
      '<div class="form-row">' +
        f('공통 범위 제목', tf(base + '.premium.commonTitle', pm.commonTitle, '공통 제공 범위')) +
        f('옵션 선택 제목', tf(base + '.premium.typesTitle', pm.typesTitle, '맞춤형 홍보 옵션 · 택 1')) +
      '</div>' +
      '<div class="form-row">' +
        f('공통 포함 옵션 id (쉼표)', tf(base + '.premium.commonOptionsText', (pm.commonOptions || []).join(',')), '예: story — 모든 유형에 포함되는 추가 옵션') +
        f('가격 안내 문구', tf(base + '.premium.priceNote', pm.priceNote)) +
      '</div>' +
      f('옵션 안내 문구', af(base + '.premium.typesNote', pm.typesNote, 2), '카드 하단 안내 줄에 표시됩니다.') +
      f('기준가 설명 제목', tf(base + '.premium.breakdownTitle', pm.breakdownTitle, '개별 구매 기준')) +
      f('기준가 계산 설명', af(base + '.premium.breakdown', pm.breakdown, 2), '공개 옵션 단가와 일치하게 적어 두세요.');

    pm.types.forEach(function (t, ti) {
      var b = base + '.premium.types.' + ti;
      html += '<div class="plan-card" style="margin:10px 0 0;background:var(--bg)">' +
        '<div class="card-head" style="margin-bottom:8px"><h4>' + esc((t.tier || 'TYPE') + ' · ' + (t.name || '유형')) + '</h4>' +
          (t.isDefault ? '<span class="chip chip--paid">기본 선택</span>' : '') + '</div>' +
        '<div class="form-row form-row--3">' +
          f('표기', tf(b + '.tier', t.tier, 'TYPE A')) +
          f('유형 이름', tf(b + '.name', t.name)) +
          f('탭 짧은 이름', tf(b + '.short', t.short), '탭 2번째 줄 · 예: 전환형') +
        '</div>' +
        f('한 줄 요약', tf(b + '.tagline', t.tagline)) +
        f('설명', af(b + '.desc', t.desc, 2)) +
        '<div class="form-row form-row--3">' +
          f('추천 캠페인', tf(b + '.fit', t.fit)) +
          f('상단 고정 기간 (일)', nf(b + '.pinDays', t.pinDays), '견적 잠금 문구 · 비우면 표기 안 함') +
          f('개별 구매 기준가 (원)', nf(b + '.listPrice', t.listPrice)) +
        '</div>' +
        '<div class="form-row">' +
          f('포함 추가 옵션 id (쉼표)', tf(b + '.includesOptionsText', (t.includesOptions || []).join(',')), '예: dm,pin — 견적에서 중복 과금되지 않습니다') +
          f('플랫폼 키 (쉼표)', tf(b + '.platformsText', (t.platforms || []).join(',')), 'instagram,naver,tiktok,youtube') +
        '</div>' +
        f('포함 항목 (줄바꿈으로 구분)', af(b + '.bulletsText', (t.bullets || []).join('\n'), 3)) +
        f('미포함 항목 (줄바꿈으로 구분)', af(b + '.excludesText', (t.excludes || []).join('\n'), 2)) +
        '<div style="display:flex;gap:18px;flex-wrap:wrap;padding-top:2px">' +
          '<label class="check"><input type="checkbox" data-path="' + b + '.is_public"' + (t.is_public !== false ? ' checked' : '') + '> 공개</label>' +
          '<label class="check"><input type="checkbox" data-path="' + b + '.isDefault"' + (t.isDefault ? ' checked' : '') + '> 기본 선택</label>' +
        '</div>' +
        '</div>';
    });
    html += '</div>';
    return html;
  }

  function viewPlans() {
    if (S.setupIssue) return pageHead('광고 상품 관리') + setupCard();
    if (!S.channel) return pageHead('광고 상품 관리') + emptyChannel();

    var s = S.draft.service || {};
    var plans = Array.isArray(s.plans) ? s.plans : [];
    var options = Array.isArray(s.options) ? s.options : ((s.extras && s.extras.items) || []);

    var html = pageHead('광고 상품 관리',
      '공개 페이지 ADVERTISING SERVICE 의 상품·단가·옵션과 예상 견적 계산기를 관리합니다. 저장한 단가가 공개 페이지에 바로 반영됩니다.',
      '<button class="btn btn--solid" type="button" data-act="save-plans">저장</button>');

    if (serviceOutdated()) {
      html += '<div class="alert alert--warn" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:14px">' +
        '<span style="flex:1;min-width:240px"><b>기본 단가표와 달라 새 단가표로 맞출 수 있습니다.</b><br>' +
        '상품 4종(10만·20만·25만·48만)과 추가 옵션 11종(다채널 3종 포함), 프리미엄 TYPE A/B/C 로 한 번에 바꿉니다. 최신화 전에는 공개 페이지가 data.js 최신 단가표를 보여 줍니다.</span>' +
        '<button class="btn btn--xs btn--solid" type="button" data-act="service-reset">기본 상품·단가표 최신화</button>' +
        '</div>';
    }

    html += '<div class="card"><div class="card-head"><h2>기본 상품</h2>' +
      '<span class="card-sub">' + plans.length + '개 · 대표 추천은 1개만 지정됩니다</span></div>';

    plans.forEach(function (p, i) {
      var base = 'service.plans.' + i;
      var on = p.is_public !== false;
      html += '<div class="plan-card" style="margin-bottom:12px">' +
        '<div class="card-head" style="margin-bottom:10px">' +
          '<h3>' + esc(p.ko || '새 상품') + ' <span class="p-en">' + esc(p.en || '') + '</span>' +
            (p.recommended ? ' <span class="chip chip--paid">대표 추천</span>' : '') + '</h3>' +
          '<div style="display:flex;gap:6px;align-items:center">' +
            '<button class="mini-btn" type="button" data-act="plan-move" data-val="' + i + ':-1" title="위로">↑</button>' +
            '<button class="mini-btn" type="button" data-act="plan-move" data-val="' + i + ':1" title="아래로">↓</button>' +
            '<button class="btn btn--xs btn--danger" type="button" data-act="plan-del" data-val="' + i + '">삭제</button>' +
          '</div>' +
        '</div>' +
        '<div class="form-row form-row--3">' +
          f('번호', tf(base + '.no', p.no)) +
          f('상품명 (한글)', tf(base + '.ko', p.ko)) +
          f('상품명 (영문)', tf(base + '.en', p.en)) +
        '</div>' +
        '<div class="form-row form-row--3">' +
          f('단가 (원)', nf(base + '.price', p.price), '비우면 아래 문구로 표시') +
          f('단가 대체 문구', tf(base + '.priceNote', p.priceNote, '별도 협의')) +
          f('배지 문구', tf(base + '.badge', p.badge, '대표 추천')) +
        '</div>' +
        f('설명', af(base + '.desc', p.desc, 2)) +
        '<div class="form-row">' +
          f('추천 문구 (한 줄)', tf(base + '.fit', p.fit)) +
          f('강조 문구', tf(base + '.highlight', p.highlight, '스토리 홍보 1회 기본 포함 (50,000원 상당)')) +
        '</div>' +
        f('포함 내용 (줄바꿈으로 구분)', af(base + '.includesText', (p.includes || p.bullets || []).join('\n'), 4)) +
        (p.premium && Array.isArray(p.premium.types) && p.premium.types.length ? '' :
          '<div class="form-row form-row--3">' +
            f('개별 구매 기준가 (원)', nf(base + '.listPrice', p.listPrice), '할인 전 금액 · 비우면 절감 표기 없음') +
            f('절감 금액 (원)', nf(base + '.saveAmount', p.saveAmount), '비우면 기준가−단가로 자동 계산') +
            f('할인율 (%)', nf(base + '.discountRate', p.discountRate), '비우면 절감액÷기준가로 자동 계산') +
          '</div>') +
        premiumEditor(base, p) +
        '<div style="display:flex;gap:18px;flex-wrap:wrap;padding-top:2px">' +
          '<label class="check"><input type="checkbox" data-path="' + base + '.recommended"' + (p.recommended ? ' checked' : '') + '> 대표 추천 상품</label>' +
          '<label class="check"><input type="checkbox" data-path="' + base + '.is_public"' + (on ? ' checked' : '') + '> 공개</label>' +
        '</div>' +
      '</div>';
    });
    html += '<button class="btn btn--xs" type="button" data-act="plan-add">+ 상품 추가</button>' +
      '<p class="hint">상품을 비공개로 두면 공개 페이지와 견적 계산기에서 빠집니다. ↑↓ 로 순서를 바꿉니다.</p></div>';

    html += '<div class="card"><div class="card-head"><h2>추가 옵션</h2>' +
      '<span class="card-sub">단가를 비우면 "별도 협의"로 표시되고 견적에는 + 별도 협의가 붙습니다.</span></div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th style="min-width:170px">옵션명</th><th>단가(원)</th><th>표기 문구</th><th style="min-width:160px">설명</th><th>그룹</th><th>아이콘</th><th>공개</th><th></th></tr></thead><tbody>' +
      options.map(function (o, i) {
        var b = 'service.options.' + i;
        var groupOpts = [{ id: '', label: '개별' }].concat((s.optionGroups || []).map(function (g) { return { id: g.id, label: g.title || g.id }; }));
        var icoOpts = [{ id: '', label: '없음' }, { id: 'naver', label: '네이버' }, { id: 'tiktok', label: '틱톡' }, { id: 'youtube', label: '유튜브' }, { id: 'instagram', label: '인스타' }];
        return '<tr>' +
          '<td>' + tf(b + '.title', o.title) + '</td>' +
          '<td class="num">' + (o.periods && o.periods.length
            ? '<div class="period-box">' + o.periods.map(function (pr, j) {
                return '<label class="period-row">' + tf(b + '.periods.' + j + '.label', pr.label) + nf(b + '.periods.' + j + '.price', pr.price) + '</label>';
              }).join('') + '</div>'
            : nf(b + '.price', o.price)) + '</td>' +
          '<td>' + tf(b + '.priceNote', o.priceNote, '+50,000원') + '</td>' +
          '<td>' + tf(b + '.desc', o.desc) + '</td>' +
          '<td>' + sel(b + '.group', o.group || '', groupOpts) + '</td>' +
          '<td>' + sel(b + '.platform', o.platform || '', icoOpts) + '</td>' +
          '<td><label class="check"><input type="checkbox" data-path="' + b + '.is_public"' + (o.is_public !== false ? ' checked' : '') + '> 공개</label></td>' +
          '<td><button class="mini-btn" type="button" data-act="option-del" data-val="' + i + '">✕</button></td>' +
          '</tr>';
      }).join('') +
      '</tbody></table></div>' +
      '<button class="btn btn--xs" type="button" data-act="option-add" style="margin-top:8px">+ 옵션 추가</button></div>';

    /* 추가 옵션 그룹 — 같은 그룹으로 묶은 옵션은 공개 페이지에서 카드 하나로 표시됩니다. */
    var og = Array.isArray(s.optionGroups) ? s.optionGroups : [];
    html += '<div class="card"><div class="card-head"><h2>추가 옵션 그룹</h2>' +
      '<span class="card-sub">다채널 콘텐츠 홍보처럼 여러 옵션을 카드 하나로 묶습니다.</span></div>' +
      (og.length ? og.map(function (g, i) {
        var b = 'service.optionGroups.' + i;
        return '<div class="plan-card" style="margin-bottom:10px">' +
          '<div class="card-head" style="margin-bottom:8px"><h3>' + esc(g.title || g.id || '그룹') + ' <span class="p-en">' + esc(g.id || '') + '</span></h3>' +
            '<label class="check"><input type="checkbox" data-path="' + b + '.is_public"' + (g.is_public !== false ? ' checked' : '') + '> 공개</label></div>' +
          '<div class="form-row form-row--3">' +
            f('그룹 id', tf(b + '.id', g.id)) +
            f('그룹 제목', tf(b + '.title', g.title)) +
            f('릴스 필요 여부', sel(b + '.requiresReels', g.requiresReels === true ? 'true' : 'false', [{ id: 'false', label: '릴스 없이도 선택' }, { id: 'true', label: '릴스 포함 상품에서만' }])) +
          '</div>' +
          f('공통 안내 문구', af(b + '.note', g.note, 3)) +
          '</div>';
      }).join('') : '<p class="hint">그룹이 없습니다. 아래 “+ 그룹 추가”로 만들 수 있습니다.</p>') +
      '<button class="btn btn--xs" type="button" data-act="option-group-add">+ 그룹 추가</button></div>';

    var dm = s.dm || {};
    html += '<div class="card"><div class="card-head"><h2>댓글 기반 자동 DM 마케팅</h2>' +
      '<label class="check"><input type="checkbox" data-path="service.dm.enabled"' + (dm.enabled !== false ? ' checked' : '') + '> 공개</label></div>' +
      '<div class="form-row form-row--3">' +
        f('제목', tf('service.dm.title', dm.title)) +
        f('단가 (원)', nf('service.dm.price', dm.price)) +
        f('표기 문구', tf('service.dm.priceLabel', dm.priceLabel, '+50,000원')) +
      '</div>' +
      f('소개 문구', af('service.dm.desc', dm.desc, 2)) +
      '<div class="form-row">' +
        f('진행 단계 (줄바꿈으로 구분)', af('service.dm.flowText', (dm.flow || []).join('\n'), 4)) +
        f('주요 활용 사례 (줄바꿈으로 구분)', af('service.dm.casesText', (dm.cases || []).join('\n'), 5)) +
      '</div>' +
      f('사례 제목', tf('service.dm.casesTitle', dm.casesTitle)) +
      f('유의 문구', af('service.dm.note', dm.note, 2), '성과를 약속하는 표현은 쓰지 마세요.') +
      '</div>';

    html += '<div class="card"><div class="card-head"><h2>예상 견적 계산기</h2>' +
      '<label class="check"><input type="checkbox" data-path="service.estimator.enabled"' + (!s.estimator || s.estimator.enabled !== false ? ' checked' : '') + '> 공개</label></div>' +
      '<div class="form-row form-row--3">' +
        f('제목', tf('service.estimator.title', s.estimator && s.estimator.title)) +
        f('설명', tf('service.estimator.sub', s.estimator && s.estimator.sub)) +
        f('하단 문구', tf('service.estimator.note', s.estimator && s.estimator.note)) +
      '</div>' +
      '<p class="hint">계산기는 기본 상품 1개 + 추가 옵션 합계로 금액을 계산하고, 선택 내역을 담은 이메일 문의 링크를 만듭니다.</p></div>';

    html += '<div class="card"><div class="card-head"><h2>안내 문구</h2></div>' +
      '<div class="form-row">' +
        f('섹션 제목', tf('service.title', s.title)) +
        f('섹션 설명', tf('service.sub', s.sub)) +
      '</div>' +
      '<div class="form-row">' +
        f('대행사 안내 제목', tf('service.agency.title', s.agency && s.agency.title)) +
        f('대행사 안내 문구', af('service.agency.body', s.agency && s.agency.body, 2)) +
      '</div>' +
      f('하단 단가 유의 문구', af('service.disclaimer', s.disclaimer, 2)) +
      f('문의 버튼 라벨', tf('service.ctaLabel', s.ctaLabel)) +
      '</div>';

    html += '<div class="btn-row" style="justify-content:flex-end;margin-bottom:40px">' +
      '<button class="btn btn--solid" type="button" data-act="save-plans">저장 후 공개 페이지 반영</button></div>';
    return html;
  }

  /* ---------- Phase 1: 문의 관리 ---------- */
  function inqRowsSorted() {
    return (S.inquiries || []).slice().sort(function (a, b) {
      return String(b.created_at || '').localeCompare(String(a.created_at || ''));
    });
  }
  function inqDetailRow(label, html) {
    return '<div class="form-row" style="grid-template-columns:minmax(84px,110px) minmax(0,1fr);gap:8px;padding:7px 0;border-bottom:1px solid var(--line-2);margin:0">' +
      '<span class="f-label" style="padding-top:2px">' + esc(label) + '</span>' +
      '<div style="font-size:13px;line-height:1.7;word-break:break-word">' + (html || '—') + '</div></div>';
  }
  /* 문의에 담긴 프리미엄 유형 — 접수 폼이 넣은 selected_options/selected_plan 에서 읽어냅니다. */
  function premiumTypeOf(row) {
    if (!row) return '';
    var opts = Array.isArray(row.selected_options) ? row.selected_options : [];
    for (var i = 0; i < opts.length; i++) {
      if (opts[i] && opts[i].id === 'premium-type') {
        return String(opts[i].period || opts[i].title || '').trim();
      }
    }
    var plan = String(row.selected_plan || '');
    if (plan.indexOf('프리미엄') >= 0) {
      if (plan.indexOf('고객 전환형') >= 0) return '고객 전환형 (TYPE A)';
      if (plan.indexOf('지속 노출형') >= 0) return '지속 노출형 (TYPE B)';
      if (plan.indexOf('다채널 확산형') >= 0) return '다채널 확산형 (TYPE C)';
      return '프리미엄 패키지';
    }
    return '';
  }
  function premiumScopeOf(row) {
    var opts = (row && Array.isArray(row.selected_options)) ? row.selected_options : [];
    for (var i = 0; i < opts.length; i++) {
      if (opts[i] && opts[i].id === 'premium-scope') return String(opts[i].period || '').trim();
    }
    return '';
  }
  function viewInquiries() {
    var rows = inqRowsSorted();
    var html = pageHead('문의 관리',
      '공개 미디어킷의 협업 문의 폼으로 접수된 내용입니다. 상태를 바꾸고 관리자 메모를 남길 수 있습니다.',
      '<button class="btn" type="button" data-act="inq-reload">새로고침</button>' +
      '<a class="btn" href="../#contact" target="_blank" rel="noopener">공개 문의 폼 ↗</a>');

    if (S.inquiriesMissing) {
      html += '<div class="card"><div class="card-head"><h2>문의 테이블이 아직 없습니다</h2><span class="pill pill--warn">1회 설정</span></div>' +
        '<p class="card-sub">Supabase Dashboard → SQL Editor 에서 <code>supabase/migration-phase1-sales.sql</code> 을 실행하면 접수된 문의가 이곳에 쌓입니다.</p>' +
        '<div class="btn-row" style="margin-top:12px">' +
          '<a class="btn" href="../supabase/migration-phase1-sales.sql" target="_blank" rel="noopener">SQL 파일 보기</a>' +
          '<button class="btn btn--solid" type="button" data-act="inq-reload">다시 확인</button>' +
        '</div></div>';
      return html;
    }

    if (!rows.length) {
      return html + '<div class="card"><div class="card-head"><h2>접수된 문의</h2></div>' +
        '<p class="card-sub">아직 접수된 문의가 없습니다. 공개 페이지의 <a href="../#contact" target="_blank" rel="noopener">협업 문의 폼</a>으로 들어온 문의가 여기에 쌓입니다.</p></div>';
    }

    html += '<div class="stat-grid">' +
      stat('신규 문의', fmt(newInquiryCount()), '전체 ' + fmt(rows.length) + '건') +
      stat('협의 중', fmt(rows.filter(function (r) { return r.status === 'in_progress'; }).length), '') +
      stat('계약 완료', fmt(rows.filter(function (r) { return r.status === 'contracted'; }).length), '') +
      stat('종료', fmt(rows.filter(function (r) { return r.status === 'closed'; }).length), '') +
      stat('프리미엄 문의', fmt(rows.filter(function (r) { return premiumTypeOf(r).indexOf('TYPE A') >= 0; }).length) +
        ' / ' + fmt(rows.filter(function (r) { return premiumTypeOf(r).indexOf('TYPE B') >= 0; }).length) +
        ' / ' + fmt(rows.filter(function (r) { return premiumTypeOf(r).indexOf('TYPE C') >= 0; }).length),
        'A 전환형 / B 노출형 / C 확산형') +
      '</div>';

    html += '<div class="card"><div class="card-head"><h2>접수된 문의</h2><span class="card-sub">최신순 ' + rows.length + '건</span></div>' +
      '<div class="table-wrap"><table class="table"><thead><tr>' +
        '<th>접수</th><th>회사 / 담당자</th><th>연락처</th><th>희망 상품</th><th>예상 견적</th><th>상태</th><th></th>' +
      '</tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr>' +
          '<td style="white-space:nowrap;color:var(--ink-3)">' + esc(dtText(r.created_at)) + '</td>' +
          '<td><b>' + esc(r.company_name || '') + '</b>' +
            '<div style="font-size:11.5px;color:var(--ink-3);margin-top:2px">' + esc(r.contact_name || '') + '</div></td>' +
          '<td style="word-break:break-all">' + esc(r.contact_info || '') + '</td>' +
          '<td>' + esc(r.selected_plan || '—') +
            (premiumTypeOf(r) ? '<div class="chip chip--paid" style="margin-top:4px">' + esc(premiumTypeOf(r)) + '</div>' : '') + '</td>' +
          '<td style="white-space:nowrap">' + esc(r.estimated_total || '—') + '</td>' +
          '<td><select class="inq-sel" data-inq-status data-id="' + esc(r.id) + '">' + inqStatusOptions(r.status || 'new') + '</select></td>' +
          '<td><button class="btn btn--xs" type="button" data-act="inq-open" data-id="' + esc(r.id) + '">상세</button></td>' +
        '</tr>';
      }).join('') +
      '</tbody></table></div></div>';
    return html;
  }

  function openInquiryModal(row) {
    if (!row) return;
    var options = Array.isArray(row.selected_options) ? row.selected_options : [];
    var optHtml = options.length ? options.map(function (o) {
      return '<span class="chip" style="margin:0 4px 4px 0">' + esc(o.title || '') + (o.period ? ' · ' + esc(o.period) : '') +
        (o.price != null ? ' · ' + fmt(o.price) + '원' : '') + '</span>';
    }).join('') : '';
    var contact = String(row.contact_info || '');
    var mailto = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact)
      ? 'mailto:' + contact + '?subject=' + encodeURIComponent('복대리 탐방 광고 협업 문의 회신') : '';

    var body = '<div style="display:grid">' +
      inqDetailRow('접수', esc(dtText(row.created_at))) +
      inqDetailRow('회사/브랜드', esc(row.company_name || '')) +
      inqDetailRow('담당자', esc(row.contact_name || '')) +
      inqDetailRow('연락처', esc(row.contact_info || '')) +
      inqDetailRow('희망 상품', esc(row.selected_plan || '')) +
      (premiumTypeOf(row) ? inqDetailRow('프리미엄 유형', '<b>' + esc(premiumTypeOf(row)) + '</b>' +
        (premiumScopeOf(row) ? '<div style="color:var(--ink-3);margin-top:3px">포함 : ' + esc(premiumScopeOf(row)) + '</div>' : '')) : '') +
      inqDetailRow('선택 옵션', optHtml) +
      inqDetailRow('예상 견적', esc(row.estimated_total || '')) +
      inqDetailRow('희망 일정', esc(row.preferred_schedule || '')) +
      inqDetailRow('요청 사항', row.message ? esc(row.message).replace(/\n/g, '<br>') : '') +
      inqDetailRow('유입 위치', esc(row.source_ref || '')) +
      '</div>' +
      '<div class="form-row" style="margin-top:14px">' +
        f('상태', '<select id="inqModalStatus">' + inqStatusOptions(row.status || 'new') + '</select>') +
        f('채널', '<input type="text" value="' + esc(row.channel_slug || CH) + '" disabled>') +
      '</div>' +
      f('관리자 메모', '<textarea id="inqMemo" rows="4" placeholder="통화 내용·견적 금액·다음 액션 등을 적어 두세요.">' + esc(row.admin_memo || '') + '</textarea>') +
      '<p class="hint">메모와 상태는 저장 버튼을 눌러야 DB에 반영됩니다.</p>';

    var foot = '<button class="btn" type="button" data-close>닫기</button>' +
      (mailto ? '<a class="btn" href="' + esc(mailto) + '">메일로 회신</a>' : '') +
      '<button class="btn btn--solid" type="button" data-act="inq-save" data-id="' + esc(row.id) + '">저장</button>';

    openModal('문의 상세', body, foot, { wide: true });
  }

  /* ---------- Phase 1: 대행사·FAQ 설정 ---------- */
  function viewAgency() {
    if (S.setupIssue) return pageHead('대행사·FAQ 설정') + setupCard();
    if (!S.channel) return pageHead('대행사·FAQ 설정') + emptyChannel();

    var a = S.draft.agency_partnership || {};
    var q = S.draft.process_faqs || {};
    var items = Array.isArray(a.items) ? a.items : [];
    var faqs = Array.isArray(q.items) ? q.items : [];

    var html = pageHead('대행사·FAQ 설정',
      '공개 페이지 AGENCY PARTNERSHIP 섹션과 협업 FAQ 아코디언의 내용을 수정합니다. 저장하면 공개 페이지에 바로 반영됩니다.',
      '<button class="btn" type="button" data-act="preview">미리보기</button>' +
      '<button class="btn btn--solid" type="button" data-act="agency-save">저장</button>');

    html += '<div class="card"><div class="card-head"><h2>대행사 파트너십</h2>' +
      '<span class="card-sub">할인율·대행사 단가는 노출하지 말고 별도 문의로 연결하세요.</span></div>' +
      '<div class="form-row form-row--3">' +
        f('라벨 (영문)', tf('agency_partnership.label', a.label)) +
        f('키커', tf('agency_partnership.kicker', a.kicker)) +
        f('버튼 문구', tf('agency_partnership.ctaLabel', a.ctaLabel)) +
      '</div>' +
      f('섹션 제목', tf('agency_partnership.title', a.title)) +
      f('섹션 설명', af('agency_partnership.sub', a.sub, 2)) +
      '<div class="card-head" style="margin-top:16px"><h3>제공 항목</h3><span class="card-sub">' + items.length + '개</span></div>';

    items.forEach(function (it, i) {
      var b = 'agency_partnership.items.' + i;
      html += '<div class="plan-card" style="margin-bottom:10px">' +
        '<div class="card-head" style="margin-bottom:8px"><h3>' + esc(it.title || '새 항목') + '</h3>' +
          '<div style="display:flex;gap:6px">' +
            '<button class="mini-btn" type="button" data-act="agency-move" data-val="' + i + ':-1" title="위로">↑</button>' +
            '<button class="mini-btn" type="button" data-act="agency-move" data-val="' + i + ':1" title="아래로">↓</button>' +
            '<button class="mini-btn" type="button" data-act="agency-del" data-val="' + i + '" title="삭제">✕</button>' +
          '</div></div>' +
        f('항목명', tf(b + '.title', it.title)) +
        f('설명', tf(b + '.desc', it.desc)) +
        '</div>';
    });
    html += '<button class="btn btn--xs" type="button" data-act="agency-add">+ 항목 추가</button>' +
      f('하단 메모', tf('agency_partnership.note', a.note)) +
      '</div>';

    html += '<div class="card"><div class="card-head"><h2>협업 FAQ</h2>' +
      '<span class="card-sub">' + faqs.length + '개 · 공개 페이지 아코디언 순서</span></div>' +
      '<div class="form-row">' +
        f('FAQ 제목', tf('process_faqs.title', q.title)) +
        f('FAQ 설명', tf('process_faqs.note', q.note)) +
      '</div>';

    faqs.forEach(function (item, i) {
      var b = 'process_faqs.items.' + i;
      html += '<div class="plan-card" style="margin-bottom:10px">' +
        '<div class="card-head" style="margin-bottom:8px"><h3>' + esc(item.q || '새 질문') + '</h3>' +
          '<div style="display:flex;gap:6px">' +
            '<button class="mini-btn" type="button" data-act="faq-move" data-val="' + i + ':-1" title="위로">↑</button>' +
            '<button class="mini-btn" type="button" data-act="faq-move" data-val="' + i + ':1" title="아래로">↓</button>' +
            '<button class="mini-btn" type="button" data-act="faq-del" data-val="' + i + '" title="삭제">✕</button>' +
          '</div></div>' +
        f('질문', tf(b + '.q', item.q)) +
        f('답변', af(b + '.a', item.a, 3)) +
        '</div>';
    });
    html += '<button class="btn btn--xs" type="button" data-act="faq-add">+ FAQ 추가</button>' +
      '</div>';

    html += '<div class="btn-row" style="justify-content:flex-end;margin-bottom:40px">' +
      '<button class="btn btn--solid" type="button" data-act="agency-save">저장 후 공개 페이지 반영</button></div>';
    return html;
  }

  /* ---------- 8. 미디어킷 설정 ---------- */
  function viewSettings() {
    if (S.setupIssue) return pageHead('미디어킷 설정') + setupCard();
    if (!S.channel) return pageHead('미디어킷 설정') + emptyChannel();
    var d = S.draft;
    var h = d.hero || {};
    var k = d.contact || {};

    var html = pageHead('미디어킷 설정',
      '섹션 공개 여부와 첫 화면 문구, 문의 정보를 관리합니다.',
      '<button class="btn" type="button" data-act="preview">미리보기</button>' +
      '<button class="btn btn--solid" type="button" data-act="settings-save">저장</button>');

    html += '<div class="card"><div class="card-head"><h2>섹션 공개</h2><span class="card-sub">끈 섹션은 공개 페이지와 상단 메뉴에서 숨겨집니다.</span></div>' +
      '<div class="grid-toggles">' + SECTION_KEYS.map(function (s) {
        var on = !d.sections || d.sections[s.key] !== false;
        return '<div class="switch"><div><p class="sw-label">' + esc(s.label) + '</p></div>' +
          '<button class="toggle" type="button" data-toggle="sections.' + s.key + '" aria-checked="' + on + '" aria-label="' + esc(s.label) + ' 공개"></button></div>';
      }).join('') + '</div>' +
      '<p class="hint">HERO(첫 화면)는 항상 표시됩니다. 섹션 번호는 공개된 섹션만 세어 자동으로 매겨집니다.</p></div>';

    html += '<div class="card"><div class="card-head"><h2>HERO 첫 화면</h2></div>' +
      '<div class="form-row form-row--3">' +
        f('위 문구', tf('hero.kicker', h.kicker)) +
        f('큰 숫자 (만 단위)', nf('hero.total.value', h.total && h.total.value)) +
        f('숫자 뒤 단위', tf('hero.total.suffix', h.total && h.total.suffix)) +
      '</div>' +
      '<div class="form-row">' +
        f('"만" 표기', tf('hero.total.wan', h.total && h.total.wan)) +
        '<div style="padding-top:22px">' + cb('hero.total.approx', !!(h.total && h.total.approx), '숫자 앞에 "약" 붙이기') + '</div>' +
      '</div>' +
      f('서브카피', tf('hero.subcopy', h.subcopy)) +
      f('한 줄 소개 (비우면 표시 안 함)', tf('hero.introLine', h.introLine), '헤드라인·서브카피와 겹치지 않는 짧은 한 줄만 보입니다.') +
      f('보조 지표 칩 (줄바꿈으로 구분)', af('hero.chipsText', (h.chips || []).join('\n'), 4)) +
      '</div>';

    html += '<div class="card"><div class="card-head"><h2>문의 영역</h2></div>' +
      f('헤드라인', tf('contact.headline', k.headline)) +
      f('설명', af('contact.body', k.body, 2)) +
      '<div class="table-wrap"><table class="table"><thead><tr><th>항목</th><th>값</th><th>링크</th><th></th></tr></thead><tbody>';
    (k.info || []).forEach(function (r, i) {
      html += '<tr><td>' + tf('contact.info.' + i + '.label', r.label) + '</td>' +
        '<td>' + tf('contact.info.' + i + '.value', r.value) + '</td>' +
        '<td>' + tf('contact.info.' + i + '.href', r.href) + '</td>' +
        '<td><button class="mini-btn" type="button" data-act="info-del" data-val="' + i + '">✕</button></td></tr>';
    });
    html += '</tbody></table></div><button class="btn btn--xs" type="button" data-act="info-add" style="margin-top:8px">+ 항목 추가</button>' +
      f('푸터 문구', tf('contact.footerNote', k.footerNote)) +
      '</div>';

    html += '<div class="card"><div class="card-head"><h2>최종 공개 반영</h2></div>' +
      '<p class="card-sub">설정을 저장한 뒤 공개 페이지를 캐시 없이 새로 엽니다. 저장된 내용은 그 자체로 이미 공개 페이지에 반영됩니다.</p>' +
      '<div class="btn-row" style="margin-top:12px">' +
        '<button class="btn btn--solid" type="button" data-act="settings-save">저장</button>' +
        '<button class="btn btn--accent" type="button" data-act="publish">최종 공개 반영</button>' +
      '</div></div>';
    return html;
  }

  /* ---------- 9. 인스타그램 ---------- */
  function viewInstagram() {
    var ig = (S.integration && S.integration.instagram) || {};
    var api = ig.api || {};
    var st = (S.channel && S.channel.ig_sync_status) || {};
    var status = st.status || api.status || '';
    var isOk = status === 'ok';
    var isErr = status === 'error';
    var lastSync = (S.channel && S.channel.ig_last_synced_at) || st.synced_at || api.last_synced_at || '';
    var followers = st.followers_count != null ? st.followers_count : (api.followers_count != null ? api.followers_count : null);
    var mediaCount = st.media_count != null ? st.media_count : (api.media_count != null ? api.media_count : null);
    var collected = S.items.filter(function (i) { return !!i.ig_media_id; });
    var pending = collected.filter(function (i) { return !i.is_public; });
    var a30 = st.last_30d || api.last_30d || null;
    var a90 = st.last_90d || api.last_90d || null;
    var token = st.token || api.token || {};
    var runUrl = (st.run && st.run.run_url) || api.run_url || '';
    var errMsg = (st.error && st.error.message) || api.last_error || '';

    var pill = isOk
      ? '<span class="pill pill--ok">정상 · ' + esc(dtText(lastSync)) + '</span>'
      : isErr
        ? '<span class="pill pill--danger">오류</span>'
        : '<span class="pill pill--muted">수집 기록 없음</span>';

    var html = pageHead('인스타그램 연동',
      'GitHub Actions 가 매일 06:00(KST) Meta 공식 Graph API 로 팔로워·도달·조회수와 게시물 성과를 모아 DB에 넣습니다. 새 게시물은 <b>비공개</b>로 들어오고, 아래 콘텐츠 관리에서 공개를 켜면 미디어킷에 나타납니다.',
      '<a class="btn btn--solid" href="' + IG_ACTIONS_URL + '" target="_blank" rel="noopener">지금 수동 실행 ↗</a>');

    /* 동기화 상태 */
    html += '<div class="card"><div class="card-head"><h2>동기화 상태</h2>' + pill + '</div>';
    html += '<div class="table-wrap"><table class="table"><tbody>' +
      '<tr><th style="width:170px">마지막 수집</th><td>' + esc(dtText(lastSync)) +
        (runUrl ? ' · <a class="link" href="' + esc(runUrl) + '" target="_blank" rel="noopener">실행 로그</a>' : '') + '</td></tr>' +
      '<tr><th>공개 데이터 반영</th><td>' + esc(S.channel && S.channel.metrics_published_at ? dtText(S.channel.metrics_published_at) : '아직 반영 기록 없음') +
        ' <span class="card-sub">관리자가 승인한 시각</span></td></tr>' +
      '<tr><th>결과</th><td>' + (isOk ? '<b style="color:var(--ok)">정상(ok)</b>' : isErr ? '<b style="color:var(--danger)">오류(error)</b>' : '—') +
        (st.collected != null ? ' · 이번 수집 ' + fmt(st.collected) + '건 (새 ' + fmt(st.new_items || 0) + ' / 갱신 ' + fmt(st.updated_items || 0) + ')' : '') + '</td></tr>' +
      '<tr><th>팔로워 (API)</th><td>' + fmt(followers) + '</td></tr>' +
      '<tr><th>게시물 수 (API)</th><td>' + fmt(mediaCount) + '</td></tr>' +
      '<tr><th>최근 30일</th><td>도달 ' + (a30 ? fmt(a30.reach) : '—') + ' · 조회 ' + (a30 ? fmt(a30.views) : '—') +
        (a30 && a30.days ? ' <span class="card-sub">(' + a30.days + '일분)</span>' : '') + '</td></tr>' +
      '<tr><th>최근 90일</th><td>도달 ' + (a90 ? fmt(a90.reach) : '—') + ' · 조회 ' + (a90 ? fmt(a90.views) : '—') + '</td></tr>' +
      '<tr><th>토큰</th><td>' + esc(tokenLabel(token)) +
        (token.source ? ' <span class="card-sub">' + esc(token.source === 'token_override' ? 'DB 보관 토큰' : token.source === 'refreshed' ? '이번 실행 연장' : 'GitHub Secrets') + '</span>' : '') +
        '</td></tr>' +
      '</tbody></table></div>';

    if (isErr && errMsg) {
      html += '<div class="alert alert--error" style="margin-top:12px"><b>마지막 실행 오류</b><br>' + esc(errMsg) +
        (st.error && st.error.code ? ' <span class="card-sub">(code ' + esc(st.error.code) + ')</span>' : '') + '</div>';
    }
    if (!lastSync) {
      html += '<div class="alert alert--info" style="margin-top:12px">아직 자동 수집 기록이 없습니다. 아래 <b>1회 설정</b>을 마치고 <b>지금 수동 실행</b>을 한 번 눌러 주세요.</div>';
    }

    /* 수집된 콘텐츠 */
    html += '<div class="card" style="margin-top:12px"><div class="card-head"><h2>수집된 콘텐츠</h2>' +
      '<span class="card-sub">인스타에서 가져온 항목 ' + collected.length + '건 · 공개 ' + (collected.length - pending.length) + '건 · 비공개(대기) ' + pending.length + '건</span></div>' +
      '<p class="card-sub">새로 수집된 콘텐츠는 <b>is_public = false</b> 로 저장됩니다. 제목·브랜드·카테고리·협업 구분은 관리자가 정하고, 이후 수집은 <b>synced_metrics</b>(수집 전용 수치)만 갱신합니다. 공개 수치는 콘텐츠 관리에서 <b>수치 반영</b>을 눌러야 바뀝니다.</p>' +
      '<div class="btn-row" style="margin-top:12px">' +
        '<button class="btn btn--solid" type="button" data-act="go-pending"' + (pending.length ? '' : ' disabled') + '>비공개(수집 대기) ' + pending.length + '건 보기</button>' +
        '<button class="btn" type="button" data-act="nav" data-val="contents">콘텐츠 관리로</button>' +
      '</div></div>';

    /* 인구통계 */
    var aud = (st.audience || api.audience || {});
    if (aud && (aud.city || aud.gender || aud.age)) {
      html += '<div class="card" style="margin-top:12px"><div class="card-head"><h2>팔로워 인구통계 (API)</h2>' +
        '<span class="card-sub">follower_demographics · lifetime</span></div>' +
        '<div class="table-wrap"><table class="table"><thead><tr><th>구분</th><th>상위 값</th></tr></thead><tbody>';
      [['city', '지역'], ['age', '연령'], ['gender', '성별']].forEach(function (pair) {
        var rows = aud[pair[0]];
        if (!rows || !rows.length) return;
        html += '<tr><th style="width:120px">' + pair[1] + '</th><td>' +
          rows.slice(0, 6).map(function (r) { return esc(r.key) + ' <b>' + fmt(r.value) + '</b>'; }).join(' · ') +
          '</td></tr>';
      });
      html += '</tbody></table></div><p class="hint">참고용입니다. 미디어킷에 보이는 수치는 [채널 인사이트]의 비교 표에서 항목별로 반영할 수 있습니다.</p></div>';
    }

    /* 1회 설정 */
    html += '<div class="card" style="margin-top:12px"><div class="card-head"><h2>1회 설정 — GitHub Actions</h2>' +
      '<span class="pill pill--muted">비밀값은 GitHub Secrets 에만</span></div>' +
      '<ol class="setup-steps" style="padding-left:18px">' +
        '<li>Instagram 을 <b>프로페셔널 계정</b>으로 두고 Facebook 페이지와 연결합니다.</li>' +
        '<li><a class="link" href="https://developers.facebook.com/" target="_blank" rel="noopener">Meta for Developers</a> 앱에 <b>Instagram Graph API</b> 제품을 추가하고 <b>instagram_basic · instagram_manage_insights · pages_show_list</b> 권한으로 <b>장기 액세스 토큰</b>을 발급합니다.</li>' +
        '<li>비즈니스 계정 ID(<code>instagram_business_account.id</code>)를 확인합니다. (기본값 <code>17841463387295909</code>)</li>' +
        '<li>Supabase Dashboard → <b>Project Settings → API</b> 에서 <b>service_role</b> 키를 복사합니다. (이 화면에는 붙여넣지 마세요)</li>' +
        '<li><a class="link" href="' + IG_SECRETS_URL + '" target="_blank" rel="noopener">Settings → Secrets and variables → Actions</a> 에 아래 6개를 등록합니다.</li>' +
        '<li><a class="link" href="' + IG_ACTIONS_URL + '" target="_blank" rel="noopener">워크플로</a>에서 <b>Run workflow</b> 로 한 번 수동 실행해 확인합니다.</li>' +
      '</ol>' +
      '<div class="table-wrap" style="margin-top:10px"><table class="table"><thead><tr><th>Secret 이름</th><th>필수</th><th>설명</th></tr></thead><tbody>' +
        '<tr><td><code>IG_ACCESS_TOKEN</code></td><td>필수</td><td>Meta 장기 액세스 토큰 (약 60일마다 갱신)</td></tr>' +
        '<tr><td><code>IG_USER_ID</code></td><td>선택</td><td>인스타 비즈니스 계정 ID (기본 17841463387295909)</td></tr>' +
        '<tr><td><code>IG_APP_ID</code></td><td>선택</td><td>토큰 유효기간 확인·연장에 사용</td></tr>' +
        '<tr><td><code>IG_APP_SECRET</code></td><td>선택</td><td>위와 함께 사용 (앱 시크릿)</td></tr>' +
        '<tr><td><code>SUPABASE_URL</code></td><td>필수</td><td><code>' + esc(B.config.url) + '</code></td></tr>' +
        '<tr><td><code>SUPABASE_SERVICE_ROLE_KEY</code></td><td>필수</td><td>서버 전용 키 — RLS 우회, Actions Secret 에만 보관</td></tr>' +
      '</tbody></table></div>' +
      '<p class="hint">보안: 액세스 토큰·서비스 키는 공개 페이지 코드, data.js, DB 공개 컬럼에 넣지 않습니다. 저장소에 커밋된 스크립트는 Secret 을 환경변수로만 읽습니다.</p>' +
      '<p class="hint">처음 한 번: Actions 화면에 워크플로가 보이지 않으면 저장소의 <code>deploy/sync-instagram.workflow.yml</code> 을 <code>.github/workflows/sync-instagram.yml</code> 로 복사해 커밋하세요. (앱 권한으로 워크플로 파일을 직접 올릴 수 없습니다)</p>' +
      '<div class="btn-row" style="margin-top:10px"><a class="btn" href="' + IG_SECRETS_URL + '" target="_blank" rel="noopener">Secrets 설정 열기 ↗</a>' +
      '<a class="btn" href="' + IG_ACTIONS_URL + '" target="_blank" rel="noopener">워크플로 열기 ↗</a>' +
      '<a class="btn btn--xs" href="../scripts/sync-instagram.mjs" target="_blank" rel="noopener">수집 스크립트 보기</a></div>' +
      '<p class="hint">실행 일정: 매일 06:00 KST · 수동 실행 시 <code>sync_limit</code>(게시물 수) · <code>thumbs</code>(썸네일 업로드) · <code>dry_run</code> 을 지정할 수 있습니다.</p></div>';

    /* CSV */
    html += '<div class="card" style="margin-top:12px"><div class="card-head"><h2>CSV 일괄 업로드 (수동)</h2>' +
      '<span class="card-sub">자동 수집과 함께 쓸 수 있습니다</span></div>' +
      '<p class="card-sub">Meta Business Suite → 콘텐츠 → 내보내기(CSV) 파일을 올리면 콘텐츠 성과가 바로 반영됩니다. 같은 게시물은 자동 수집 시 인스타 항목과 연결됩니다.</p>' +
      '<div class="btn-row" style="margin-top:12px"><button class="btn" type="button" data-act="csv-open">CSV 일괄 업로드</button>' +
      '<button class="btn btn--xs" type="button" data-act="csv-download">표준 CSV 양식 내려받기</button></div></div>';

    /* 계정 메모 */
    html += '<div class="card" style="margin-top:12px"><div class="card-head"><h2>계정 정보 · 메모</h2>' +
      '<span class="card-sub">여기 값은 표시·기록용입니다. 자동 수집의 계정은 Actions 의 IG_USER_ID 를 따릅니다.</span></div>' +
      '<div class="form-row">' +
        f('Instagram 핸들', '<input type="text" id="igHandle" value="' + esc(ig.handle || (st.username ? '@' + st.username : '@luck__manager')) + '" placeholder="@luck__manager">') +
        f('비즈니스 계정 ID', '<input type="text" id="igUserId" value="' + esc(ig.user_id || '') + '" placeholder="17841463387295909">') +
      '</div>' +
      f('메모', '<textarea id="igNote" rows="2">' + esc(ig.note || '') + '</textarea>') +
      (ig.updated_at ? '<p class="hint">마지막 저장 ' + esc(dtText(ig.updated_at)) + '</p>' : '') +
      '<div class="btn-row" style="margin-top:12px"><button class="btn btn--solid" type="button" data-act="ig-save">메모 저장</button></div>' +
      '<p class="hint">토큰 입력란은 없습니다. 자동 수집 토큰은 GitHub Secrets 의 <code>IG_ACCESS_TOKEN</code> 에만 두세요. (DB·브라우저에 남기지 않습니다)</p></div>';
    return html;
  }

  /* ---------- 10. 백업 ---------- */
  function viewBackup() {
    var email = S.session && S.session.user ? S.session.user.email : '—';
    var html = pageHead('데이터 백업·설정',
      '전체 데이터를 JSON 으로 보관하고, 다른 기기에서 그대로 복원할 수 있습니다.', '');

    html += '<div class="split">' +
      '<div class="card"><div class="card-head"><h2>내보내기</h2></div>' +
        '<p class="card-sub">채널 설정·콘텐츠·브랜드·사례·연동 설정을 JSON 한 파일로 저장합니다.</p>' +
        '<div class="btn-row" style="margin-top:12px">' +
          '<button class="btn btn--solid" type="button" data-act="export-json">JSON 내보내기</button>' +
          '<button class="btn" type="button" data-act="export-csv">콘텐츠 CSV 내보내기</button>' +
        '</div>' +
        '<p class="hint">콘텐츠 CSV 는 엑셀에서 열어 수정한 뒤 다시 업로드할 수 있습니다.</p></div>' +
      '<div class="card"><div class="card-head"><h2>가져오기</h2></div>' +
        '<p class="card-sub">내보낸 JSON 을 올리면 slug/이름 기준으로 기존 항목을 갱신하고 새 항목을 추가합니다.</p>' +
        '<div class="btn-row" style="margin-top:12px">' +
          '<label class="btn" style="cursor:pointer">JSON 가져오기<input type="file" id="importFile" accept="application/json,.json" hidden></label>' +
        '</div>' +
        '<p class="hint">가져오기 전에 현재 상태를 먼저 내보내 두시길 권합니다.</p></div>' +
    '</div>';

    html += '<div class="card"><div class="card-head"><h2>계정</h2></div>' +
      '<p style="font-size:13px">로그인 계정 <b>' + esc(email) + '</b></p>' +
      '<p class="hint">저장 권한은 Supabase Auth 로그인 사용자 중 bbbxks@naver.com(또는 admin_users 등록자)에게만 있습니다.</p>' +
      '<div class="btn-row" style="margin-top:12px">' +
        '<button class="btn" type="button" data-act="forgot-open">비밀번호 재설정 메일 받기</button>' +
        '<button class="btn btn--danger" type="button" data-act="logout">로그아웃</button>' +
      '</div></div>';

    html += '<div class="card"><div class="card-head"><h2>연결 정보</h2></div>' +
      '<table class="table"><tbody>' +
        '<tr><th>Supabase URL</th><td><code>' + esc(B.config.url) + '</code></td></tr>' +
        '<tr><th>프로젝트</th><td>blcujzgszfylhdeuwkqf · 채널 <code>' + esc(CH) + '</code></td></tr>' +
        '<tr><th>스토리지 버킷</th><td><code>' + esc(B.config.bucket) + '</code> (public read / admin write)</td></tr>' +
        '<tr><th>스키마 파일</th><td><code>supabase/schema.sql</code> · 시드 <code>supabase/seed.sql</code></td></tr>' +
      '</tbody></table></div>';
    return html;
  }

  /* ============================================================
     모달: 콘텐츠 편집
     ============================================================ */
  function blankItem() {
    var maxOrder = S.items.reduce(function (m, i) { return Math.max(m, i.sort_order || 0); }, 0);
    return {
      slug: '', title: '', brand: '', type: '', categories: [], collab: null,
      pinned: false, sort_order: maxOrder + 10, is_public: true,
      thumb_url: '', post_url: '', published_at: '', metrics_updated_at: today(),
      views: null, reach: null, likes: null, comments: null, saves: null, shares: null,
      non_follower_ratio: null, campaign_goal: '', production_note: '', visible_metrics: {}
    };
  }

  function syncedBox(it) {
    var sm = it.synced_metrics || {};
    var diffs = syncedDiff(it);
    var labels = { views: '조회수', reach: '도달 계정', likes: '좋아요', comments: '댓글', saves: '저장', shares: '공유' };
    var rows = diffs.map(function (k) {
      return '<tr><td>' + labels[k] + '</td><td class="num">' + fmt(it[k]) + '</td><td class="num"><b>' + fmt(sm[k]) + '</b></td></tr>';
    }).join('');
    return '<div class="synced-box">' +
      '<div class="synced-head"><b>최신 수집 수치 있음</b><span>' + esc(sm.synced_at ? dtText(sm.synced_at) : '') + '</span></div>' +
      '<div class="table-wrap"><table class="table"><thead><tr><th>지표</th><th class="num">현재 공개</th><th class="num">최신 수집</th></tr></thead><tbody>' +
        rows + '</tbody></table></div>' +
      '<div class="btn-row" style="margin-top:10px">' +
        '<button class="btn btn--xs btn--solid" type="button" data-act="item-synced" data-id="' + esc(it.id) + '">수치 반영</button>' +
        '<span class="hint">제목·브랜드·카테고리·공개 여부는 그대로 둡니다.</span>' +
      '</div></div>';
  }

  function openItemModal(item, isNew) {
    var it = item || blankItem();
    var cats = (S.draft && S.draft.categories) || [];
    var vm = it.visible_metrics || {};

    var body = '<form id="itemForm">' +
      '<div class="form-row">' +
        f('제목 *', '<input type="text" id="i_title" required value="' + esc(it.title) + '">') +
        f('공유 슬러그 *', '<input type="text" id="i_slug" required value="' + esc(it.slug) + '" placeholder="spao-naruto">', '공개 주소 ?item=슬러그 에 쓰입니다. 영문·숫자·- 권장.') +
      '</div>' +
      '<div class="form-row form-row--3">' +
        f('브랜드', '<input type="text" id="brand" value="' + esc(it.brand || '') + '">') +
        f('형식', '<select id="i_type"><option value="">미지정</option>' +
          '<option value="reels"' + (it.type === 'reels' ? ' selected' : '') + '>릴스</option>' +
          '<option value="cardnews"' + (it.type === 'cardnews' ? ' selected' : '') + '>카드뉴스</option></select>') +
        f('협업 구분', '<select id="i_collab"><option value="">미지정</option>' +
          '<option value="paid"' + (it.collab === 'paid' ? ' selected' : '') + '>유료 광고 협업</option>' +
          '<option value="editorial"' + (it.collab === 'editorial' ? ' selected' : '') + '>일반 취재</option></select>') +
      '</div>' +
      '<div class="f"><span class="f-label">업종 카테고리 (복수 선택)</span><div class="tag-list" style="gap:8px">' +
        (cats.length ? cats.map(function (c) {
          var on = (it.categories || []).indexOf(c.label) !== -1;
          return '<label class="check"><input type="checkbox" data-cat="' + esc(c.label) + '"' + (on ? ' checked' : '') + '> ' + esc(c.label) + '</label>';
        }).join('') : '<span class="hint">카테고리를 먼저 추가하세요.</span>') +
      '</div></div>' +
      '<div class="form-row form-row--3">' +
        f('순서', '<input type="number" id="i_order" value="' + (it.sort_order || 0) + '">') +
        f('발행일', '<input type="date" id="pub" value="' + esc(it.published_at || '') + '">') +
        f('성과 집계 기준일', '<input type="date" id="mua" value="' + esc(it.metrics_updated_at || '') + '">') +
      '</div>' +
      '<div class="form-row">' +
        '<div style="padding-top:20px"><label class="check"><input type="checkbox" id="pinned"' + (it.pinned ? ' checked' : '') + '> 대표 상단 고정</label></div>' +
        '<div style="padding-top:20px"><label class="check"><input type="checkbox" id="public"' + (it.is_public ? ' checked' : '') + '> 공개</label></div>' +
      '</div>' +
      '<div class="form-row">' +
        f('게시물 링크', '<input type="text" id="url" value="' + esc(it.post_url || '') + '" placeholder="https://www.instagram.com/p/...">') +
        f('썸네일 이미지', '<div style="display:flex;gap:6px"><input type="text" id="i_thumb" value="' + esc(it.thumb_url) + '" placeholder="업로드 또는 URL">' +
          '<label class="btn btn--xs" style="cursor:pointer;flex:none">업로드<input type="file" accept="image/*" data-upload="item-thumb" hidden></label></div>') +
      '</div>' +
      '<div id="thumbPreview" style="margin:-4px 0 10px">' + (it.thumb_url ? '<img src="' + esc(it.thumb_url) + '" alt="" style="width:120px;height:88px;object-fit:cover;border-radius:8px;border:1px solid var(--line)">' : '') + '</div>' +

      (it.id && syncedDiff(it).length ? syncedBox(it) : '') +

      '<div class="divider"></div><p style="font-size:12.5px;font-weight:600;margin-bottom:10px">성과 지표</p>' +
      '<div class="form-row form-row--3">' +
        f('조회수', '<input type="number" id="i_views" value="' + (it.views == null ? '' : it.views) + '">') +
        f('도달 계정', '<input type="number" id="i_reach" value="' + (it.reach == null ? '' : it.reach) + '">') +
        f('좋아요', '<input type="number" id="i_likes" value="' + (it.likes == null ? '' : it.likes) + '">') +
      '</div>' +
      '<div class="form-row form-row--3">' +
        f('댓글', '<input type="number" id="i_comments" value="' + (it.comments == null ? '' : it.comments) + '">') +
        f('저장', '<input type="number" id="i_saves" value="' + (it.saves == null ? '' : it.saves) + '">') +
        f('공유', '<input type="number" id="i_shares" value="' + (it.shares == null ? '' : it.shares) + '">') +
      '</div>' +
      '<div class="form-row">' +
        f('비팔로워 조회 비중 (%)', '<input type="number" step="0.1" id="i_nonf" value="' + (it.non_follower_ratio == null ? '' : it.non_follower_ratio) + '">') +
        '<div></div>' +
      '</div>' +
      '<div class="f"><span class="f-label">지표별 공개 여부 (상세 모달)</span><div class="tag-list" style="gap:10px">' +
        METRIC_DEFS.map(function (m) {
          var on = vm[m.key] !== false;
          return '<label class="check"><input type="checkbox" data-metric="' + m.key + '"' + (on ? ' checked' : '') + '> ' + m.label + '</label>';
        }).join('') + '</div></div>' +

      '<div class="divider"></div>' +
      f('캠페인 목적', '<textarea id="goal" rows="2">' + esc(it.campaign_goal || '') + '</textarea>') +
      f('제작 및 진행 내용', '<textarea id="note" rows="2">' + esc(it.production_note || '') + '</textarea>') +
      '</form>';

    openModal(isNew ? '콘텐츠 추가' : '콘텐츠 수정', body, '<button class="btn" type="button" data-close>취소</button>' +
      '<button class="btn btn--solid" type="button" data-act="item-submit" data-id="' + esc(it.id || '') + '">저장</button>', { wide: true });

    // 임시 값 저장용
    S._editing = { id: it.id || null, isNew: !!isNew, data: clone(it) };
  }

  function readItemForm() {
    var categories = $$('[data-cat]').filter(function (x) { return x.checked; }).map(function (x) { return x.getAttribute('data-cat'); });
    var vm = {};
    $$('[data-metric]').forEach(function (x) { vm[x.getAttribute('data-metric')] = x.checked; });
    function num(id) { var v = $('#' + id).value; return v === '' ? null : Number(v); }
    return {
      slug: $('#i_slug').value.trim(),
      title: $('#i_title').value.trim(),
      brand: $('#brand').value.trim() || null,
      type: $('#i_type').value || null,
      categories: categories,
      collab: $('#i_collab').value || null,
      pinned: $('#pinned').checked,
      sort_order: Number($('#i_order').value) || 0,
      is_public: $('#public').checked,
      thumb_url: $('#i_thumb').value.trim() || null,
      post_url: $('#url').value.trim() || null,
      published_at: $('#pub').value || null,
      metrics_updated_at: $('#mua').value || null,
      views: num('i_views'), reach: num('i_reach'), likes: num('i_likes'),
      comments: num('i_comments'), saves: num('i_saves'), shares: num('i_shares'),
      non_follower_ratio: num('i_nonf'),
      campaign_goal: $('#goal').value.trim() || null,
      production_note: $('#note').value.trim() || null,
      visible_metrics: vm
    };
  }

  async function submitItem(id) {
    var row;
    try { row = readItemForm(); } catch (e) { return; }
    if (!row.title) { toast('제목을 입력하세요.', 'error'); return; }
    if (!row.slug) { toast('슬러그를 입력하세요.', 'error'); return; }
    if (!/^[a-zA-Z0-9_-]+$/.test(row.slug)) { toast('슬러그는 영문·숫자·-·_ 만 쓸 수 있습니다.', 'error'); return; }
    var dup = S.items.some(function (i) { return i.slug === row.slug && i.id !== id; });
    if (dup) { toast('이미 사용 중인 슬러그입니다.', 'error'); return; }

    if (!S.channel) { toast('초기 데이터를 먼저 불러오세요.', 'error'); return; }
    row.channel_slug = CH;
    try {
      if (id) {
        await B.api.updateRow('portfolio_items', id, row);
        toast('콘텐츠를 수정했습니다.', 'ok');
      } else {
        await B.api.insertRows('portfolio_items', [row]);
        toast('콘텐츠를 추가했습니다.', 'ok');
        if (!(S.draft.admin_settings && S.draft.admin_settings.items_initialized)) {
          S.draft.admin_settings.items_initialized = true;
          await B.api.saveChannel({ admin_settings: S.draft.admin_settings });
        }
      }
      closeModal();
      await loadData({ silent: true });
      renderView();
      renderTopState();
    } catch (e) {
      toast(errText(e), 'error');
    }
  }

  /* ---------- 콘텐츠 조작 ---------- */
  async function togglePinned(id) {
    var it = S.items.find(function (i) { return i.id === id; });
    if (!it) return;
    try {
      await B.api.updateRow('portfolio_items', id, { pinned: !it.pinned });
      await loadData({ silent: true }); renderView();
    } catch (e) { toast(errText(e), 'error'); }
  }
  async function toggleVisible(id) {
    var it = S.items.find(function (i) { return i.id === id; });
    if (!it) return;
    try {
      await B.api.updateRow('portfolio_items', id, { is_public: !it.is_public });
      await loadData({ silent: true }); renderView();
    } catch (e) { toast(errText(e), 'error'); }
  }
  async function moveItem(id, dir) {
    var list = sortedItems();
    var i = list.findIndex(function (x) { return x.id === id; });
    var j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    try {
      /* 순서 값이 겹쳐 있으면 10 간격으로 정리한 뒤 교환 */
      var dup = list.some(function (x, k) { return k && (x.sort_order || 0) === (list[k - 1].sort_order || 0); });
      if (dup) {
        for (var k = 0; k < list.length; k++) {
          if ((list[k].sort_order || 0) !== k * 10) {
            await B.api.updateRow('portfolio_items', list[k].id, { sort_order: k * 10 });
          }
        }
        await loadData({ silent: true });
        list = sortedItems();
        i = list.findIndex(function (x) { return x.id === id; });
        j = i + dir;
        if (j < 0 || j >= list.length) return;
      }
      var a = list[i], b = list[j];
      var ao = a.sort_order || 0, bo = b.sort_order || 0;
      await B.api.updateRow('portfolio_items', a.id, { sort_order: bo });
      await B.api.updateRow('portfolio_items', b.id, { sort_order: ao });
      await loadData({ silent: true }); renderView();
    } catch (e) { toast(errText(e), 'error'); }
  }
  async function deleteItems(ids) {
    if (!ids.length) return;
    var ok = await confirmBox('<b>' + ids.length + '개 콘텐츠</b>를 삭제합니다. 되돌릴 수 없습니다.', '삭제');
    if (!ok) return;
    try {
      await B.api.deleteRows('portfolio_items', ids);
      S.selected = {};
      toast('삭제했습니다.', 'ok');
      await loadData({ silent: true }); renderView();
    } catch (e) { toast(errText(e), 'error'); }
  }
  async function bulkPatch(patchFn) {
    var ids = Object.keys(S.selected);
    if (!ids.length) return;
    try {
      for (var i = 0; i < ids.length; i++) {
        var it = S.items.find(function (x) { return x.id === ids[i]; });
        if (!it) continue;
        var patch = patchFn(it);
        if (patch) await B.api.updateRow('portfolio_items', it.id, patch);
      }
      toast(ids.length + '개 항목을 수정했습니다.', 'ok');
      await loadData({ silent: true }); renderView();
    } catch (e) { toast(errText(e), 'error'); }
  }

  /* ============================================================
     CSV
     ============================================================ */
  var CSV_HEADERS = ['slug', 'title', 'brand', 'type', 'categories', 'collab', 'pinned', 'sort_order', 'is_public', 'thumb_url', 'post_url', 'published_at', 'metrics_updated_at', 'views', 'reach', 'likes', 'comments', 'saves', 'shares', 'non_follower_ratio', 'campaign_goal', 'production_note'];

  var ALIASES = {
    slug: ['slug', 'shortcode', 'code', '슬러그'],
    title: ['title', 'caption', 'description', '캡션', '내용', '제목', '콘텐츠 제목', 'post', '게시물'],
    brand: ['brand', '브랜드'],
    type: ['type', 'format', 'media type', '형식', '콘텐츠 유형', '유형'],
    categories: ['categories', 'category', '업종', '카테고리'],
    collab: ['collab', 'collaboration', '협업', '광고', '광고 여부', '유료 여부'],
    views: ['views', 'plays', 'video plays', 'impressions', '조회수', '조회', '재생수', '재생'],
    reach: ['reach', '도달', '도달 계정', '도달수'],
    likes: ['likes', '좋아요', '좋아요수'],
    comments: ['comments', '댓글', '댓글수'],
    saves: ['saves', 'saved', '저장', '저장수'],
    shares: ['shares', '공유', '공유수'],
    post_url: ['post_url', 'permalink', 'url', 'link', 'post url', '게시물 링크', '링크', '주소'],
    published_at: ['published_at', 'publish time', 'publish_time', '게시 시각', '게시 시간', '게시일', '발행일', 'date', '날짜', '작성일'],
    non_follower_ratio: ['non_follower_ratio', 'non-follower', '비팔로워 비율', '비팔로워']
  };

  function parseCSV(text) {
    text = String(text || '').replace(/^\uFEFF/, '');
    var rows = [], row = [], cur = '', inQ = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (inQ) {
        if (c === '"') {
          if (text[i + 1] === '"') { cur += '"'; i++; }
          else inQ = false;
        } else cur += c;
      } else if (c === '"') inQ = true;
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else if (c !== '\r') cur += c;
    }
    if (cur.length || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return String(x).trim() !== ''; }); });
  }

  function normHeader(h) {
    return String(h || '').toLowerCase().replace(/[\s_\-\/()]/g, '').replace(/[()]/g, '');
  }
  function mapHeaders(headers) {
    var norm = headers.map(normHeader);
    var map = {};
    Object.keys(ALIASES).forEach(function (field) {
      var names = ALIASES[field].map(normHeader);
      for (var i = 0; i < names.length; i++) {
        var idx = norm.indexOf(names[i]);
        if (idx !== -1) { map[field] = idx; return; }
      }
    });
    return map;
  }
  function parseCount(v) {
    if (v === null || v === undefined) return null;
    var s = String(v).trim();
    if (!s) return null;
    if (/^[\d,.\s]+$/.test(s)) {
      var n = Number(s.replace(/[, \s]/g, ''));
      return isFinite(n) ? n : null;
    }
    var m = s.replace(/,/g, '').match(/([\d.]+)\s*(k|천|만|m|백만|mil|million)?/i);
    if (!m) return null;
    var num = Number(m[1]);
    if (!isFinite(num)) return null;
    var unit = (m[2] || '').toLowerCase();
    if (unit === 'k' || unit === '천') num *= 1000;
    else if (unit === '만') num *= 10000;
    else if (unit === 'm' || unit === '백만' || unit === 'mil' || unit === 'million') num *= 1000000;
    return Math.round(num);
  }
  function parseDate(v) {
    if (!v) return null;
    var s = String(v).trim();
    if (!s) return null;
    var m = s.match(/(\d{4})[-.\/년]\s*(\d{1,2})[-.\/월]\s*(\d{1,2})/);
    if (m) {
      return m[1] + '-' + String(m[2]).padStart(2, '0') + '-' + String(m[3]).padStart(2, '0');
    }
    var d = new Date(s);
    if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
    return null;
  }
  function slugFromUrl(url) {
    if (!url) return '';
    var m = String(url).match(/\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
    return m ? m[1] : '';
  }
  function slugify(s) {
    var base = String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    if (base) return base.slice(0, 48);
    return 'item-' + Date.now().toString(36).slice(-5);
  }
  function cleanTitle(s) {
    return String(s || '')
      .replace(/^["'\s]+|["'\s]+$/g, '')
      .split('\n')[0]
      .replace(/#[^\s#]+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 70);
  }

  function rowsToItems(rows, headers) {
    var map = mapHeaders(headers);
    var out = [];
    rows.forEach(function (r, idx) {
      function cell(field) {
        var i = map[field];
        return i === undefined ? '' : String(r[i] == null ? '' : r[i]).trim();
      }
      var caption = cell('title');
      var title = cleanTitle(caption);
      var url = cell('post_url');
      var slug = cell('slug') || slugFromUrl(url);
      if (!slug && !title) return;
      if (!slug) slug = slugify(title);
      if (!title) title = slug;

      var type = cell('type').toLowerCase();
      if (/reel|릴스/.test(type)) type = 'reels';
      else if (/card|카드/.test(type)) type = 'cardnews';
      else type = '';

      var collab = cell('collab').toLowerCase();
      if (/paid|유료|광고/.test(collab)) collab = 'paid';
      else if (/editorial|press|취재|일반/.test(collab)) collab = 'editorial';
      else collab = '';

      var cats = cell('categories').split(/[;,|]/).map(function (x) { return x.trim(); }).filter(Boolean);

      out.push({
        slug: slug,
        title: title,
        brand: cell('brand') || null,
        type: type || null,
        categories: cats,
        collab: collab || null,
        pinned: /^(true|1|y|yes|고정)$/i.test(cell('pinned')),
        sort_order: parseCount(cell('sort_order')) || (idx + 1) * 10,
        is_public: !/^(false|0|n|no|비공개)$/i.test(cell('is_public')),
        thumb_url: cell('thumb_url') || null,
        post_url: url || null,
        published_at: parseDate(cell('published_at')),
        metrics_updated_at: parseDate(cell('metrics_updated_at')) || today(),
        views: parseCount(cell('views')),
        reach: parseCount(cell('reach')),
        likes: parseCount(cell('likes')),
        comments: parseCount(cell('comments')),
        saves: parseCount(cell('saves')),
        shares: parseCount(cell('shares')),
        non_follower_ratio: parseCount(cell('non_follower_ratio')),
        campaign_goal: cell('campaign_goal') || null,
        production_note: cell('production_note') || null,
        visible_metrics: {}
      });
    });
    return out;
  }

  function openCsvModal() {
    var body = '<div class="alert alert--info">Meta Business Suite → 콘텐츠 → <b>내보내기(CSV)</b> 파일을 그대로 올리거나, 표준 양식을 내려받아 채우세요. 인식되는 열: 게시물/캡션, Permalink, 게시 시간, 조회, 도달, 좋아요, 댓글, 저장, 공유.</div>' +
      '<div class="form-row">' +
        '<label class="f"><span class="f-label">CSV 파일 선택</span><input type="file" id="csvFile" accept=".csv,text/csv"></label>' +
        '<label class="f"><span class="f-label">또는 붙여넣기</span><textarea id="csvPaste" rows="4" placeholder="헤더 포함 CSV 를 붙여넣으세요"></textarea></label>' +
      '</div>' +
      '<div id="csvPreview"></div>';
    openModal('CSV 일괄 업로드', body,
      '<button class="btn" type="button" data-act="csv-download">표준 양식 받기</button>' +
      '<button class="btn" type="button" data-act="csv-parse">미리보기</button>' +
      '<button class="btn btn--solid" type="button" data-act="csv-apply" disabled>등록</button>', { wide: true });
    S.csv = null;
  }

  function csvPreviewHTML(parsed) {
    if (!parsed.length) return '<p class="alert alert--warn">등록할 행을 찾지 못했습니다. 첫 줄이 헤더인지, 제목/캡션 열이 있는지 확인하세요.</p>';
    var existing = {};
    S.items.forEach(function (i) { existing[i.slug] = true; });
    var dupCount = parsed.filter(function (p) { return existing[p.slug]; }).length;
    return '<div class="divider"></div>' +
      '<div class="toolbar"><b style="font-size:12.5px">' + parsed.length + '개 행 인식</b>' +
      (dupCount ? '<span class="chip chip--off">이미 있는 슬러그 ' + dupCount + '개는 건너뜁니다</span>' : '') +
      '<span class="grow"></span>' +
      '<select id="csvCat"><option value="">업종 카테고리 (선택 안 함)</option>' +
        (S.draft.categories || []).map(function (c) { return '<option value="' + esc(c.label) + '">' + esc(c.label) + '</option>'; }).join('') +
      '</select></div>' +
      '<div class="table-wrap" style="max-height:320px;overflow:auto"><table class="table"><thead><tr>' +
      '<th>#</th><th>제목</th><th>슬러그</th><th>형식</th><th>발행일</th><th>조회</th><th>도달</th><th>좋아요</th><th>저장</th><th>공유</th></tr></thead><tbody>' +
      parsed.slice(0, 100).map(function (p, i) {
        return '<tr><td>' + (i + 1) + '</td><td>' + esc(p.title) + '</td><td><code>' + esc(p.slug) + '</code></td>' +
          '<td>' + esc(p.type || '-') + '</td><td>' + esc(p.published_at || '-') + '</td>' +
          '<td>' + fmt(p.views) + '</td><td>' + fmt(p.reach) + '</td><td>' + fmt(p.likes) + '</td>' +
          '<td>' + fmt(p.saves) + '</td><td>' + fmt(p.shares) + '</td></tr>';
      }).join('') +
      '</tbody></table></div>' +
      (parsed.length > 100 ? '<p class="hint">미리보기는 100행까지 표시합니다.</p>' : '');
  }

  async function csvParseFromModal() {
    var text = '';
    var file = $('#csvFile');
    if (file && file.files && file.files[0]) {
      text = await file.files[0].text();
    } else {
      text = $('#csvPaste').value;
    }
    if (!text.trim()) { toast('CSV 를 선택하거나 붙여넣으세요.', 'error'); return; }
    var rows = parseCSV(text);
    if (rows.length < 2) { toast('헤더와 데이터 행이 필요합니다.', 'error'); return; }
    var parsed = rowsToItems(rows.slice(1), rows[0]);
    S.csv = parsed;
    $('#csvPreview').innerHTML = csvPreviewHTML(parsed);
    var btn = $('[data-act="csv-apply"]');
    if (btn) btn.disabled = !parsed.length;
  }

  async function csvApply() {
    if (!S.csv || !S.csv.length) { toast('먼저 미리보기를 실행하세요.', 'error'); return; }
    var catSel = $('#csvCat');
    var addCat = catSel ? catSel.value : '';
    var existing = {};
    S.items.forEach(function (i) { existing[i.slug] = true; });
    var rows = S.csv.filter(function (p) { return !existing[p.slug]; }).map(function (p) {
      var r = clone(p);
      if (addCat && r.categories.indexOf(addCat) === -1) r.categories.push(addCat);
      r.channel_slug = CH;
      return r;
    });
    if (!rows.length) { toast('새로 추가할 행이 없습니다.', 'error'); return; }
    try {
      await B.api.insertRows('portfolio_items', rows);
      if (!(S.draft.admin_settings && S.draft.admin_settings.items_initialized)) {
        S.draft.admin_settings.items_initialized = true;
        await B.api.saveChannel({ admin_settings: S.draft.admin_settings });
      }
      closeModal();
      toast(rows.length + '개 콘텐츠를 등록했습니다.', 'ok');
      await loadData({ silent: true }); renderView();
    } catch (e) { toast(errText(e), 'error'); }
  }

  function downloadCsvTemplate() {
    var sample = [
      'spao-naruto', '스파오 × 나루토', '스파오', 'reels', '패션·라이프스타일;캐릭터·IP', 'paid', 'false', '10',
      'true', '', 'https://www.instagram.com/p/XXXXXXX/', '2026-11-07', '2026-12-07', '125000', '98000', '3100', '120', '540', '260', '62.5',
      '신제품 컬래버 팝업 사전 홍보', '현장 방문 촬영·편집'
    ];
    var csv = CSV_HEADERS.join(',') + '\n' + sample.map(function (v) {
      return /[",\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : v;
    }).join(',') + '\n';
    download('mediakit-content-template.csv', '\uFEFF' + csv, 'text/csv');
  }

  /* ============================================================
     브랜드 / 사례 / 카테고리
     ============================================================ */
  function openBrandModal(p) {
    var isNew = !p;
    p = p || { name: '', logo_url: '', collab: '', sort_order: (S.partners.length + 1) * 10, is_public: true };
    var body = '<form id="brandForm">' +
      f('브랜드명 *', '<input type="text" id="b_name" required value="' + esc(p.name) + '">') +
      '<div class="form-row">' +
        f('협업 구분', '<select id="b_collab"><option value="">구분 없음</option>' +
          '<option value="paid"' + (p.collab === 'paid' ? ' selected' : '') + '>유료 광고 협업</option>' +
          '<option value="editorial"' + (p.collab === 'editorial' ? ' selected' : '') + '>일반 취재</option></select>') +
        f('순서', '<input type="number" id="b_order" value="' + (p.sort_order || 0) + '">') +
      '</div>' +
      f('로고 이미지', '<div style="display:flex;gap:6px"><input type="text" id="b_logo" value="' + esc(p.logo_url || '') + '" placeholder="업로드 또는 URL">' +
        '<label class="btn btn--xs" style="cursor:pointer;flex:none">업로드<input type="file" accept="image/*" data-upload="brand-logo" hidden></label></div>') +
      '<div id="thumbPreview" style="margin:-4px 0 10px">' + (p.logo_url ? '<img src="' + esc(p.logo_url) + '" alt="" style="height:48px;object-fit:contain;border:1px solid var(--line);border-radius:6px;background:#fff;padding:4px">' : '') + '</div>' +
      '<div style="padding-top:4px"><label class="check"><input type="checkbox" id="bp"' + (p.is_public ? ' checked' : '') + '> 공개</label></div>' +
      '</form>';
    openModal(isNew ? '브랜드 추가' : '브랜드 수정', body,
      '<button class="btn" type="button" data-close>취소</button>' +
      '<button class="btn btn--solid" type="button" data-act="brand-submit" data-id="' + esc(p.id || '') + '">저장</button>');
  }
  async function submitBrand(id) {
    var row = {
      channel_slug: CH,
      name: $('#b_name').value.trim(),
      collab: $('#b_collab').value || null,
      sort_order: Number($('#b_order').value) || 0,
      logo_url: $('#b_logo').value.trim() || null,
      is_public: $('#bp').checked
    };
    if (!row.name) { toast('브랜드명을 입력하세요.', 'error'); return; }
    try {
      if (id) await B.api.updateRow('brand_partners', id, row);
      else await B.api.insertRows('brand_partners', [row]);
      closeModal(); toast('저장했습니다.', 'ok');
      await loadData({ silent: true }); renderView();
    } catch (e) { toast(errText(e), 'error'); }
  }

  function openCaseModal(c) {
    var isNew = !c;
    c = c || { brand: '', campaign_name: '', image_url: '', goal: '', approach: '', views: null, reach: null, saves: null, shares: null, saves_shares: '', highlights: '', metrics_updated_at: today(), post_url: '', sort_order: (S.cases.length + 1) * 10, is_public: true };
    var body = '<form id="caseForm">' +
      '<div class="form-row">' +
        f('브랜드', '<input type="text" id="c_brand" value="' + esc(c.brand || '') + '">') +
        f('캠페인명', '<input type="text" id="c_name" value="' + esc(c.campaign_name || '') + '">') +
      '</div>' +
      f('이미지', '<div style="display:flex;gap:6px"><input type="text" id="c_image" value="' + esc(c.image_url || '') + '" placeholder="업로드 또는 URL">' +
        '<label class="btn btn--xs" style="cursor:pointer;flex:none">업로드<input type="file" accept="image/*" data-upload="case-image" hidden></label></div>') +
      '<div id="thumbPreview" style="margin:-4px 0 10px">' + (c.image_url ? '<img src="' + esc(c.image_url) + '" alt="" style="width:120px;height:88px;object-fit:cover;border-radius:8px;border:1px solid var(--line)">' : '') + '</div>' +
      f('캠페인 목적', '<textarea id="c_goal" rows="2">' + esc(c.goal || '') + '</textarea>') +
      f('기획·진행', '<textarea id="c_approach" rows="2">' + esc(c.approach || '') + '</textarea>') +
      '<div class="form-row form-row--3">' +
        f('조회수', '<input type="number" id="c_views" value="' + (c.views == null ? '' : c.views) + '">') +
        f('도달 계정', '<input type="number" id="c_reach" value="' + (c.reach == null ? '' : c.reach) + '">') +
        f('성과 집계 기준일', '<input type="date" id="c_date" value="' + esc(c.metrics_updated_at || '') + '">') +
      '</div>' +
      '<div class="form-row form-row--3">' +
        f('저장', '<input type="number" id="c_saves" value="' + (c.saves == null ? '' : c.saves) + '">') +
        f('공유', '<input type="number" id="c_shares" value="' + (c.shares == null ? '' : c.shares) + '">') +
        f('순서', '<input type="number" id="c_order" value="' + (c.sort_order || 0) + '">') +
      '</div>' +
      f('저장·공유 요약 (숫자 대신 문구)', '<input type="text" id="c_saveshares" value="' + esc(c.saves_shares || '') + '" placeholder="저장 1,200 · 공유 380">') +
      f('기타 주요 성과', '<textarea id="c_high" rows="2">' + esc(c.highlights || '') + '</textarea>') +
      f('게시물 링크', '<input type="text" id="c_url" value="' + esc(c.post_url || '') + '" placeholder="https://www.instagram.com/p/...">') +
      '<div style="padding-top:4px"><label class="check"><input type="checkbox" id="cp"' + (c.is_public ? ' checked' : '') + '> 공개</label></div>' +
      '</form>';
    openModal(isNew ? '캠페인 사례 추가' : '캠페인 사례 수정', body,
      '<button class="btn" type="button" data-close>취소</button>' +
      '<button class="btn btn--solid" type="button" data-act="case-submit" data-id="' + esc(c.id || '') + '">저장</button>', { wide: true });
  }
  async function submitCase(id) {
    function num(v) { return v === '' ? null : Number(v); }
    var row = {
      channel_slug: CH,
      brand: $('#c_brand').value.trim() || null,
      campaign_name: $('#c_name').value.trim() || null,
      image_url: $('#c_image').value.trim() || null,
      goal: $('#c_goal').value.trim() || null,
      approach: $('#c_approach').value.trim() || null,
      views: num($('#c_views').value),
      reach: num($('#c_reach').value),
      saves: num($('#c_saves').value),
      shares: num($('#c_shares').value),
      saves_shares: $('#c_saveshares').value.trim() || null,
      highlights: $('#c_high').value.trim() || null,
      metrics_updated_at: $('#c_date').value || null,
      post_url: $('#c_url').value.trim() || null,
      sort_order: Number($('#c_order').value) || 0,
      is_public: $('#cp').checked
    };
    if (!row.brand && !row.campaign_name) { toast('브랜드 또는 캠페인명을 입력하세요.', 'error'); return; }
    try {
      if (id) await B.api.updateRow('case_studies', id, row);
      else await B.api.insertRows('case_studies', [row]);
      closeModal(); toast('저장했습니다.', 'ok');
      await loadData({ silent: true }); renderView();
    } catch (e) { toast(errText(e), 'error'); }
  }

  async function saveChannelPatch(patch, okMsg) {
    if (!S.channel) { toast('초기 데이터를 먼저 불러오세요.', 'error'); return false; }
    /* 이 DB 에 없는 컬럼은 빼고 보냅니다.
       Phase 1 마이그레이션 전 DB 에서도 단가표·섹션 공개 저장이 막히지 않게 합니다. */
    var safe = {};
    Object.keys(patch || {}).forEach(function (k) {
      if (Object.prototype.hasOwnProperty.call(S.channel, k)) safe[k] = patch[k];
    });
    try {
      var row = await B.api.saveChannel(safe);
      S.channel = row;
      S.draft = clone(row);
      ensureDraftShape();
      renderTopState();
      toast(okMsg || '저장했습니다.', 'ok');
      return true;
    } catch (e) { toast(errText(e), 'error'); return false; }
  }

  function prepareListsForSave(d) {
    /* textarea 로 받은 줄바꿈 목록을 배열로 되돌립니다 */
    (d.service.plans || []).forEach(function (p) {
      if (p.fitForText != null) { p.fitFor = splitLines(p.fitForText); delete p.fitForText; }
      if (p.bulletsText != null) { p.bullets = splitLines(p.bulletsText); delete p.bulletsText; }
      if (p.includesText != null) { p.includes = splitLines(p.includesText); delete p.includesText; }
      if (typeof p.price === 'string') p.price = p.price === '' ? null : Number(p.price);
      ['listPrice', 'saveAmount', 'discountRate'].forEach(function (k) {
        if (typeof p[k] === 'string') p[k] = p[k] === '' ? null : Number(p[k]);
      });
      if (p.premium && Array.isArray(p.premium.types)) {
        if (p.premium.commonOptionsText != null) {
          p.premium.commonOptions = splitCsv(p.premium.commonOptionsText);
          delete p.premium.commonOptionsText;
        }
        p.premium.types.forEach(function (t) {
          if (t.bulletsText != null) { t.bullets = splitLines(t.bulletsText); delete t.bulletsText; }
          if (t.excludesText != null) { t.excludes = splitLines(t.excludesText); delete t.excludesText; }
          if (t.platformsText != null) { t.platforms = splitCsv(t.platformsText); delete t.platformsText; }
          if (t.includesOptionsText != null) { t.includesOptions = splitCsv(t.includesOptionsText); delete t.includesOptionsText; }
          if (typeof t.listPrice === 'string') t.listPrice = t.listPrice === '' ? null : Number(t.listPrice);
          if (typeof t.pinDays === 'string') t.pinDays = t.pinDays === '' ? null : Number(t.pinDays);
        });
      }
    });
    if (d.service.options && d.service.options.length) {
      d.service.options.forEach(function (o) {
        if (typeof o.price === 'string') o.price = o.price === '' ? null : Number(o.price);
      });
    }
    if (Array.isArray(d.service.optionGroups)) {
      d.service.optionGroups.forEach(function (g) {
        if (typeof g.requiresReels === 'string') g.requiresReels = g.requiresReels === 'true';
      });
    }
    if (d.service.dm) {
      if (d.service.dm.flowText != null) { d.service.dm.flow = splitLines(d.service.dm.flowText); delete d.service.dm.flowText; }
      if (d.service.dm.casesText != null) { d.service.dm.cases = splitLines(d.service.dm.casesText); delete d.service.dm.casesText; }
    }
    if (d.hero.chipsText != null) { d.hero.chips = splitLines(d.hero.chipsText); delete d.hero.chipsText; }
  }
  function splitLines(s) {
    return String(s || '').split('\n').map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function splitCsv(s) {
    return String(s || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function channelPatch(d) {
    return {
      name: d.name, brand_en: d.brand_en, handle: d.handle, label: d.label,
      as_of: d.as_of, source: d.source,
      hero: d.hero, performance: d.performance, why: d.why, audience: d.audience,
      content_data: d.content_data, service: d.service, contact: d.contact,
      agency_partnership: d.agency_partnership, process_faqs: d.process_faqs,
      categories: d.categories, sections: d.sections, admin_settings: d.admin_settings
    };
  }

  /* ---------- 업로드 ---------- */
  async function handleUpload(kind, input) {
    var file = input.files && input.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast('이미지는 10MB 이하만 올릴 수 있습니다.', 'error'); return; }
    var folder = kind === 'brand-logo' ? 'brands' : kind === 'case-image' ? 'cases' : 'portfolio';
    try {
      toast('업로드 중…');
      var url = await B.api.uploadImage(file, folder);
      var target = kind === 'brand-logo' ? '#b_logo' : kind === 'case-image' ? '#c_image' : '#i_thumb';
      var el = $(target);
      if (el) el.value = url;
      var prev = $('#thumbPreview');
      if (prev) prev.innerHTML = kind === 'brand-logo'
        ? '<img src="' + esc(url) + '" alt="" style="height:48px;object-fit:contain;border:1px solid var(--line);border-radius:6px;background:#fff;padding:4px">'
        : '<img src="' + esc(url) + '" alt="" style="width:120px;height:88px;object-fit:cover;border-radius:8px;border:1px solid var(--line)">';
      toast('이미지를 올렸습니다. 저장을 눌러 반영하세요.', 'ok');
    } catch (e) {
      toast('업로드 실패: ' + errText(e), 'error');
    } finally {
      input.value = '';
    }
  }

  /* ---------- 시드 ---------- */
  async function seedData() {
    if (!DEFAULTS) { toast('data.js 를 불러오지 못했습니다.', 'error'); return; }
    var msg = S.channel
      ? '이미 채널 데이터가 있습니다. 현재 DB의 채널 설정을 data.js 초기값으로 <b>덮어쓰고</b>, 없는 콘텐츠 11건을 추가합니다.'
      : '현재 미디어킷(data.js)의 수치·타깃·콘텐츠 11건·광고 상품을 DB에 넣습니다.';
    var ok = await confirmBox(msg, '불러오기');
    if (!ok) return;

    var D = DEFAULTS;
    var sections = {};
    SECTION_KEYS.forEach(function (s) { sections[s.key] = true; });
    var row = {
      channel_slug: CH,
      name: D.meta.brandKo, brand_en: D.meta.brandEn, handle: D.meta.handle,
      label: D.meta.label, as_of: D.meta.asOf, source: D.meta.source,
      hero: D.hero, performance: D.performance, why: D.why, audience: D.audience,
      content_data: D.content, service: D.service, contact: D.contact,
      agency_partnership: D.agencyPartnership || {}, process_faqs: D.processFaqs || {},
      categories: D.portfolio.categories, sections: sections,
      admin_settings: { items_initialized: true, seeded_at: new Date().toISOString() },
      is_published: true, published_at: new Date().toISOString()
    };
    try {
      var ch;
      if (S.channel) {
        ch = await B.api.saveChannel(row);
      } else {
        ch = await B.api.insertChannel(row);
      }
      var existing = {};
      S.items.forEach(function (i) { existing[i.slug] = true; });
      var maxP = D.portfolio.items.reduce(function (m, i) { return Math.max(m, i.priority || 0); }, 0);
      var rows = D.portfolio.items.filter(function (i) { return !existing[i.id]; }).map(function (i) {
        return {
          channel_slug: CH,
          slug: i.id,
          title: i.title,
          brand: null,
          type: i.type || null,
          categories: i.categories || [],
          collab: i.collab === 'paid' ? 'paid' : i.collab === 'press' ? 'editorial' : null,
          pinned: false,
          sort_order: (maxP - (i.priority || 0)) * 10,
          is_public: true,
          thumb_url: i.thumb || null,
          post_url: i.link || null,
          published_at: i.publishedAt || null,
          metrics_updated_at: i.collectedAt ? i.collectedAt.replace(/\./g, '-') : null,
          views: i.metrics ? i.metrics.views : null,
          reach: i.metrics ? i.metrics.reach : null,
          likes: i.metrics ? i.metrics.likes : null,
          comments: i.metrics ? i.metrics.comments : null,
          saves: i.metrics ? i.metrics.saves : null,
          shares: i.metrics ? i.metrics.shares : null,
          non_follower_ratio: i.metrics && i.metrics.nonFollowerPct != null ? i.metrics.nonFollowerPct : null,
          campaign_goal: i.objective || null,
          production_note: i.work || null,
          visible_metrics: {}
        };
      });
      if (rows.length) await B.api.insertRows('portfolio_items', rows);
      toast('초기 데이터를 DB에 넣었습니다. (' + (rows.length ? rows.length + '개 콘텐츠' : '채널 설정') + ')', 'ok');
      await loadData();
    } catch (e) {
      toast(errText(e), 'error');
    }
  }

  /* ---------- 미리보기 / 공개 ---------- */
  function previewPayload() {
    var ch = clone(S.draft);
    return {
      channel: ch,
      items: S.items,
      partners: S.partners,
      cases: S.cases,
      savedAt: new Date().toISOString()
    };
  }
  function openPreview() {
    if (!S.channel) { toast('초기 데이터를 먼저 불러오세요.', 'error'); return; }
    try {
      localStorage.setItem('mediakit:preview:v1', JSON.stringify(previewPayload()));
    } catch (e) { toast('미리보기 저장 실패: ' + e.message, 'error'); return; }
    window.open('../?preview=1', '_blank', 'noopener');
    toast('미리보기를 새 탭에서 열었습니다.');
  }
  async function publish() {
    if (!S.channel) { toast('초기 데이터를 먼저 불러오세요.', 'error'); return; }
    var d = clone(S.draft);
    prepareListsForSave(d);
    var patch = channelPatch(d);
    patch.is_published = true;
    patch.published_at = new Date().toISOString();
    var ok = await saveChannelPatch(patch, '공개 반영을 저장했습니다.');
    if (!ok) return;
    try { localStorage.removeItem('mediakit:preview:v1'); } catch (e) {}
    window.open('../?v=' + Date.now(), '_blank', 'noopener');
    toast('최종 공개 반영 완료 — 공개 페이지를 새로 열었습니다.', 'ok');
  }

  /* ---------- 내보내기/가져오기 ---------- */
  function download(name, text, type) {
    var blob = new Blob([text], { type: type || 'application/json;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function exportJson() {
    var data = {
      exported_at: new Date().toISOString(),
      version: 2,
      channel_slug: CH,
      channel: S.channel,
      items: S.items,
      partners: S.partners,
      cases: S.cases,
      instagram: (S.integration && S.integration.instagram) || null
    };
    download('mediakit-backup-' + today() + '.json', JSON.stringify(data, null, 2));
    toast('JSON 백업을 내려받았습니다.', 'ok');
  }
  function exportCsv() {
    var headers = CSV_HEADERS;
    var lines = [headers.join(',')];
    sortedItems().forEach(function (it) {
      var row = [
        it.slug, it.title, it.brand || '', it.type || '', (it.categories || []).join(';'),
        it.collab || '', it.pinned ? 'true' : 'false', it.sort_order || 0, it.is_public ? 'true' : 'false',
        it.thumb_url || '', it.post_url || '', it.published_at || '', it.metrics_updated_at || '',
        it.views == null ? '' : it.views, it.reach == null ? '' : it.reach,
        it.likes == null ? '' : it.likes, it.comments == null ? '' : it.comments,
        it.saves == null ? '' : it.saves, it.shares == null ? '' : it.shares,
        it.non_follower_ratio == null ? '' : it.non_follower_ratio,
        it.campaign_goal || '', it.production_note || ''
      ];
      lines.push(row.map(function (v) {
        var s = String(v == null ? '' : v);
        return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
      }).join(','));
    });
    download('mediakit-contents-' + today() + '.csv', '\uFEFF' + lines.join('\n'), 'text/csv');
    toast('CSV 를 내려받았습니다.', 'ok');
  }
  async function importJson(file) {
    if (!file) return;
    var text = await file.text();
    var data;
    try { data = JSON.parse(text); } catch (e) { toast('JSON 형식이 아닙니다.', 'error'); return; }
    var ok = await confirmBox('JSON 의 채널 설정·콘텐츠·브랜드·사례를 현재 DB에 반영합니다. 같은 슬러그/이름은 갱신됩니다.', '가져오기');
    if (!ok) return;
    try {
      if (data.channel) {
        var chRow = Object.assign({}, data.channel);
        ['id', 'created_at', 'updated_at'].forEach(function (k) { delete chRow[k]; });
        chRow.channel_slug = CH;
        if (S.channel) await B.api.saveChannel(chRow);
        else await B.api.insertChannel(chRow);
      }
      if (Array.isArray(data.items)) {
        for (var i = 0; i < data.items.length; i++) {
          var row = Object.assign({}, data.items[i]);
          delete row.id; delete row.created_at; delete row.updated_at;
          row.channel_slug = CH;
          var hit = S.items.find(function (x) { return x.slug === row.slug; });
          if (hit) await B.api.updateRow('portfolio_items', hit.id, row);
          else await B.api.insertRows('portfolio_items', [row]);
        }
      }
      if (Array.isArray(data.partners)) {
        for (var p = 0; p < data.partners.length; p++) {
          var br = Object.assign({}, data.partners[p]);
          delete br.id; delete br.created_at; delete br.updated_at;
          br.channel_slug = CH;
          var hitB = S.partners.find(function (x) { return x.name === br.name; });
          if (hitB) await B.api.updateRow('brand_partners', hitB.id, br);
          else await B.api.insertRows('brand_partners', [br]);
        }
      }
      if (Array.isArray(data.cases)) {
        for (var c = 0; c < data.cases.length; c++) {
          var cr = Object.assign({}, data.cases[c]);
          delete cr.id; delete cr.created_at; delete cr.updated_at;
          cr.channel_slug = CH;
          var hitC = S.cases.find(function (x) { return x.brand === cr.brand && x.campaign_name === cr.campaign_name; });
          if (hitC) await B.api.updateRow('case_studies', hitC.id, cr);
          else await B.api.insertRows('case_studies', [cr]);
        }
      }
      toast('가져오기를 완료했습니다.', 'ok');
      await loadData();
    } catch (e) { toast(errText(e), 'error'); }
  }

  /* ============================================================
     이벤트
     ============================================================ */
  document.addEventListener('click', async function (e) {
    var close = e.target.closest('[data-close]');
    if (close) { closeModal(); return; }

    var tg = e.target.closest('[data-toggle]');
    if (tg) {
      var on = tg.getAttribute('aria-checked') !== 'true';
      tg.setAttribute('aria-checked', on ? 'true' : 'false');
      if (S.draft) setPath(S.draft, tg.getAttribute('data-toggle'), on);
      if (tg.hasAttribute('data-save') && S.draft) {
        await saveChannelPatch({ sections: S.draft.sections }, on ? '섹션을 공개했습니다.' : '섹션을 비공개로 바꿨습니다.');
      }
      return;
    }

    var t = e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    var id = t.getAttribute('data-id') || '';
    var v = t.getAttribute('data-val') || '';

    switch (act) {
      case 'pw-toggle': {
        var pw = $('#password');
        pw.type = pw.type === 'password' ? 'text' : 'password';
        t.textContent = pw.type === 'password' ? '보기' : '숨기기';
        break;
      }
      case 'logout':
        await B.auth.signOut();
        S.channel = null; S.items = []; S.partners = []; S.cases = [];
        showLogin();
        break;
      case 'drawer':
        $('#app').classList.add('drawer-open');
        $('#drawerBack').hidden = false;
        break;
      case 'drawer-close':
        $('#app').classList.remove('drawer-open');
        $('#drawerBack').hidden = true;
        break;
      case 'nav':
        S.view = v;
        renderView();
        window.scrollTo({ top: 0 });
        break;
      case 'reload':
        location.reload();
        break;
      case 'seed':
        seedData();
        break;
      case 'copy-link': {
        var url = location.origin + location.pathname.replace(/\/admin\/?$/, '/');
        try { await navigator.clipboard.writeText(url); toast('공개 주소를 복사했습니다.', 'ok'); }
        catch (err) { toast(url, 'ok'); }
        break;
      }
      case 'preview': openPreview(); break;
      case 'publish': publish(); break;

      /* 콘텐츠 */
      case 'item-new': openItemModal(null, true); break;
      case 'item-edit': {
        var it = S.items.find(function (x) { return x.id === id; });
        if (it) openItemModal(it, false);
        break;
      }
      case 'item-submit': submitItem(id || null); break;
      case 'item-pin': togglePinned(id); break;
      case 'item-vis': toggleVisible(id); break;
      case 'item-up': moveItem(id, -1); break;
      case 'item-down': moveItem(id, 1); break;
      case 'item-del': deleteItems([id]); break;
      case 'select': {
        if (t.checked) S.selected[id] = true; else delete S.selected[id];
        t.closest('.row-item').classList.toggle('is-selected', t.checked);
        /* 카운터 갱신을 위해 목록만 다시 그립니다 */
        renderView();
        break;
      }
      case 'select-all': {
        var list = filteredItems();
        if (t.checked) list.forEach(function (x) { S.selected[x.id] = true; });
        else S.selected = {};
        renderView();
        break;
      }
      case 'bulk-clear': S.selected = {}; renderView(); break;
      case 'bulk-del': deleteItems(Object.keys(S.selected)); break;
      case 'bulk-cat-add':
      case 'bulk-cat-remove': {
        var cat = ($('#bulkCat') || {}).value;
        if (!cat) { toast('카테고리를 선택하세요.', 'error'); return; }
        bulkPatch(function (it) {
          var cats = (it.categories || []).slice();
          if (act === 'bulk-cat-add') {
            if (cats.indexOf(cat) === -1) cats.push(cat);
          } else {
            cats = cats.filter(function (c) { return c !== cat; });
          }
          return { categories: cats };
        });
        break;
      }
      case 'bulk-basic': {
        var tp = ($('#bulkType') || {}).value;
        var co = ($('#bulkCollab') || {}).value;
        if (!tp && !co) { toast('변경할 형식이나 협업을 선택하세요.', 'error'); return; }
        bulkPatch(function () {
          var patch = {};
          if (tp) patch.type = tp === 'none' ? null : tp;
          if (co) patch.collab = co === 'none' ? null : co;
          return patch;
        });
        break;
      }
      case 'bulk-pub': {
        bulkPatch(function () { return { is_public: v === '1' }; });
        break;
      }

      /* CSV */
      case 'csv-open': openCsvModal(); break;
      case 'csv-download': downloadCsvTemplate(); break;
      case 'csv-parse': csvParseFromModal(); break;
      case 'csv-apply': csvApply(); break;

      /* 카테고리 */
      case 'cat-add': addCategory(); break;
      case 'cat-del': removeCategory(Number(v)); break;
      case 'cat-save': {
        var prevCats = (S.channel && S.channel.categories) || [];
        var nextCats = clone(S.draft.categories || []);
        var renames = [];
        prevCats.forEach(function (old) {
          var hit = nextCats.filter(function (x) { return x.key === old.key; })[0];
          if (hit && hit.label !== old.label) renames.push([old.label, hit.label]);
        });
        var okc = await saveChannelPatch({ categories: nextCats }, '카테고리를 저장했습니다.');
        if (okc && renames.length) await renameItemCategories(renames);
        if (okc) renderView();
        break;
      }

      /* 브랜드 */
      case 'brand-new': openBrandModal(null); break;
      case 'brand-edit': {
        var b = S.partners.find(function (x) { return x.id === id; });
        if (b) openBrandModal(b);
        break;
      }
      case 'brand-submit': submitBrand(id || null); break;
      case 'brand-del': {
        var okb = await confirmBox('이 브랜드를 삭제할까요?', '삭제');
        if (!okb) break;
        try { await B.api.deleteRows('brand_partners', [id]); toast('삭제했습니다.', 'ok'); await loadData({ silent: true }); renderView(); }
        catch (err) { toast(errText(err), 'error'); }
        break;
      }

      /* 사례 */
      case 'case-new': openCaseModal(null); break;
      case 'case-edit': {
        var c = S.cases.find(function (x) { return x.id === id; });
        if (c) openCaseModal(c);
        break;
      }
      case 'case-submit': submitCase(id || null); break;
      case 'case-del': {
        var okc2 = await confirmBox('이 사례를 삭제할까요?', '삭제');
        if (!okc2) break;
        try { await B.api.deleteRows('case_studies', [id]); toast('삭제했습니다.', 'ok'); await loadData({ silent: true }); renderView(); }
        catch (err) { toast(errText(err), 'error'); }
        break;
      }

      /* 광고 상품 */
      /* 광고 상품 */
      case 'plan-add': {
        if (!S.draft.service) S.draft.service = {};
        var sv = S.draft.service;
        sv.plans = Array.isArray(sv.plans) ? sv.plans : [];
        sv.plans.push({
          id: 'plan-' + Date.now().toString(36),
          no: String(sv.plans.length + 1).padStart(2, '0'),
          en: '', ko: '새 상품', price: null, priceNote: '', desc: '', fit: '',
          includes: [], highlight: '', recommended: false, is_public: true
        });
        renderView();
        break;
      }
      case 'plan-del': {
        var pi = Number(v);
        var pp = S.draft.service.plans[pi];
        var okp = await confirmBox('“' + esc(pp && pp.ko ? pp.ko : '상품') + '”을(를) 목록에서 뺍니다. 저장 전까지는 DB에 반영되지 않습니다.', '빼기');
        if (!okp) break;
        S.draft.service.plans.splice(pi, 1);
        renderView();
        break;
      }
      case 'plan-move': {
        var pair = v.split(':');
        var from = Number(pair[0]), dir = Number(pair[1]);
        var arr = S.draft.service.plans || [];
        var to = from + dir;
        if (to < 0 || to >= arr.length) break;
        var tmp = arr[from]; arr[from] = arr[to]; arr[to] = tmp;
        renderView();
        break;
      }
      case 'option-add': {
        if (!S.draft.service) S.draft.service = {};
        var so = S.draft.service;
        if (!Array.isArray(so.options)) so.options = (so.extras && so.extras.items) || [];
        so.options.push({ id: 'opt-' + Date.now().toString(36), title: '', price: null, priceNote: '별도 협의', desc: '', group: '', platform: '', is_public: true });
        renderView();
        break;
      }
      case 'option-group-add': {
        if (!S.draft.service) S.draft.service = {};
        var sog = S.draft.service;
        if (!Array.isArray(sog.optionGroups)) sog.optionGroups = [];
        sog.optionGroups.push({ id: 'group-' + Date.now().toString(36), title: '', note: '', requiresReels: true, is_public: true });
        renderView();
        break;
      }
      case 'option-del': {
        var oi = Number(v);
        var opt = S.draft.service.options[oi];
        var oko = await confirmBox('“' + esc(opt && opt.title ? opt.title : '옵션') + '”을(를) 목록에서 뺍니다.', '빼기');
        if (!oko) break;
        S.draft.service.options.splice(oi, 1);
        renderView();
        break;
      }
      case 'extra-add': {
        S.draft.service.extras = S.draft.service.extras || { title: '추가 협업 옵션', items: [] };
        S.draft.service.extras.items = S.draft.service.extras.items || [];
        S.draft.service.extras.items.push({ title: '', desc: '' });
        renderView();
        break;
      }
      case 'extra-del': {
        S.draft.service.extras.items.splice(Number(v), 1);
        renderView();
        break;
      }
      case 'info-add': {
        S.draft.contact.info = S.draft.contact.info || [];
        S.draft.contact.info.push({ label: '', value: '', href: '' });
        renderView();
        break;
      }
      case 'info-del': {
        S.draft.contact.info.splice(Number(v), 1);
        renderView();
        break;
      }
      case 'region-add': {
        var gi = Number(v);
        var g = S.draft.audience.region.groups[gi];
        g.rows = g.rows || [];
        g.rows.splice(Math.max(0, g.rows.length - 1), 0, { name: '', value: 0 });
        renderView();
        break;
      }
      case 'region-del': {
        var parts = v.split(':');
        var gg = S.draft.audience.region.groups[Number(parts[0])];
        gg.rows.splice(Number(parts[1]), 1);
        renderView();
        break;
      }

      /* 저장 */
      case 'save-insights': {
        var d2 = clone(S.draft);
        var ok2 = await saveChannelPatch({
          as_of: d2.as_of, source: d2.source, label: d2.label,
          performance: d2.performance, audience: d2.audience
        }, '인사이트를 저장했습니다.');
        if (ok2) renderView();
        break;
      }
      case 'save-plans': {
        var d3 = clone(S.draft);
        prepareListsForSave(d3);
        var ok3 = await saveChannelPatch({ service: d3.service }, '광고 상품을 저장했습니다.');
        if (ok3) renderView();
        break;
      }
      case 'service-reset': {
        var baseSvc = clone((DEFAULTS && DEFAULTS.service) || null);
        if (!baseSvc || !baseSvc.plans) { toast('data.js 기본 단가표를 찾지 못했습니다.', 'error'); break; }
        var okr = await confirmBox('기본 상품 4종(10만·20만·25만·48만)과 추가 옵션 11종(다채널 3종 포함)·프리미엄 TYPE A/B/C의 <b>최신 단가표</b>로 바꿉니다.<br>지금 화면의 상품·옵션 내용은 이 기본값으로 대체됩니다.', '최신화');
        if (!okr) break;
        var okr2 = await saveChannelPatch({ service: baseSvc }, '단가표를 최신화했습니다. 공개 페이지에 바로 반영됩니다.');
        if (okr2) renderView();
        break;
      }
      case 'settings-save': {
        var d4 = clone(S.draft);
        prepareListsForSave(d4);
        var ok4 = await saveChannelPatch(channelPatch(d4), '설정을 저장했습니다.');
        if (ok4) renderView();
        break;
      }

      /* 인스타그램 */
      case 'ig-save': {
        var prevIg = (S.integration && S.integration.instagram) || {};
        var nextIg = Object.assign({}, prevIg);
        var hEl = $('#igHandle'); if (hEl) nextIg.handle = hEl.value || '';
        var uEl = $('#igUserId'); if (uEl) nextIg.user_id = uEl.value || '';
        var nEl = $('#igNote'); if (nEl) nextIg.note = nEl.value || '';
        try {
          await B.api.saveIntegration(nextIg);
          S.integration = { instagram: nextIg };
          toast('계정 정보·메모를 저장했습니다.', 'ok');
          renderView();
        } catch (e) { toast(errText(e), 'error'); }
        break;
      }
      case 'go-pending':
        S.view = 'contents';
        S.filter.pub = 'pending';
        S.selected = {};
        renderView();
        window.scrollTo({ top: 0 });
        break;
      case 'select-pending': {
        var pend = S.items.filter(function (x) { return x.sync_source === 'instagram' && !x.is_public; });
        pend.forEach(function (x) { S.selected[x.id] = true; });
        renderView();
        if (pend.length) toast(pend.length + '건을 선택했습니다. 위의 [선택 공개]를 누르면 한 번에 공개됩니다.', 'ok');
        break;
      }
      case 'select-synced': {
        var syn = S.items.filter(function (x) { return syncedDiff(x).length; });
        S.selected = {};
        syn.forEach(function (x) { S.selected[x.id] = true; });
        renderView();
        if (syn.length) toast(syn.length + '건을 선택했습니다. [선택 수치 반영]으로 한 번에 반영할 수 있습니다.', 'ok');
        break;
      }
      case 'item-synced': {
        var itsy = S.items.find(function (x) { return x.id === id; });
        if (!itsy) break;
        try {
          await B.api.updateRow('portfolio_items', id, syncedPatch(itsy));
          closeModal();
          toast('최신 수집 수치를 반영했습니다.', 'ok');
          await loadData({ silent: true });
          renderView();
        } catch (err) { toast(errText(err), 'error'); }
        break;
      }
      case 'bulk-synced':
        await applySyncedItems(Object.keys(S.selected));
        break;
      case 'apply-all-synced': {
        var allSynced = S.items.filter(function (x) { return syncedDiff(x).length; });
        await applySyncedItems(allSynced.map(function (x) { return x.id; }));
        break;
      }

      /* 인사이트 승인 반영 */
      case 'apply-insight':
        await applyInsights([v]);
        break;
      case 'apply-insight-all': {
        var keys = insRows().filter(function (r) { return r.can; }).map(function (r) { return r.key; });
        await applyInsights(keys, '전체 지표 ' + keys.length + '개를 공개 데이터에 반영했습니다.');
        break;
      }
      case 'go-synced':
        S.view = 'contents';
        S.filter.pub = 'synced';
        S.selected = {};
        renderView();
        window.scrollTo({ top: 0 });
        break;

      /* Phase 1: 문의 관리 */
      case 'inq-reload': {
        await loadInquiries();
        renderView();
        toast('문의 목록을 새로 불러왔습니다.');
        break;
      }
      case 'inq-open': {
        var irow = S.inquiries.filter(function (x) { return String(x.id) === String(id); })[0];
        openInquiryModal(irow);
        break;
      }
      case 'inq-save': {
        var irow2 = S.inquiries.filter(function (x) { return String(x.id) === String(id); })[0];
        if (!irow2) break;
        var stEl = $('#inqModalStatus');
        var memoEl = $('#inqMemo');
        var inqPatch = { status: stEl ? stEl.value : (irow2.status || 'new') };
        if (memoEl) inqPatch.admin_memo = memoEl.value ? memoEl.value : null;
        try {
          var upd = await B.api.updateInquiry(id, inqPatch);
          irow2.status = (upd && upd.status) || inqPatch.status;
          irow2.admin_memo = upd && 'admin_memo' in upd ? upd.admin_memo : inqPatch.admin_memo;
          closeModal();
          toast('문의를 저장했습니다.', 'ok');
          renderView();
        } catch (err) { toast(errText(err), 'error'); }
        break;
      }

      /* Phase 1: 대행사·FAQ 설정 */
      case 'agency-save': {
        var dA = clone(S.draft);
        var okA = await saveChannelPatch({
          agency_partnership: dA.agency_partnership,
          process_faqs: dA.process_faqs
        }, '대행사·FAQ 설정을 저장했습니다.');
        if (okA) renderView();
        break;
      }
      case 'agency-add': {
        if (!S.draft.agency_partnership) S.draft.agency_partnership = { items: [] };
        if (!Array.isArray(S.draft.agency_partnership.items)) S.draft.agency_partnership.items = [];
        S.draft.agency_partnership.items.push({ title: '', desc: '' });
        renderView();
        break;
      }
      case 'agency-del': {
        var ai = Number(v);
        var aItem = S.draft.agency_partnership.items[ai];
        var okAd = await confirmBox('“' + esc(aItem && aItem.title ? aItem.title : '항목') + '”을(를) 목록에서 뺴니다.', '뺴기');
        if (!okAd) break;
        S.draft.agency_partnership.items.splice(ai, 1);
        renderView();
        break;
      }
      case 'agency-move': {
        var ap = v.split(':');
        var af_ = Number(ap[0]), ad = Number(ap[1]);
        var aa = S.draft.agency_partnership.items || [];
        var at = af_ + ad;
        if (at < 0 || at >= aa.length) break;
        var atmp = aa[af_]; aa[af_] = aa[at]; aa[at] = atmp;
        renderView();
        break;
      }
      case 'faq-add': {
        if (!S.draft.process_faqs) S.draft.process_faqs = { items: [] };
        if (!Array.isArray(S.draft.process_faqs.items)) S.draft.process_faqs.items = [];
        S.draft.process_faqs.items.push({ id: 'faq-' + Date.now().toString(36), q: '', a: '' });
        renderView();
        break;
      }
      case 'faq-del': {
        var fi = Number(v);
        var fItem = S.draft.process_faqs.items[fi];
        var okFd = await confirmBox('“' + esc(fItem && fItem.q ? fItem.q : '질문') + '”을(를) 목록에서 뺴니다.', '뺴기');
        if (!okFd) break;
        S.draft.process_faqs.items.splice(fi, 1);
        renderView();
        break;
      }
      case 'faq-move': {
        var fp = v.split(':');
        var ff = Number(fp[0]), fd = Number(fp[1]);
        var fa = S.draft.process_faqs.items || [];
        var ft = ff + fd;
        if (ft < 0 || ft >= fa.length) break;
        var ftmp = fa[ff]; fa[ff] = fa[ft]; fa[ft] = ftmp;
        renderView();
        break;
      }

      /* 백업 */
      case 'export-json': exportJson(); break;
      case 'export-csv': exportCsv(); break;
      case 'forgot-open': {
        var emailNow = S.session && S.session.user ? S.session.user.email : '';
        try {
          await B.auth.resetPassword(emailNow);
          toast('재설정 메일을 보냈습니다. 받은편지함을 확인하세요.', 'ok');
        } catch (e) { toast(errText(e), 'error'); }
        break;
      }
    }
  });

  /* 입력 → 초안 반영 */
  var syncDraft = function (e) {
    var el = e.target.closest('[data-path]');
    if (!el || !S.draft) return;
    setPath(S.draft, el.getAttribute('data-path'), val(el));
  };
  document.addEventListener('input', syncDraft);
  document.addEventListener('change', function (e) {
    syncDraft(e);
    var inqSel = e.target.closest('[data-inq-status]');
    if (inqSel) {
      var iid = inqSel.getAttribute('data-id');
      var nst = inqSel.value;
      B.api.updateInquiry(iid, { status: nst }).then(function (r) {
        var row = S.inquiries.filter(function (x) { return String(x.id) === String(iid); })[0];
        if (row) row.status = (r && r.status) || nst;
        renderNav();
        toast('상태를 “' + inqStatusLabel(nst) + '”(으)로 바꿨습니다.', 'ok');
      }).catch(function (err) { toast(errText(err), 'error'); renderView(); });
      return;
    }
    var el = e.target.closest('[data-path]');
    /* 대표 추천은 하나만 */
    if (el && /\.recommended$/.test(el.getAttribute('data-path')) && el.checked && S.draft && S.draft.service) {
      var rpath = el.getAttribute('data-path');
      (S.draft.service.plans || []).forEach(function (p, i) {
        if ('service.plans.' + i + '.recommended' !== rpath) p.recommended = false;
      });
      renderView();
    }
    var f = e.target.closest('[data-upload]');
    if (f) handleUpload(f.getAttribute('data-upload'), f);
    if (e.target.id === 'importFile' && e.target.files && e.target.files[0]) {
      importJson(e.target.files[0]);
      e.target.value = '';
    }
    if (e.target.id === 'fq') {
      S.filter.q = e.target.value;
      var pos = e.target.selectionStart;
      renderView();
      var q = $('#fq');
      if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (err) {} }
    }
    if (e.target.id === 'fcat') { S.filter.cat = e.target.value; renderView(); }
    if (e.target.id === 'ftype') { S.filter.type = e.target.value; renderView(); }
    if (e.target.id === 'fcollab') { S.filter.collab = e.target.value; renderView(); }
    if (e.target.id === 'fpub') { S.filter.pub = e.target.value; renderView(); }
  });

  /* 로그인 폼 */
  function bindLoginForms() {
    $('#signinForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var err = $('#loginError');
      var btn = $('#signinBtn');
      err.hidden = true; btn.disabled = true; btn.textContent = '로그인 중…';
      try {
        await B.auth.signIn($('#email').value.trim(), $('#password').value);
        btn.textContent = '로그인';
      } catch (e2) {
        err.textContent = errText(e2);
        err.hidden = false;
        btn.disabled = false; btn.textContent = '로그인';
      }
    });
    $('#resetForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var msg = $('#resetMsg');
      msg.hidden = false; msg.className = 'alert alert--info'; msg.textContent = '보내는 중…';
      try {
        await B.auth.resetPassword($('#resetEmail').value.trim());
        msg.className = 'alert alert--ok';
        msg.textContent = '재설정 메일을 보냈습니다. 메일의 링크를 열면 새 비밀번호를 정할 수 있습니다.';
      } catch (e2) {
        msg.className = 'alert alert--error';
        msg.textContent = errText(e2);
      }
    });
    $('#signupFormEl').addEventListener('submit', async function (e) {
      e.preventDefault();
      var msg = $('#signupMsg');
      msg.hidden = false; msg.className = 'alert alert--info'; msg.textContent = '가입 요청 중…';
      try {
        var r = await B.auth.signUp($('#signupEmail').value.trim(), $('#signupPassword').value);
        if (r && r.user && !r.session) {
          msg.className = 'alert alert--ok';
          msg.textContent = '가입 신청이 접수되었습니다. 받은 메일의 인증 링크를 연 뒤 로그인하세요.';
        } else {
          msg.className = 'alert alert--ok';
          msg.textContent = '가입되었습니다. 이제 로그인할 수 있습니다.';
        }
      } catch (e2) {
        msg.className = 'alert alert--error';
        msg.textContent = errText(e2);
      }
    });
    $('#newPasswordForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var msg = $('#recoveryMsg');
      msg.hidden = false; msg.className = 'alert alert--info'; msg.textContent = '변경 중…';
      try {
        await B.auth.updatePassword($('#newPassword').value);
        msg.className = 'alert alert--ok';
        msg.textContent = '비밀번호를 바꿨습니다. 잠시 후 관리자 화면으로 이동합니다.';
        setTimeout(function () { showLoginPanel('login'); window.history.replaceState(null, '', location.pathname); }, 1400);
      } catch (e2) {
        msg.className = 'alert alert--error';
        msg.textContent = errText(e2);
      }
    });
  }

  /* 로그인 화면 링크 */
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-act]');
    if (!t) return;
    var act = t.getAttribute('data-act');
    if (act === 'forgot') showLoginPanel('forgot');
    if (act === 'forgot-back') showLoginPanel('login');
    if (act === 'signup-open') showLoginPanel('signup');
    if (act === 'signup-back') showLoginPanel('login');
  });

  /* ESC 로 모달 닫기 */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  /* ============================================================
     시작
     ============================================================ */
  function boot() {
    bindLoginForms();
    if (!B.auth.configured()) {
      showLogin();
      var err = $('#loginError');
      err.textContent = B.auth.initError() || '연결을 준비하지 못했습니다.';
      err.hidden = false;
      $('#signinBtn').disabled = true;
      return;
    }

    B.auth.onChange(function (event, session) {
      if (event === 'PASSWORD_RECOVERY') {
        $('#boot').hidden = true;
        $('#login').hidden = false;
        $('#app').hidden = true;
        showLoginPanel('recovery');
        return;
      }
      if (session) {
        if (!S.session || S.session.user.id !== session.user.id) enterApp(session);
        else { S.session = session; }
      } else {
        S.session = null;
        showLogin();
      }
    });

    B.auth.getSession().then(function (session) {
      if (session) enterApp(session);
      else showLogin();
    }).catch(function () {
      showLogin();
    });
  }

  /* 카테고리 라벨 변경 시 콘텐츠 태그 동기화 */
  async function renameItemCategories(renames) {
    try {
      for (var i = 0; i < S.items.length; i++) {
        var it = S.items[i];
        var cats = (it.categories || []).slice();
        var touched = false;
        renames.forEach(function (pair) {
          var idx = cats.indexOf(pair[0]);
          if (idx !== -1) { cats[idx] = pair[1]; touched = true; }
        });
        if (touched) await B.api.updateRow('portfolio_items', it.id, { categories: cats });
      }
      if (renames.length) {
        toast('카테고리 이름을 콘텐츠 ' + S.items.length + '건에 함께 반영했습니다.', 'ok');
        await loadData({ silent: true });
        renderView();
      }
    } catch (e) { toast(errText(e), 'error'); }
  }
  function addCategory() {
    var key = ($('#newCatKey') || {}).value || '';
    var label = ($('#newCatLabel') || {}).value || '';
    if (!label.trim()) { toast('카테고리 이름을 입력하세요.', 'error'); return; }
    S.draft.categories = S.draft.categories || [];
    key = key.trim() || ('cat-' + (S.draft.categories.length + 1));
    if (S.draft.categories.some(function (c) { return c.key === key; })) {
      toast('이미 있는 key 입니다.', 'error'); return;
    }
    S.draft.categories.push({ key: key, label: label.trim() });
    renderView();
    toast('카테고리를 추가했습니다. 저장을 눌러 반영하세요.');
  }
  function removeCategory(i) {
    var c = S.draft.categories[i];
    if (!c) return;
    S.draft.categories.splice(i, 1);
    renderView();
    toast('"' + c.label + '" 카테고리를 목록에서 뺐습니다. 저장을 눌러 반영하세요.');
  }

  boot();
})();
