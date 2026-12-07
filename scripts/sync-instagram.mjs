#!/usr/bin/env node
/* ============================================================
   복대리 탐방 미디어킷 — Instagram Graph API 자동 수집
   ------------------------------------------------------------
   GitHub Actions 가 매일 1회(06:00 KST) 실행합니다.
   로컬에서도 같은 명령으로 돌릴 수 있습니다.

     node scripts/sync-instagram.mjs            # 실제 수집 + DB 반영
     DRY_RUN=1 node scripts/sync-instagram.mjs  # API 만 읽고 DB 는 건드리지 않음

   환경변수 (GitHub Actions Secrets)
     IG_ACCESS_TOKEN            (필수) Meta 장기 액세스 토큰
     IG_USER_ID                 (선택) 기본 17841463387295909
     IG_APP_ID, IG_APP_SECRET   (선택) 있으면 토큰 유효기간 확인·연장 시도
     SUPABASE_URL               (필수) https://<project>.supabase.co
     SUPABASE_SERVICE_ROLE_KEY  (필수) RLS 우회 서버 키 — Actions Secret 에만
   동작 옵션
     SYNC_LIMIT=100             최근 게시물 수집 개수 (1~500)
     SYNC_THUMBS=1              썸네일 Storage 업로드 (0 이면 끔)
     SYNC_THUMBS_FORCE=0        1 이면 이미 올린 썸네일도 다시 올림
     CHANNEL_SLUG=luck__manager
     SUPABASE_BUCKET=mediakit-assets
     IG_REFRESH_TOKEN=0         1 이면 토큰 연장(fb_exchange_token) 강제
     IG_TOKEN_REFRESH_DAYS=7    만료가 이 일수 이내면 연장 시도
     IG_GRAPH_BASE / IG_GRAPH_VERSION   (테스트용) 기본 graph.facebook.com / v21.0

   ▸ 액세스 토큰·서비스 키는 절대 출력하지 않습니다(로그에서 ***).
   ▸ 새로 발견된 게시물은 is_public = false 로 저장합니다.
     관리자가 /admin/ 콘텐츠 관리에서 골라 공개합니다.
   ▸ 이미 DB 에 있는 행은 수치·썸네일·링크·동기화 시각만 갱신합니다.
     제목·브랜드·카테고리·협업·공개 여부·고정·캠페인 목적·제작 메모·
     지표 공개 설정은 관리자 값을 그대로 둡니다.
   ============================================================ */

import { writeFile } from 'node:fs/promises';
import process from 'node:process';

/* ---------------- 설정 ---------------- */

const KST_OFFSET_MS = 9 * 3600 * 1000;

function num(v, d) {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : d;
}
function clamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
function flag(v, d = false) {
  if (v === undefined || v === null || v === '') return d;
  return /^(1|true|yes|on|y)$/i.test(String(v));
}
function trimSlash(s) { return String(s || '').replace(/\/+$/, ''); }

const CFG = {
  graphBase: trimSlash(process.env.IG_GRAPH_BASE || 'https://graph.facebook.com'),
  graphVersion: String(process.env.IG_GRAPH_VERSION || 'v21.0').replace(/^\/+/, ''),
  token: String(process.env.IG_ACCESS_TOKEN || '').trim(),
  igUserId: String(process.env.IG_USER_ID || '17841463387295909').trim(),
  appId: String(process.env.IG_APP_ID || '').trim(),
  appSecret: String(process.env.IG_APP_SECRET || '').trim(),
  supabaseUrl: trimSlash(process.env.SUPABASE_URL || ''),
  serviceKey: String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  channel: String(process.env.CHANNEL_SLUG || 'luck__manager').trim(),
  bucket: String(process.env.SUPABASE_BUCKET || 'mediakit-assets').trim(),
  limit: clamp(num(process.env.SYNC_LIMIT, 100), 1, 500),
  thumbs: flag(process.env.SYNC_THUMBS, true),
  forceThumbs: flag(process.env.SYNC_THUMBS_FORCE, false),
  refreshToken: flag(process.env.IG_REFRESH_TOKEN, false),
  refreshDays: clamp(num(process.env.IG_TOKEN_REFRESH_DAYS, 7), 0, 60),
  dailyDays: clamp(num(process.env.IG_DAILY_DAYS, 30), 1, 30),
  from: String(process.env.SYNC_FROM || '').trim(),   // YYYY-MM-DD (선택)
  dryRun: flag(process.env.DRY_RUN, false),
  reportPath: String(process.env.IG_SYNC_REPORT || 'sync-report.json'),
  pageSize: 50
};

const RUN = {
  startedAt: Date.now(),
  env: process.env.GITHUB_ACTIONS ? 'github-actions' : 'local',
  runId: process.env.GITHUB_RUN_ID || '',
  serverUrl: process.env.GITHUB_SERVER_URL || 'https://github.com',
  repo: process.env.GITHUB_REPOSITORY || ''
};

/* ---------------- 로그 ---------------- */

const logs = [];
function stamp() {
  return new Date().toLocaleTimeString('ko-KR', { hour12: false, timeZone: 'Asia/Seoul' });
}
function redact(text) {
  let s = String(text == null ? '' : text);
  for (const secret of [CFG.token, CFG.serviceKey, CFG.appSecret]) {
    if (secret && secret.length > 6) s = s.split(secret).join('***');
  }
  return s;
}
function log(msg) {
  const line = redact(msg);
  logs.push(line);
  console.log('[' + stamp() + '] ' + line);
}
function warn(msg) {
  const line = redact(msg);
  logs.push('WARN ' + line);
  console.log('::warning::' + line.replace(/\r?\n/g, ' '));
}
function fail(msg) {
  const line = redact(msg);
  logs.push('ERROR ' + line);
  console.error('::error::' + line.replace(/\r?\n/g, ' '));
}

/* ---------------- 날짜 도우미 ---------------- */

function kstToday() {
  return new Date(Date.now() + KST_OFFSET_MS).toISOString().slice(0, 10);
}
function addDays(ymd, delta) {
  const t = Date.parse(ymd + 'T00:00:00Z') + delta * 86400000;
  return new Date(t).toISOString().slice(0, 10);
}
function isoStamp() { return new Date().toISOString(); }

/* ---------------- HTTP ---------------- */

class HttpError extends Error {
  constructor(message, status, body) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.body = body;
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function request(url, opts = {}, meta = {}) {
  const retries = meta.retries == null ? 2 : meta.retries;
  const timeoutMs = meta.timeoutMs || 30000;
  let lastErr = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt) await sleep(1500 * Math.pow(3, attempt - 1));
    let res;
    try {
      res = await fetch(url, { ...opts, signal: AbortSignal.timeout(timeoutMs) });
    } catch (e) {
      lastErr = new HttpError('네트워크 오류: ' + (e && e.name === 'TimeoutError' ? '시간 초과' : e.message), 0, null);
      if (meta.noRetryNetwork) break;
      continue;
    }
    const text = await res.text().catch(() => '');
    let json = null;
    if (text) {
      try { json = JSON.parse(text); } catch { json = null; }
    }
    if (res.ok) return { status: res.status, json, text, headers: res.headers };

    const fbErr = json && json.error ? json.error : null;
    const retryable = res.status === 429 || res.status === 500 || res.status === 502 ||
      res.status === 503 || res.status === 504 ||
      (fbErr && [4, 17, 32, 613, 80004].includes(fbErr.code));
    lastErr = new HttpError(
      (fbErr && fbErr.message) || (json && json.message) || ('HTTP ' + res.status),
      res.status,
      json
    );
    lastErr.fbCode = fbErr ? fbErr.code : null;
    lastErr.fbSubcode = fbErr ? fbErr.subcode : null;
    if (!retryable || meta.retries === 0) break;
    if (attempt < retries) warn('일시 오류, 재시도 ' + (attempt + 1) + '/' + retries + ' — ' + lastErr.message);
  }
  throw lastErr;
}

/* ---------------- Instagram Graph API ---------------- */

let activeToken = CFG.token;
const graphWarnings = [];

function graphUrl(path, params) {
  const url = new URL(CFG.graphBase + '/' + CFG.graphVersion + '/' + String(path).replace(/^\/+/, ''));
  for (const [k, v] of Object.entries(params || {})) {
    if (v === undefined || v === null || v === '') continue;
    url.searchParams.set(k, String(v));
  }
  return url;
}

async function igGet(path, params, meta = {}) {
  const url = graphUrl(path, { ...params, access_token: activeToken });
  const r = await request(url.toString(), { method: 'GET' }, meta);
  return r.json || {};
}

/** 인스타 오류를 사람이 읽을 수 있는 한 줄로 */
function explainIgError(e) {
  const parts = [];
  const map = {
    190: '액세스 토큰이 만료되었거나 해지되었습니다. GitHub Secrets 의 IG_ACCESS_TOKEN 을 새 장기 토큰으로 교체하세요.',
    100: '요청 파라미터가 API 사양과 다릅니다(권한·지원하지 않는 지표일 수 있음).',
    200: '앱에 Instagram API 권한이 없습니다. instagram_basic · instagram_manage_insights 권한을 확인하세요.',
    10: '앱 권한 또는 페이지 권한이 부족합니다.',
    4: 'API 호출 한도(레이트 리밋)에 걸렸습니다. 다음 실행에서 다시 시도합니다.',
    17: 'API 호출 한도(레이트 리밋)에 걸렸습니다.',
    32: '페이지 호출 한도에 걸렸습니다.',
    803: '해당 객체를 찾을 수 없습니다. 계정 ID(IG_USER_ID)를 확인하세요.'
  };
  if (e && e.fbCode && map[e.fbCode]) parts.push(map[e.fbCode]);
  parts.push((e && e.message) || '알 수 없는 오류');
  return parts.filter(Boolean).join(' ');
}

/** 토큰 유효성 확인 + 필요할 때 장기 토큰 연장 */
async function checkToken() {
  const out = { checked_at: isoStamp(), valid: null, expires_at: null, scopes: null, refreshed: false, note: '' };
  if (!CFG.appId || !CFG.appSecret) {
    out.note = 'IG_APP_ID/IG_APP_SECRET 미설정 — 토큰 점검을 건너뜁니다.';
    return out;
  }
  try {
    const dbg = await igGet('debug_token', {
      input_token: CFG.token,
      access_token: CFG.appId + '|' + CFG.appSecret
    });
    const d = (dbg && dbg.data) || {};
    out.valid = d.is_valid === true;
    out.scopes = Array.isArray(d.scopes) ? d.scopes : null;
    if (d.expires_at) {
      out.expires_at = new Date(d.expires_at * 1000).toISOString();
    }
    if (d.user_id) out.user_id = String(d.user_id);
    if (!out.valid) {
      warn('토큰이 유효하지 않습니다. 기존 토큰으로 수집을 시도합니다.');
      out.note = '토큰 무효(is_valid=false)';
    } else if (out.expires_at) {
      const left = Math.round((Date.parse(out.expires_at) - Date.now()) / 86400000);
      out.days_left = left;
      log('토큰 유효 · 만료까지 ' + left + '일 (' + out.expires_at.slice(0, 10) + ')');
      if (left <= CFG.refreshDays) log('만료가 가까워 토큰 연장을 시도합니다.');
    } else {
      log('토큰 유효 · 만료 없음(장기 토큰)');
    }
  } catch (e) {
    warn('토큰 점검 실패 — 기존 토큰으로 계속합니다. ' + explainIgError(e));
    out.note = '점검 실패: ' + explainIgError(e);
    return out;
  }

  const needRefresh = CFG.refreshToken || (out.valid && out.expires_at && (out.days_left == null || out.days_left <= CFG.refreshDays));
  if (!needRefresh) return out;

  try {
    const ex = await igGet('oauth/access_token', {
      grant_type: 'fb_exchange_token',
      client_id: CFG.appId,
      client_secret: CFG.appSecret,
      fb_exchange_token: CFG.token
    });
    if (ex && ex.access_token) {
      activeToken = ex.access_token;
      out.refreshed = true;
      out.refreshed_expires_in = ex.expires_in || null;
      out.note = (out.note ? out.note + ' / ' : '') +
        '이번 실행은 연장된 토큰 사용. GitHub Secret IG_ACCESS_TOKEN 을 새 값으로 바꿔 주세요.';
      log('토큰 연장 성공 — 이번 실행에만 적용됩니다. (Secret 수동 교체 필요)');
    }
  } catch (e) {
    warn('토큰 연장 실패 — 기존 토큰으로 계속합니다. ' + explainIgError(e));
    out.note = (out.note ? out.note + ' / ' : '') + '연장 실패: ' + explainIgError(e);
  }
  return out;
}

/* ---------------- 계정 · 인구통계 · 일별 지표 ---------------- */

async function fetchAccount() {
  const data = await igGet(CFG.igUserId, {
    fields: 'id,username,name,followers_count,media_count,profile_picture_url'
  });
  if (!data || !data.id) throw new HttpError('계정 정보를 받지 못했습니다(빈 응답).', 0, data);
  return data;
}

function flattenBreakdown(payload) {
  const rows = [];
  const collect = (results) => {
    for (const r of results || []) {
      const dims = r.dimension_values || [];
      const key = dims.join(' · ') || '기타';
      const value = typeof r.value === 'number' ? r.value : Number(r.value);
      if (Number.isFinite(value)) rows.push({ key, value });
    }
  };
  for (const item of (payload && payload.data) || []) {
    if (item && item.total_value && Array.isArray(item.total_value.breakdowns)) {
      for (const b of item.total_value.breakdowns) collect(b.results);
    }
    if (item && Array.isArray(item.values)) {
      for (const v of item.values) collect((v && v.value && v.value.breakdowns && v.value.breakdowns[0] && v.value.breakdowns[0].results) || []);
    }
  }
  rows.sort((a, b) => b.value - a.value);
  return rows;
}

async function fetchDemographics() {
  const out = {};
  const wanted = ['city', 'gender', 'age'];
  await Promise.all(wanted.map(async (breakdown) => {
    try {
      const payload = await igGet(CFG.igUserId + '/insights', {
        metric: 'follower_demographics',
        period: 'lifetime',
        metric_type: 'total_value',
        breakdown
      });
      const rows = flattenBreakdown(payload);
      if (rows.length) out[breakdown] = rows;
      else warn('인구통계(' + breakdown + ') 값이 비어 있습니다 — 건너뜁니다.');
    } catch (e) {
      graphWarnings.push('인구통계 ' + breakdown + ' 건너뜀: ' + explainIgError(e));
      warn('인구통계(' + breakdown + ') 지원되지 않아 건너뜁니다. ' + explainIgError(e));
    }
  }));
  return out;
}

/** 일별 시계열 수집: follower_count / reach / views (+ profile_views, accounts_engaged 시도) */
async function fetchDailySeries() {
  const until = kstToday();
  const since = addDays(until, -(CFG.dailyDays - 1));
  const map = new Map();          // date -> { follower_count, reach, views, ... }
  const put = (date, key, value) => {
    if (!date) return;
    if (value === null || value === undefined || value === '') return;
    const n = typeof value === 'number' ? value : Number(value);
    if (!Number.isFinite(n)) return;
    if (!map.has(date)) map.set(date, {});
    map.get(date)[key] = n;
  };

  const attempts = [
    { label: '핵심 지표(follower_count,reach,views)', metrics: 'follower_count,reach,views' },
    { label: '팔로워·도달(follower_count,reach)', metrics: 'follower_count,reach' },
    { label: '조회수(views)', metrics: 'views' },
    { label: '도달(reach)', metrics: 'reach' }
  ];

  let any = false;
  for (const a of attempts) {
    try {
      const payload = await igGet(CFG.igUserId + '/insights', {
        metric: a.metrics, period: 'day', since, until
      });
      const list = (payload && payload.data) || [];
      if (!list.length) continue;
      for (const item of list) {
        for (const v of item.values || []) {
          const date = String(v.end_time || '').slice(0, 10);
          let val = v.value;
          if (val && typeof val === 'object') val = val.value;
          put(date, item.name, val);
        }
      }
      any = true;
      log('일별 지표 수집: ' + a.label + ' · ' + list.length + '개 지표');
      break;
    } catch (e) {
      if (a.metrics === 'follower_count,reach,views') {
        warn('일별 핵심 지표를 한 번에 받지 못해 개별로 재시도합니다. ' + explainIgError(e));
      } else {
        warn('일별 지표(' + a.label + ') 건너뜀. ' + explainIgError(e));
      }
    }
  }

  /* 보조 지표 — 없으면 조용히 건너뜀 */
  for (const metric of ['profile_views', 'accounts_engaged']) {
    try {
      const payload = await igGet(CFG.igUserId + '/insights', {
        metric, period: 'day', since, until
      });
      for (const item of (payload && payload.data) || []) {
        for (const v of item.values || []) {
          let val = v.value;
          if (val && typeof val === 'object') val = val.value;
          put(String(v.end_time || '').slice(0, 10), item.name, val);
        }
      }
    } catch { /* 지원하지 않는 지표는 무시 */ }
  }

  if (!any) warn('일별 지표를 하나도 받지 못했습니다(권한·기간 확인). 기존 누적 수치는 그대로 둡니다.');
  return { since, until, byDate: map };
}

/* ---------------- 게시물 · 릴스 ---------------- */

const MEDIA_BASE_FIELDS = 'id,caption,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count';
const MEDIA_INSIGHT_FIELD = 'insights.metric(reach,saved,shares,views)';

const MEDIA_METRIC_SETS = [
  'reach,saved,shares,views',
  'reach,saved,shares,plays',
  'reach,saved,shares',
  'reach,saved',
  'saved,shares'
];

let workingMetricSet = null;   // 첫 성공 세트를 기억해 호출 수를 줄임

function insightsOf(node) {
  const out = {};
  const list = (node && node.insights && node.insights.data) || [];
  for (const item of list) {
    /* 실제 API: { name, values:[{ value }] } / 일부 응답: { name, total_value:{value} } */
    let v = null;
    if (Array.isArray(item.values) && item.values.length) {
      v = item.values[0].value;
      if (v && typeof v === 'object') v = v.value;
    }
    if (v == null) {
      v = item.value;
      if (v && typeof v === 'object') v = v.value;
    }
    const n = Number(v);
    if (!Number.isFinite(n)) continue;
    if (item.name === 'plays') out.views = out.views == null ? n : out.views;
    else if (item.name === 'views') out.views = n;
    else out[item.name] = n;
  }
  return out;
}

async function fetchMediaInsights(mediaId) {
  const sets = workingMetricSet ? [workingMetricSet].concat(MEDIA_METRIC_SETS.filter((s) => s !== workingMetricSet)) : MEDIA_METRIC_SETS;
  for (const metrics of sets) {
    try {
      const payload = await igGet(mediaId + '/insights', { metric: metrics }, { retries: 1 });
      workingMetricSet = metrics;
      return insightsOf({ insights: payload });
    } catch (e) {
      if (e && e.fbCode === 190) throw e;   // 토큰 문제면 더 시도하지 않음
      continue;
    }
  }
  return {};
}

async function fetchMedia() {
  const items = [];
  const seen = new Set();
  let after = null;
  let withInsights = true;
  let pages = 0;

  while (items.length < CFG.limit && pages < 20) {
    pages++;
    const fields = withInsights ? MEDIA_BASE_FIELDS + ',' + MEDIA_INSIGHT_FIELD : MEDIA_BASE_FIELDS;
    let payload;
    try {
      payload = await igGet(CFG.igUserId + '/media', {
        fields,
        limit: Math.min(CFG.pageSize, CFG.limit - items.length),
        after: after || ''
      }, { retries: 1 });
    } catch (e) {
      if (withInsights) {
        warn('게시물 목록에서 지표 필드를 함께 받지 못해 기본 필드로 다시 요청합니다. ' + explainIgError(e));
        withInsights = false;
        pages--;
        continue;
      }
      throw e;
    }

    const data = Array.isArray(payload.data) ? payload.data : [];
    for (const m of data) {
      if (items.length >= CFG.limit) break;
      if (!m || !m.id) continue;
      if (seen.has(String(m.id))) continue;   // 페이지 경계 중복 방지
      seen.add(String(m.id));
      items.push(m);
    }
    const next = payload.paging && payload.paging.cursors && payload.paging.cursors.after;
    if (!payload.paging || !payload.paging.next || !next || !data.length) break;
    after = next;
  }

  log('게시물 ' + items.length + '건 수집 (요청 ' + pages + '회, 지표 동봉 ' + (withInsights ? '예' : '아니오') + ')');

  /* 지표가 동봉되지 않았으면 게시물별로 한 번씩 조회 */
  let insightCalls = 0;
  for (const m of items) {
    if (m.insights && Array.isArray(m.insights.data) && m.insights.data.length) {
      m.__metrics = insightsOf(m);
      continue;
    }
    m.__metrics = await fetchMediaInsights(m.id);
    insightCalls++;
  }
  if (insightCalls) log('게시물별 지표 조회 ' + insightCalls + '회');
  return items;
}

/* ---------------- Supabase ---------------- */

function sbHeaders(extra = {}) {
  return {
    apikey: CFG.serviceKey,
    Authorization: 'Bearer ' + CFG.serviceKey,
    'Content-Type': 'application/json',
    ...extra
  };
}

async function sb(path, opts = {}) {
  const url = CFG.supabaseUrl + '/rest/v1' + path;
  const r = await request(url, {
    method: opts.method || 'GET',
    headers: sbHeaders(opts.headers),
    body: opts.body == null ? undefined : JSON.stringify(opts.body)
  }, { retries: opts.retries == null ? 2 : opts.retries });
  return r.json;
}

async function sbSelectAll(path, pageSize = 1000) {
  const rows = [];
  let offset = 0;
  for (let i = 0; i < 20; i++) {
    const chunk = await sb(path + (path.includes('?') ? '&' : '?') + 'limit=' + pageSize + '&offset=' + offset);
    const list = Array.isArray(chunk) ? chunk : [];
    rows.push(...list);
    if (list.length < pageSize) break;
    offset += pageSize;
  }
  return rows;
}

const SB_CHANNEL = encodeURIComponent(CFG.channel);

async function loadExistingItems() {
  if (CFG.dryRun) return [];
  return sbSelectAll('/portfolio_items?channel_slug=eq.' + SB_CHANNEL +
    '&select=id,slug,ig_media_id,thumb_url,post_url,is_public,sync_source,sort_order');
}

function shortcodeOf(media) {
  const m = String(media.permalink || '').match(/instagram\.com\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
  return m ? m[1] : '';
}

function publicUrlOf(key) {
  return CFG.supabaseUrl + '/storage/v1/object/public/' + CFG.bucket + '/' + key.split('/').map(encodeURIComponent).join('/');
}

async function uploadThumb(key, buffer, contentType) {
  const url = CFG.supabaseUrl + '/storage/v1/object/' + CFG.bucket + '/' + key;
  try {
    await request(url, {
      method: 'POST',
      headers: {
        apikey: CFG.serviceKey,
        Authorization: 'Bearer ' + CFG.serviceKey,
        'Content-Type': contentType || 'image/jpeg',
        'cache-control': '31536000',
        'x-upsert': 'false'
      },
      body: buffer
    }, { retries: 1 });
    return { uploaded: true };
  } catch (e) {
    const msg = String((e && e.message) || '');
    if (/already exists|Duplicate|resource already/i.test(msg) || (e && e.status === 409)) {
      return { uploaded: false, existed: true };
    }
    /* 버킷이 없으면 1회만 알리고 이후 조용히 건너뜀 */
    if (/bucket/i.test(msg) || (e && e.status === 404)) {
      throw new Error('Storage 버킷 ' + CFG.bucket + ' 을 찾지 못했습니다. schema.sql 의 버킷 생성 문을 먼저 실행하세요.');
    }
    throw e;
  }
}

/** 이미지 원본을 바이트로 받아온다 (텍스트 변환 없이) */
async function fetchImageBytes(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await sleep(1500);
    let res;
    try {
      res = await fetch(url, { signal: AbortSignal.timeout(45000) });
    } catch (e) {
      warn('썸네일 다운로드 실패: ' + e.message);
      continue;
    }
    if (!res.ok) { warn('썸네일 다운로드 HTTP ' + res.status); continue; }
    const type = String(res.headers.get('content-type') || '').toLowerCase();
    if (!type.startsWith('image/')) {
      return { type, buffer: null, reason: '이미지 아님(' + type + ')' };
    }
    const ab = await res.arrayBuffer();
    if (!ab || ab.byteLength < 200) return { type, buffer: null, reason: '빈 파일' };
    if (ab.byteLength > 9 * 1024 * 1024) return { type, buffer: null, reason: '9MB 초과' };
    return { type, buffer: Buffer.from(ab) };
  }
  return { type: '', buffer: null, reason: '다운로드 실패' };
}

function extForType(type) {
  if (/png/.test(type)) return 'png';
  if (/webp/.test(type)) return 'webp';
  return 'jpg';
}

function pickTitle(caption, media) {
  const text = String(caption || '').replace(/\r\n/g, '\n').trim();
  const firstLine = text.split('\n').map((s) => s.trim()).find((s) => s.length) || '';
  let title = firstLine.replace(/\s+/g, ' ').slice(0, 90).trim();
  if (!title) title = '인스타 게시물 ' + (shortcodeOf(media) || media.id);
  return title;
}

function typeOf(media) {
  const p = String(media.media_product_type || '').toUpperCase();
  const t = String(media.media_type || '').toUpperCase();
  if (p === 'REELS') return 'reels';
  if (t === 'CAROUSEL_ALBUM') return 'cardnews';
  if (t === 'VIDEO' && p !== 'STORY') return 'reels';
  return null;
}

/* ---------------- 본문 ---------------- */

async function main() {
  log('=== Instagram 자동 수집 시작 (' + (CFG.dryRun ? 'DRY RUN' : '실제 반영') + ') ===');
  log('채널 ' + CFG.channel + ' · 계정 ' + CFG.igUserId + ' · 최대 ' + CFG.limit + '건');

  if (!CFG.token) {
    warn('IG_ACCESS_TOKEN 이 없습니다. GitHub 저장소 Settings → Secrets and variables → Actions 에서 토큰을 등록하면 다음 실행부터 수집합니다. 이번 실행은 건너뜁니다.');
    await writeReport({ skipped: true, reason: 'IG_ACCESS_TOKEN 미설정' });
    return 0;
  }
  if (!CFG.dryRun && (!CFG.supabaseUrl || !CFG.serviceKey)) {
    throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 가 없습니다. Actions Secrets 를 확인하세요. (DRY_RUN=1 이면 생략)');
  }

  const report = {
    ok: false,
    dry_run: CFG.dryRun,
    started_at: new Date(RUN.startedAt).toISOString(),
    channel: CFG.channel,
    ig_user_id: CFG.igUserId,
    limit: CFG.limit,
    account: null,
    audience: {},
    daily: { since: null, until: null, days: 0, saved: 0 },
    aggregates: { last_30d: null, last_90d: null },
    media: { fetched: 0, new: 0, updated: 0, linked: 0, skipped: 0, failed: 0 },
    thumbs: { uploaded: 0, existed: 0, reused: 0, skipped: 0 },
    token: null,
    warnings: graphWarnings,
    errors: [],
    logs
  };

  /* 1. 토큰 점검 */
  report.token = await checkToken();

  /* 2. 계정 */
  const account = await fetchAccount();
  report.account = {
    id: String(account.id),
    username: account.username || '',
    name: account.name || '',
    followers_count: Number.isFinite(Number(account.followers_count)) ? Number(account.followers_count) : null,
    media_count: Number.isFinite(Number(account.media_count)) ? Number(account.media_count) : null
  };
  log('계정 @' + (report.account.username || '?') + ' · 팔로워 ' + (report.account.followers_count ?? '—') +
    ' · 게시물 ' + (report.account.media_count ?? '—'));

  /* 3. 인구통계 (실패해도 계속) */
  report.audience = await fetchDemographics();
  const demoKeys = Object.keys(report.audience);
  log('인구통계: ' + (demoKeys.length ? demoKeys.map((k) => k + ' ' + report.audience[k].length + '행').join(' · ') : '없음'));

  /* 4. 일별 지표 → ig_daily_metrics */
  const daily = await fetchDailySeries();
  report.daily.since = daily.since;
  report.daily.until = daily.until;
  const today = kstToday();
  const rows = [];
  for (const [date, v] of [...daily.byDate.entries()].sort()) {
    if (date < daily.since || date > today) continue;
    const row = { channel_slug: CFG.channel, metric_date: date, source: 'instagram' };
    if (v.follower_count != null) row.followers_count = v.follower_count;   // API 이름: follower_count
    if (v.reach != null) row.reach = v.reach;
    if (v.views != null) row.views = v.views;
    if (v.profile_views != null) row.profile_views = v.profile_views;
    if (v.accounts_engaged != null) row.accounts_engaged = v.accounts_engaged;
    if (Object.keys(row).length > 3) rows.push(row);
  }
  report.daily.days = rows.length;

  if (rows.length && !CFG.dryRun) {
    await sb('/ig_daily_metrics?on_conflict=channel_slug,metric_date', {
      method: 'POST',
      body: rows,
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }
    });
    report.daily.saved = rows.length;
    log('일별 성과 ' + rows.length + '일 저장(upsert) — ' + daily.since + ' ~ ' + daily.until);
  } else if (rows.length) {
    log('(DRY RUN) 일별 성과 ' + rows.length + '일 저장 예정');
  }

  /* 5. 30일 / 90일 집계 — DB 기준(있으면) + 이번 수집값 */
  const agg = new Map();
  if (!CFG.dryRun) {
    try {
      const since90 = addDays(today, -89);
      const hist = await sb('/ig_daily_metrics?channel_slug=eq.' + SB_CHANNEL +
        '&metric_date=gte.' + since90 + '&select=metric_date,reach,views&order=metric_date.desc&limit=200');
      for (const r of Array.isArray(hist) ? hist : []) agg.set(r.metric_date, { reach: r.reach, views: r.views });
    } catch (e) {
      warn('90일 집계 조회 실패 — 이번 수집분만 사용합니다. ' + explainIgError(e));
    }
  }
  for (const r of rows) agg.set(r.metric_date, { reach: r.reach, views: r.views });

  const summarize = (days) => {
    const from = addDays(today, -(days - 1));
    let reach = 0, views = 0, counted = 0;
    for (const [date, v] of agg) {
      if (date < from || date > today) continue;
      if (v.reach == null && v.views == null) continue;
      counted++;
      if (v.reach != null) reach += Number(v.reach);
      if (v.views != null) views += Number(v.views);
    }
    return { since: from, until: today, days: counted, reach, views };
  };
  report.aggregates.last_30d = summarize(30);
  report.aggregates.last_90d = summarize(90);
  log('최근 30일 합계 — 도달 ' + report.aggregates.last_30d.reach.toLocaleString('ko-KR') +
    ' · 조회 ' + report.aggregates.last_30d.views.toLocaleString('ko-KR') +
    ' (' + report.aggregates.last_30d.days + '일분)');

  /* 6. 게시물 수집 */
  const media = await fetchMedia();
  report.media.fetched = media.length;

  /* 7. 기존 DB 행과 매칭 */
  const existing = await loadExistingItems();
  const byIgId = new Map();
  const byShortcode = new Map();
  let maxSort = 0;
  for (const row of existing) {
    if (row.ig_media_id) byIgId.set(String(row.ig_media_id), row);
    const sc = String(row.post_url || '').match(/instagram\.com\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
    if (sc) byShortcode.set(sc[1], row);
    if (Number.isFinite(Number(row.sort_order))) maxSort = Math.max(maxSort, Number(row.sort_order));
  }
  log('기존 콘텐츠 ' + existing.length + '건 · 인스타 연결 ' + byIgId.size + '건');

  const usedSlugs = new Set(existing.map((r) => r.slug));
  const toInsert = [];
  const nowIso = isoStamp();
  const todayDate = today;
  let thumbFatal = false;

  for (let i = 0; i < media.length; i++) {
    const m = media[i];
    const sc = shortcodeOf(m);
    const metrics = m.__metrics || insightsOf(m);
    const row = byIgId.get(String(m.id)) || (sc && byShortcode.get(sc)) || null;

    /* 썸네일 */
    let thumbUrl = null;
    const alreadyStored = row && row.thumb_url && row.thumb_url.includes('/' + CFG.bucket + '/ig/' + m.id + '.');
    if (row && alreadyStored && !CFG.forceThumbs) {
      report.thumbs.reused++;
    } else if (CFG.thumbs && !thumbFatal) {
      const src = m.thumbnail_url || m.media_url || '';
      if (!src) {
        report.thumbs.skipped++;
      } else {
        const got = await fetchImageBytes(src);
        if (!got.buffer) {
          report.thumbs.skipped++;
          if (report.thumbs.skipped <= 3) warn('썸네일 건너뜀(' + (got.reason || '이유 없음') + ') — ' + (sc || m.id));
        } else if (CFG.dryRun) {
          log('(DRY RUN) 썸네일 업로드 예정 ig/' + m.id + '.' + extForType(got.type));
          thumbUrl = publicUrlOf('ig/' + m.id + '.' + extForType(got.type));
          report.thumbs.uploaded++;
        } else {
          const key = 'ig/' + m.id + '.' + extForType(got.type);
          try {
            const up = await uploadThumb(key, got.buffer, got.type);
            if (up.uploaded) report.thumbs.uploaded++;
            else { report.thumbs.existed++; report.thumbs.reused++; }
            thumbUrl = publicUrlOf(key);
          } catch (e) {
            if (!thumbFatal) {
              warn('썸네일 업로드 실패 — 이번 실행에서는 썸네일 없이 저장합니다. ' + redact(e.message));
              if (/버킷|bucket/i.test(e.message)) thumbFatal = true;
            }
            report.thumbs.skipped++;
          }
        }
      }
    } else {
      report.thumbs.skipped++;
    }

    const patch = { last_synced_at: nowIso };
    if (metrics.views != null) patch.views = metrics.views;
    if (metrics.reach != null) patch.reach = metrics.reach;
    if (Number.isFinite(Number(m.like_count))) patch.likes = Number(m.like_count);
    if (Number.isFinite(Number(m.comments_count))) patch.comments = Number(m.comments_count);
    if (metrics.saved != null) patch.saves = metrics.saved;
    if (metrics.shares != null) patch.shares = metrics.shares;
    if (m.permalink) patch.post_url = m.permalink;
    if (thumbUrl) patch.thumb_url = thumbUrl;

    if (row) {
      if (!row.ig_media_id) {
        patch.ig_media_id = String(m.id);   // CSV 등으로 먼저 들어온 같은 게시물과 연결
        patch.sync_source = 'instagram';
        if (m.caption) patch.caption = String(m.caption).slice(0, 4000);
        if (m.media_product_type) patch.media_product_type = String(m.media_product_type);
        report.media.linked++;
      } else {
        report.media.updated++;
      }
      if (!CFG.dryRun) {
        try {
          await sb('/portfolio_items?id=eq.' + encodeURIComponent(row.id), { method: 'PATCH', body: patch });
        } catch (e) {
          report.media.failed++;
          warn('콘텐츠 갱신 실패(' + (sc || m.id) + '): ' + redact(e.message));
        }
      }
      continue;
    }

    /* 새 게시물 → 관리자 공개 전까지 비공개 */
    let slug = 'ig-' + (sc || String(m.id).slice(-10));
    if (usedSlugs.has(slug)) slug = slug + '-' + String(m.id).slice(-4);
    usedSlugs.add(slug);
    const insertRow = {
      channel_slug: CFG.channel,
      slug,
      title: pickTitle(m.caption, m),
      brand: null,
      type: typeOf(m),
      categories: [],
      collab: null,
      pinned: false,
      sort_order: maxSort + 10 * (i + 1),
      is_public: false,
      thumb_url: thumbUrl,
      post_url: m.permalink || null,
      published_at: String(m.timestamp || '').slice(0, 10) || todayDate,
      metrics_updated_at: null,
      ...patch,
      ig_media_id: String(m.id),
      caption: m.caption ? String(m.caption).slice(0, 4000) : null,
      media_product_type: m.media_product_type || null,
      sync_source: 'instagram',
      visible_metrics: {}
    };
    toInsert.push(insertRow);
  }

  let insertedCount = 0;
  if (toInsert.length && !CFG.dryRun) {
    for (let i = 0; i < toInsert.length; i += 25) {
      const batch = toInsert.slice(i, i + 25);
      try {
        await sb('/portfolio_items', {
          method: 'POST',
          body: batch,
          headers: { Prefer: 'return=minimal' }
        });
        insertedCount += batch.length;
      } catch (e) {
        warn('새 콘텐츠 묶음 저장 실패 — 한 건씩 재시도합니다. ' + redact(e.message));
        for (const one of batch) {
          try {
            await sb('/portfolio_items', { method: 'POST', body: one, headers: { Prefer: 'return=minimal' } });
            insertedCount++;
          } catch (e2) {
            report.media.failed++;
            warn('새 콘텐츠 저장 실패(' + one.slug + '): ' + redact(e2.message));
          }
        }
      }
    }
    report.media.new = insertedCount;
    log('새 콘텐츠 ' + insertedCount + '건 저장(is_public=false — 관리자 공개 대기)');
  } else if (toInsert.length) {
    report.media.new = toInsert.length;
    log('(DRY RUN) 새 콘텐츠 ' + toInsert.length + '건 저장 예정');
  }

  report.media.skipped = Math.max(0, media.length - report.media.new - report.media.updated - report.media.linked - report.media.failed);
  log('콘텐츠 처리 — 새 ' + report.media.new + ' · 갱신 ' + report.media.updated +
    ' · 연결 ' + report.media.linked + ' · 실패 ' + report.media.failed);

  /* 8. 상태 기록 */
  const status = {
    status: 'ok',
    synced_at: nowIso,
    username: report.account.username,
    followers_count: report.account.followers_count,
    media_count: report.account.media_count,
    collected: report.media.fetched,
    new_items: report.media.new,
    updated_items: report.media.updated + report.media.linked,
    failed_items: report.media.failed,
    last_30d: report.aggregates.last_30d,
    last_90d: report.aggregates.last_90d,
    audience: report.audience,
    token: report.token,
    warnings: graphWarnings.slice(0, 8),
    run: {
      env: RUN.env,
      run_id: RUN.runId,
      run_url: RUN.runId && RUN.repo ? RUN.serverUrl + '/' + RUN.repo + '/actions/runs/' + RUN.runId : null,
      limit: CFG.limit,
      duration_ms: Date.now() - RUN.startedAt
    }
  };
  report.status = status;

  if (!CFG.dryRun) {
    await sb('/mediakit_channels?channel_slug=eq.' + SB_CHANNEL, {
      method: 'PATCH',
      body: { ig_last_synced_at: nowIso, ig_sync_status: status },
      headers: { Prefer: 'return=minimal' }
    });
    log('채널 동기화 상태 저장 완료');

    /* integration_settings.instagram — 기존 값(수동 메모·핸들)은 유지, API 상태만 갱신 */
    try {
      const cur = await sb('/integration_settings?channel_slug=eq.' + SB_CHANNEL + '&select=channel_slug,instagram');
      const curIg = (Array.isArray(cur) && cur[0] && cur[0].instagram) || {};
      const merged = {
        ...curIg,
        handle: curIg.handle || ('@' + report.account.username),
        user_id: curIg.user_id || CFG.igUserId,
        api: {
          status: 'ok',
          username: report.account.username,
          followers_count: report.account.followers_count,
          media_count: report.account.media_count,
          last_synced_at: nowIso,
          last_30d: report.aggregates.last_30d,
          last_90d: report.aggregates.last_90d,
          token: report.token,
          items: {
            collected: report.media.fetched,
            new: report.media.new,
            updated: report.media.updated + report.media.linked,
            failed: report.media.failed
          },
          run_url: status.run.run_url
        }
      };
      await sb('/integration_settings?on_conflict=channel_slug', {
        method: 'POST',
        body: { channel_slug: CFG.channel, instagram: merged },
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }
      });
      log('연동 설정에 API 상태 기록 완료');
    } catch (e) {
      warn('연동 설정 기록 실패(수집 결과에는 영향 없음): ' + redact(e.message));
    }
  }

  report.ok = report.media.failed === 0;
  const seconds = ((Date.now() - RUN.startedAt) / 1000).toFixed(1);
  log('=== 완료 (' + seconds + '초) ===');
  if (graphWarnings.length) log('경고 ' + graphWarnings.length + '건 — 위 로그 참고');

  await writeReport(report);
  return report.media.failed === 0 ? 0 : 1;
}

/* ---------------- 리포트 ---------------- */

function mdSummary(r) {
  if (!r || r.skipped) {
    return '## Instagram 자동 수집\n\n건너뜀 — ' + (r && r.reason ? r.reason : '사유 없음') + '\n';
  }
  const f = (n) => (n == null ? '—' : Number(n).toLocaleString('ko-KR'));
  const lines = [];
  lines.push('## Instagram 자동 수집 ' + (r.ok ? '✅' : '⚠️'));
  lines.push('');
  lines.push('| 항목 | 값 |');
  lines.push('| --- | --- |');
  lines.push('| 계정 | @' + (r.account && r.account.username ? r.account.username : '?') + ' |');
  lines.push('| 팔로워 | ' + f(r.account && r.account.followers_count) + ' |');
  lines.push('| 게시물(API) | ' + f(r.account && r.account.media_count) + ' |');
  if (r.aggregates && r.aggregates.last_30d) {
    lines.push('| 최근 30일 도달 | ' + f(r.aggregates.last_30d.reach) + ' |');
    lines.push('| 최근 30일 조회 | ' + f(r.aggregates.last_30d.views) + ' |');
  }
  if (r.aggregates && r.aggregates.last_90d) {
    lines.push('| 최근 90일 도달 | ' + f(r.aggregates.last_90d.reach) + ' |');
  }
  lines.push('| 이번 수집 | 새 ' + r.media.new + ' · 갱신 ' + (r.media.updated + r.media.linked) + ' · 실패 ' + r.media.failed + ' |');
  lines.push('| 썸네일 | 업로드 ' + r.thumbs.uploaded + ' · 재사용 ' + r.thumbs.reused + ' |');
  lines.push('| 일별 스냅샷 | ' + r.daily.days + '일분 |');
  if (r.token && r.token.note) lines.push('| 토큰 | ' + String(r.token.note).replace(/\|/g, '\\|') + ' |');
  lines.push('');
  if (r.dry_run) lines.push('> DRY RUN — DB에는 아무것도 쓰지 않았습니다.');
  if (r.errors && r.errors.length) lines.push('\n**오류**\n\n' + r.errors.map((e) => '- ' + e).join('\n'));
  if (r.warnings && r.warnings.length) lines.push('\n**경고**\n\n' + r.warnings.map((e) => '- ' + e).join('\n'));
  lines.push('\n<details><summary>로그</summary>\n\n```\n' + (r.logs || []).join('\n') + '\n```\n</details>');
  return lines.join('\n') + '\n';
}

async function writeReport(report) {
  try {
    await writeFile(CFG.reportPath, JSON.stringify(report, null, 2) + '\n', 'utf8');
  } catch (e) {
    warn('리포트 파일을 쓰지 못했습니다: ' + e.message);
  }
  const summaryPath = process.env.GITHUB_STEP_SUMMARY;
  if (summaryPath) {
    try {
      const { appendFile } = await import('node:fs/promises');
      await appendFile(summaryPath, mdSummary(report), 'utf8');
    } catch (e) {
      warn('실행 요약을 쓰지 못했습니다: ' + e.message);
    }
  }
}

/* ---------------- 실행 ---------------- */

let exitCode = 0;
try {
  exitCode = await main();
} catch (e) {
  const message = explainIgError(e) || (e && e.message) || String(e);
  fail('수집 실패: ' + message);
  if (e && e.stack && !e.fbCode) console.error(redact(e.stack));

  /* 실패 상태도 남겨 관리자 화면에서 바로 보이게 */
  if (!CFG.dryRun && CFG.supabaseUrl && CFG.serviceKey) {
    try {
      const status = {
        status: 'error',
        synced_at: isoStamp(),
        error: { message: redact(message), code: (e && (e.fbCode || e.status)) || null },
        run: { env: RUN.env, run_id: RUN.runId, duration_ms: Date.now() - RUN.startedAt }
      };
      await sb('/mediakit_channels?channel_slug=eq.' + SB_CHANNEL, {
        method: 'PATCH', body: { ig_sync_status: status }, headers: { Prefer: 'return=minimal' }
      });
      const cur = await sb('/integration_settings?channel_slug=eq.' + SB_CHANNEL + '&select=channel_slug,instagram');
      const curIg = (Array.isArray(cur) && cur[0] && cur[0].instagram) || {};
      await sb('/integration_settings?on_conflict=channel_slug', {
        method: 'POST',
        body: { channel_slug: CFG.channel, instagram: { ...curIg, api: { ...(curIg.api || {}), status: 'error', last_error: redact(message), last_synced_at: isoStamp() } } },
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }
      });
    } catch (e2) {
      console.error('::error::실패 상태 기록도 실패했습니다: ' + redact(e2.message));
    }
  }
  await writeReport({
    ok: false, dry_run: CFG.dryRun, skipped: false,
    finished_at: isoStamp(),
    errors: [message], warnings: graphWarnings, logs,
    media: { fetched: 0, new: 0, updated: 0, linked: 0, skipped: 0, failed: 0 },
    thumbs: { uploaded: 0, existed: 0, reused: 0, skipped: 0 },
    daily: { days: 0 }
  });
  exitCode = 1;
}

process.exit(exitCode);
