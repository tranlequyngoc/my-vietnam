#!/usr/bin/env node
'use strict';
/* ==========================================================================
   My VIETNAM 3.0 — local CMS server
   - Phục vụ website tĩnh + API lưu bài đăng vào vùng dữ liệu bền vững
   - Mã quản trị KHÔNG nằm trong JavaScript phía client.
   - Chạy: node server.js   (HOST/PORT do môi trường hosting cấp)
   ========================================================================== */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const zlib = require('zlib');
const vm = require('vm');

const ROOT = __dirname;
/* Nạp .env đơn giản (không phụ thuộc package) trước khi đọc biến môi trường. */
try {
  const envPath = path.join(ROOT, '.env');
  if (fs.existsSync(envPath)) {
    const envText = fs.readFileSync(envPath, 'utf8').split(String.fromCharCode(13)).join('');
    envText.split(String.fromCharCode(10)).forEach((line) => {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
    });
  }
} catch (e) {}

/* Các store chỉ được require SAU khi .env đã nạp (chúng đọc MYVIETNAM_DATA_DIR). */
const PartnerStore = require('./partner-store');
const UserStore = require('./user-store');
const Notifications = require('./notification-store');
const MusicStore = require('./music-store');

const DATA_ROOT = process.env.MYVIETNAM_DATA_DIR
  ? path.resolve(ROOT, process.env.MYVIETNAM_DATA_DIR)
  : path.join(ROOT, 'data');
const DATA_DIR = path.join(DATA_ROOT, 'cms');
const DATA_FILE = path.join(DATA_DIR, 'content.json');
const BACKUP_FILE = path.join(DATA_DIR, 'content.backup.json');
const REVIEW_DIR = path.join(DATA_ROOT, 'reviews');
const REVIEW_FILE = path.join(REVIEW_DIR, 'reviews.json');
const REVIEW_BACKUP = path.join(REVIEW_DIR, 'reviews.backup.json');
const SITE_DIR = path.join(DATA_ROOT, 'site');
const SITE_FILE = path.join(SITE_DIR, 'background.json');
const DEFAULT_BACKGROUND = 'video/hero-intro.mp4';
const PASSCODE = process.env.MYVIETNAM_ADMIN_PASS || '';
const PORT = Number(process.env.PORT || process.env.MYVIETNAM_PORT || 8788);
const HOST = process.env.HOST || process.env.MYVIETNAM_HOST || '0.0.0.0';
const SITE_URL = process.env.MYVIETNAM_SITE_URL || ('http://' + HOST + ':' + PORT);
const TOKEN_TTL = 8 * 60 * 60 * 1000;
const AI_PROVIDER = (process.env.MYVIETNAM_AI_PROVIDER || 'auto').toLowerCase();
const AI_KEY = process.env.MYVIETNAM_AI_KEY || '';
const AI_BASE = (process.env.MYVIETNAM_AI_BASE || 'https://api.openai.com/v1').replace(/\/$/, '');
const AI_MODEL = process.env.MYVIETNAM_AI_MODEL || 'gpt-4o-mini';
const OLLAMA_URL = (process.env.MYVIETNAM_OLLAMA_URL || 'http://127.0.0.1:11434').replace(/\/$/, '');
const OLLAMA_MODEL = process.env.MYVIETNAM_OLLAMA_MODEL || 'llama3';

if (!PASSCODE) {
  console.error('FATAL: thiếu MYVIETNAM_ADMIN_PASS. Đặt mật khẩu quản trị trong .env hoặc biến môi trường hosting.');
  process.exit(1);
}
try {
  fs.mkdirSync(DATA_ROOT, { recursive: true });
  fs.accessSync(DATA_ROOT, fs.constants.W_OK);
} catch (e) {
  console.error('FATAL: vùng dữ liệu không ghi được: ' + DATA_ROOT + '. Kiểm tra MYVIETNAM_DATA_DIR và quyền thư mục.');
  process.exit(1);
}

const UNIT_IDS = new Set();
const UNIT_LIST = [];
const UNIT_NAME = new Map();
try {
  JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'units.json'), 'utf8')).forEach((u) => {
    if (!u || !u.id) return;
    UNIT_IDS.add(String(u.id));
    UNIT_LIST.push({ id: String(u.id), name: String(u.name || u.id), no: u.no || '' });
    UNIT_NAME.set(String(u.id), String(u.name || u.id));
  });
} catch (e) {}

const sessions = new Map();
const loginHits = new Map();
const userLoginHits = new Map();
const registerHits = new Map();
const contributeHits = new Map();
const aiHits = new Map();
const reviewHits = new Map();
const partnerHits = new Map();
let AI_INDEX = null;
const gzCache = new Map();
const TEXT_EXT = /\.(html|css|js|json|svg|webmanifest|txt)$/i;
const WIKI_CACHE = new Map();
const wikiHits = new Map();

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.wav': 'audio/wav',
  '.aac': 'audio/aac', '.webm': 'video/webm',
  '.pdf': 'application/pdf', '.woff2': 'font/woff2'
};

function securityHeaders() {
  return {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(self), camera=(), microphone=()',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob: https://*.wikimedia.org https://upload.wikimedia.org https://commons.wikimedia.org",
      "media-src 'self' data: blob:",
      "connect-src 'self' https://vi.wikipedia.org https://en.wikipedia.org https://commons.wikimedia.org",
      "frame-ancestors 'self'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join('; ')
  };
}

function json(res, code, body) {
  const data = JSON.stringify(body);
  res.writeHead(code, Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  }, securityHeaders()));
  res.end(data);
}

function serveMedia(req, res, abs, mime) {
  let stat;
  try { stat = fs.statSync(abs); } catch (e) { json(res, 404, { error: 'not-found' }); return; }
  const range = req.headers.range || '';
  const headers = Object.assign({
    'Content-Type': mime || 'application/octet-stream',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=3600'
  }, securityHeaders());
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (!m) { res.writeHead(416, Object.assign({ 'Content-Range': 'bytes */' + stat.size }, headers)); res.end(); return; }
    let start = m[1] === '' ? 0 : Number(m[1]);
    let end = m[2] === '' ? stat.size - 1 : Number(m[2]);
    if (isNaN(start) || isNaN(end) || start > end || start >= stat.size) {
      res.writeHead(416, Object.assign({ 'Content-Range': 'bytes */' + stat.size }, headers)); res.end(); return;
    }
    end = Math.min(end, stat.size - 1);
    headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + stat.size;
    headers['Content-Length'] = end - start + 1;
    res.writeHead(206, headers);
    if (req.method === 'HEAD') { res.end(); return; }
    fs.createReadStream(abs, { start, end }).pipe(res);
    return;
  }
  headers['Content-Length'] = stat.size;
  res.writeHead(200, headers);
  if (req.method === 'HEAD') { res.end(); return; }
  fs.createReadStream(abs).pipe(res);
}

function ensureStore() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ version: 3, updatedAt: new Date().toISOString(), posts: [] }, null, 2));
  }
}

function readStore() {
  ensureStore();
  try {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (!Array.isArray(data.posts)) data.posts = [];
    return data;
  } catch (e) {
    return { version: 3, updatedAt: new Date().toISOString(), posts: [] };
  }
}

function writeStore(store) {
  ensureStore();
  store.updatedAt = new Date().toISOString();
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(store, null, 2));
  if (fs.existsSync(DATA_FILE)) fs.copyFileSync(DATA_FILE, BACKUP_FILE);
  fs.renameSync(tmp, DATA_FILE);
  AI_INDEX = null; // bài mới/duyệt bài phải vào context AI ngay
  return store;
}

function readReviews() {
  fs.mkdirSync(REVIEW_DIR, { recursive: true });
  if (!fs.existsSync(REVIEW_FILE)) fs.writeFileSync(REVIEW_FILE, JSON.stringify({ version: 1, items: [] }, null, 2));
  try {
    const d = JSON.parse(fs.readFileSync(REVIEW_FILE, 'utf8'));
    if (!Array.isArray(d.items)) d.items = [];
    return d;
  } catch (e) { return { version: 1, items: [] }; }
}
function writeReviews(d) {
  fs.mkdirSync(REVIEW_DIR, { recursive: true });
  const tmp = REVIEW_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(d, null, 2));
  if (fs.existsSync(REVIEW_FILE)) fs.copyFileSync(REVIEW_FILE, REVIEW_BACKUP);
  fs.renameSync(tmp, REVIEW_FILE);
  return d;
}

function ensureSite() {
  fs.mkdirSync(SITE_DIR, { recursive: true });
}
function readBackground() {
  ensureSite();
  try {
    const d = JSON.parse(fs.readFileSync(SITE_FILE, 'utf8'));
    if (!d || !d.file) return null;
    if (!fs.existsSync(path.join(SITE_DIR, d.file))) return null;
    return d;
  } catch (e) { return null; }
}
function writeBackground(d) {
  ensureSite();
  const tmp = SITE_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(d, null, 2));
  fs.renameSync(tmp, SITE_FILE);
  return d;
}
function backgroundPublic() {
  const d = readBackground();
  return d
    ? { isCustom: true, src: '/media/site/' + d.file, updatedAt: d.updatedAt, size: d.size || 0 }
    : { isCustom: false, src: DEFAULT_BACKGROUND, updatedAt: null, size: 0 };
}

/* Wikipedia tra cứu (API chính thức, có ghi nguồn). Chỉ trả về phần tóm tắt,
   ảnh đại diện và URL bài gốc — không tự bịa giá vé/giờ mở cửa. */
function wikiCacheGet(key) {
  const hit = WIKI_CACHE.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > 30 * 60 * 1000) { WIKI_CACHE.delete(key); return null; }
  return hit.data;
}
function wikiCacheSet(key, data) {
  if (WIKI_CACHE.size > 120) WIKI_CACHE.clear();
  WIKI_CACHE.set(key, { at: Date.now(), data });
}
async function wikiSearch(q, lang) {
  const l = lang === 'en' ? 'en' : 'vi';
  const key = l + ':' + q.toLowerCase();
  const cached = wikiCacheGet(key);
  if (cached) return cached;
  const api = new URL('https://' + l + '.wikipedia.org/w/api.php');
  api.search = new URLSearchParams({
    action: 'query', format: 'json', origin: '*', redirects: '1',
    generator: 'search', gsrsearch: q, gsrlimit: '6', gsrnamespace: '0',
    prop: 'extracts|pageimages|description|info',
    exintro: '1', explaintext: '1', exchars: '1600',
    piprop: 'thumbnail', pithumbsize: '520', inprop: 'url'
  }).toString();
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(api.toString(), {
      signal: ctl.signal,
      headers: {
        'User-Agent': 'MyVIETNAM/3.6 (travel guide; contact: site owner)',
        'Accept': 'application/json'
      }
    });
    if (!r.ok) throw new Error('wiki-http-' + r.status);
    const j = await r.json();
    const pages = (j.query && j.query.pages) || {};
    const items = Object.keys(pages).map((id) => {
      const p = pages[id];
      return {
        id: String(p.pageid || id),
        index: p.index || 0,
        title: String(p.title || ''),
        description: String(p.description || '').slice(0, 220),
        extract: String(p.extract || '').replace(/\s+/g, ' ').trim().slice(0, 1400),
        thumbnail: (p.thumbnail && p.thumbnail.source) || '',
        url: String(p.fullurl || ('https://' + l + '.wikipedia.org/wiki/' + encodeURIComponent(p.title || ''))),
        lang: l
      };
    }).sort((a, b) => a.index - b.index);
    const data = { ok: true, query: q, lang: l, fetchedAt: new Date().toISOString(), items };
    wikiCacheSet(key, data);
    return data;
  } finally { clearTimeout(timer); }
}

/* Sau reverse proxy (Render/Railway/Fly/nginx), socket IP là IP nội bộ của proxy.
   Chỉ tin X-Forwarded-For khi hosting đặt MYVIETNAM_TRUST_PROXY=1. */
const TRUST_PROXY = /^(1|true|yes|on)$/i.test(process.env.MYVIETNAM_TRUST_PROXY || '');
function clientIp(req) {
  if (TRUST_PROXY) {
    const xff = req.headers['x-forwarded-for'];
    if (xff) return String(xff).split(',')[0].trim().slice(0, 80) || 'unknown';
  }
  return req.socket.remoteAddress || 'unknown';
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(new Error('body-too-large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch (e) { reject(new Error('invalid-json')); }
    });
    req.on('error', reject);
  });
}

function newSession(data) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, Object.assign({ exp: Date.now() + TOKEN_TTL }, data || {}));
  return token;
}
function sessionOf(req) {
  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (!token) return null;
  const s = sessions.get(token);
  if (!s || s.exp < Date.now()) { if (s) sessions.delete(token); return null; }
  return Object.assign({ token }, s);
}
function auth(req, res, roles) {
  const s = sessionOf(req);
  if (!s) { json(res, 401, { error: 'unauthorized' }); return null; }
  if (!s.passcode) {
    const u = UserStore.findById(s.uid);
    if (!u || u.status !== 'active') { json(res, 401, { error: 'unauthorized' }); return null; }
    s.role = u.role; s.name = u.name; s.email = u.email;
  }
  const allowed = roles || ['admin', 'editor'];
  if (!allowed.includes(s.role)) { json(res, 403, { error: 'forbidden' }); return null; }
  return s;
}
function authUser(req, res) {
  const s = sessionOf(req);
  if (!s) { json(res, 401, { error: 'unauthorized' }); return null; }
  if (!s.passcode) {
    const u = UserStore.findById(s.uid);
    if (!u || u.status !== 'active') { json(res, 401, { error: 'unauthorized' }); return null; }
    s.role = u.role; s.name = u.name; s.email = u.email;
  }
  return s;
}
function optionalAuth(req) {
  const s = sessionOf(req);
  if (!s || s.passcode) return s;
  const u = UserStore.findById(s.uid);
  if (!u || u.status !== 'active') return null;
  s.role = u.role; s.name = u.name; s.email = u.email;
  return s;
}
function sessionUser(s) {
  if (!s) return null;
  if (s.passcode) return { id: 'admin-passcode', name: s.name || 'Quản trị', email: '', role: 'admin', status: 'active' };
  const u = UserStore.findById(s.uid);
  if (!u || u.status !== 'active') return null;
  return UserStore.publicUser(u);
}
function loginAllowed(ip) {
  const now = Date.now();
  const row = loginHits.get(ip) || { count: 0, reset: now + 60000 };
  if (now > row.reset) { row.count = 0; row.reset = now + 60000; }
  row.count++;
  loginHits.set(ip, row);
  return row.count <= 8;
}
function userLoginAllowed(ip) {
  const now = Date.now();
  const row = userLoginHits.get(ip) || { count: 0, reset: now + 60000 };
  if (now > row.reset) { row.count = 0; row.reset = now + 60000; }
  row.count++;
  userLoginHits.set(ip, row);
  return row.count <= 10;
}
function registerAllowed(ip) {
  const now = Date.now();
  const row = registerHits.get(ip) || { count: 0, reset: now + 3600000 };
  if (now > row.reset) { row.count = 0; row.reset = now + 3600000; }
  row.count++;
  registerHits.set(ip, row);
  return row.count <= 5;
}
function safeStatic(urlPath) {
  let clean;
  try { clean = decodeURIComponent(urlPath.split('?')[0]); } catch (e) { return null; }
  clean = clean.replace(/\\/g, '/');
  if (clean === '/') return path.join(ROOT, 'index.html');
  /* Ảnh cẩm nang DOCX nằm trên vùng dữ liệu bền vững (có thể là volume riêng). */
  if (clean.startsWith('/data/review-queue/docx-images/')) {
    if (!/\.(jpe?g|png|webp|avif)$/i.test(clean)) return null;
    const base = path.join(DATA_ROOT, 'review-queue', 'docx-images');
    const absImg = path.normalize(path.join(ROOT, clean.replace(/^\/data\//, 'data/')));
    const absVol = path.normalize(path.join(DATA_ROOT, clean.replace(/^\/data\/review-queue\/docx-images\//, 'review-queue/docx-images/')));
    if (absVol.startsWith(base + path.sep)) return absVol;
    return absImg.startsWith(base + path.sep) ? absImg : null;
  }
  const abs = path.normalize(path.join(ROOT, clean));
  if (!abs.startsWith(ROOT + path.sep)) return null;
  const rel = '/' + path.relative(ROOT, abs).replace(/\\/g, '/');
  const publicFiles = new Set([
    '/index.html', '/partner.html', '/manifest.webmanifest',
    '/hello-vietnam.mp3', '/nhac-mien-bac.mp3', '/nhac-mien-nam.mp3', '/nhac-mien-trung.mp3',
    '/favicon.ico', '/robots.txt'
  ]);
  const publicDirs = ['/css/', '/js/', '/img/', '/video/', '/admin/'];
  if (publicFiles.has(rel)) return abs;
  if (publicDirs.some((p) => rel.startsWith(p))) return abs;
  return null;
}


/* ------------------------------------------------------------------ AI */
function stripDiacritics(str) {
  return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
}
function loadAiIndex() {
  if (AI_INDEX) return AI_INDEX;
  const docs = [];
  const units = [];
  try {
    const unitFile = path.join(ROOT, 'tools', 'units.json');
    if (fs.existsSync(unitFile)) JSON.parse(fs.readFileSync(unitFile, 'utf8')).forEach((u) => units.push(u));
  } catch (e) {}
  const rawDir = path.join(ROOT, 'tools', 'rich-raw');
  if (fs.existsSync(rawDir)) {
    fs.readdirSync(rawDir).filter((f) => f.endsWith('.json')).forEach((f) => {
      try {
        const g = JSON.parse(fs.readFileSync(path.join(rawDir, f), 'utf8'));
        const unitName = g.unitName || f.replace('.json', '');
        const push = (type, arr) => (arr || []).forEach((x) => {
          const fields = x.fields || {};
          const detail = [x.tagline, x.address, x.description, fields['Địa chỉ'], fields['Giờ mở cửa'], fields['Giá vé tham khảo'], fields['Chi phí tham khảo'], fields['Thời gian đẹp nhất']]
            .filter(Boolean).join(' ').replace(/\s+/g, ' ').slice(0, 900);
          if (!x.name) return;
          docs.push({
            type, name: String(x.name), unit: g.unitId || f.replace('.json', ''), unitName,
            text: detail, hours: x.openingHours || '', price: x.price || '',
            source: (x.source && x.source.title) || 'Cẩm nang DOCX', index: x.index || ''
          });
        });
        push('điểm đến', g.destinations); push('quán ăn', g.restaurants); push('đặc sản', g.foods);
        push('lưu trú', g.accommodations); push('cửa hàng', g.shops); push('chợ', g.markets); push('lịch trình', g.itineraries);
      } catch (e) {}
    });
  }
  // Dữ liệu legacy 34 đơn vị + 322 hồ sơ địa danh: để AI biết toàn bộ website,
  // không chỉ 3 địa phương có cẩm nang DOCX.
  try {
    const sb = { window: {}, console: console };
    sb.window.window = sb.window;
    const ctx = vm.createContext(sb);
    ['js/map-data.js', 'js/data-core.js', 'js/data-more.js', 'js/data-34.js', 'js/data-34b.js', 'js/data-34c.js', 'js/data-34d.js'].forEach((rel) => {
      const fp = path.join(ROOT, rel);
      if (fs.existsSync(fp)) vm.runInContext(fs.readFileSync(fp, 'utf8'), ctx, { filename: rel });
    });
    const W = sb.window;
    const unitsMap = W.UNITS || {};
    Object.keys(unitsMap).forEach((k) => {
      const u = unitsMap[k];
      docs.push({
        type: 'đơn vị', name: u.name, unit: k, unitName: u.name,
        text: [u.intro, u.bestTime, u.tips, (u.highlights || []).map((h) => h[0] + ': ' + h[1]).join(' '), (u.foods || []).join(', ')].filter(Boolean).join(' ').slice(0, 900),
        source: 'Cẩm nang 34 đơn vị hành chính', index: u.no || ''
      });
      (u.highlights || []).forEach((h) => {
        if (h && h[0]) docs.push({ type: 'địa danh', name: h[0], unit: k, unitName: u.name, text: h[1] || '', source: 'Cẩm nang 34 đơn vị hành chính', index: u.no || '' });
      });
      (u.checkins || []).forEach((c) => {
        if (c) docs.push({ type: 'điểm check-in', name: c, unit: k, unitName: u.name, text: '', source: 'Cẩm nang 34 đơn vị hành chính', index: u.no || '' });
      });
    });
    const provs = W.PROVINCES || {};
    const unitOf = W.UNIT_OF || {};
    Object.keys(provs).forEach((pid) => {
      const p = provs[pid];
      const unitKey = unitOf[pid] || '';
      const unitName = (unitsMap[unitKey] && unitsMap[unitKey].name) || p.name || '';
      (p.destinations || []).forEach((d) => {
        if (!d || !d.name) return;
        docs.push({
          type: 'địa danh', name: d.name, unit: unitKey, unitName,
          text: [d.story, d.open, d.ticket, d.duration, d.dress].filter(Boolean).join(' ').slice(0, 700),
          source: 'Hồ sơ địa danh (lớp dữ liệu cũ)', index: ''
        });
      });
    });
  } catch (e) {}
  try {
    readStore().posts.filter((post) => post.status === 'published').forEach((post) => docs.push({
      type: 'bài viết', name: post.title, unit: post.unitId || '', unitName: post.unitId || '',
      text: [post.summary, post.body, post.sourceTitle].filter(Boolean).join(' ').slice(0, 900),
      source: post.sourceTitle || 'CMS', index: post.id
    }));
  } catch (e) {}
  AI_INDEX = { docs, units };
  return AI_INDEX;
}
function retrieve(message, limit) {
  const idx = loadAiIndex();
  const q = stripDiacritics(message);
  const words = q.split(' ').filter((w) => w.length > 1);
  const namedUnits = idx.docs.filter((d) => stripDiacritics(d.name) === q || (stripDiacritics(d.name).length > 5 && q.includes(stripDiacritics(d.name)))).map((d) => d.unit);
  const unitHits = idx.units.filter((u) => q.includes(stripDiacritics(u.name)) || q.includes(stripDiacritics(u.id)) || namedUnits.indexOf(u.id) >= 0);
  const pool = unitHits.length
    ? idx.docs.filter((d) => unitHits.some((u) => d.unit === u.id || stripDiacritics(d.unitName) === stripDiacritics(u.name)))
    : idx.docs;
  const wantsFood = /mon an|dac san|quan an|an gi|food|eat|am thuc/.test(q);
  const scored = pool.map((d) => {
    const name = stripDiacritics(d.name);
    const text = stripDiacritics(d.text + ' ' + d.unitName + ' ' + d.unit);
    let score = 0;
    if (name === q) score += 20;
    else if (q.length > 3 && (name.includes(q) || q.includes(name))) score += 9;
    words.forEach((w) => { if (name.includes(w)) score += 3; if (text.includes(w)) score += 0.6; });
    if (q.includes(stripDiacritics(d.unitName))) score += 4;
    if (wantsFood && (d.type === 'đặc sản' || d.type === 'quán ăn')) score += 5;
    return { d, score };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  const seen = new Set();
  const out = [];
  for (const x of scored) {
    const k = stripDiacritics(x.d.name);
    if (seen.has(k)) continue;
    seen.add(k); out.push(x.d);
    if (out.length >= (limit || 12)) break;
  }
  return out;
}
function aiContext(message) {
  const idx = loadAiIndex();
  const picked = retrieve(message, 6);
  const unitList = idx.units.map((u) => u.name).join(', ');
  const lines = picked.map((d) => `- [${d.type}] ${d.name} (${d.unitName})${d.hours ? ' · Giờ: ' + d.hours : ''}${d.price ? ' · Giá: ' + d.price : ''} · Nguồn: ${d.source}${d.text ? ' · ' + d.text.slice(0, 260) : ''}`);
  return {
    units: unitList,
    text: lines.join('\n') || '(không tìm thấy bản ghi khớp)',
    sources: picked.map((d) => ({ name: d.name, type: d.type, unit: d.unitName }))
  };
}
async function callOpenAi(messages) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 30000);
  try {
    const r = await fetch(AI_BASE + '/chat/completions', {
      method: 'POST', signal: ctl.signal,
      headers: {
        'Content-Type': 'application/json', Authorization: 'Bearer ' + AI_KEY,
        'HTTP-Referer': SITE_URL,
        'X-Title': 'My VIETNAM'
      },
      body: JSON.stringify({ model: AI_MODEL, messages, temperature: 0.2, max_tokens: 550 })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || ('AI HTTP ' + r.status));
    const content = j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (!content) throw new Error('AI trả về rỗng');
    return { answer: content, provider: 'openai-compatible', model: AI_MODEL };
  } finally { clearTimeout(timer); }
}
async function callOllama(messages) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 90000);
  try {
    const r = await fetch(OLLAMA_URL + '/api/chat', {
      method: 'POST', signal: ctl.signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: OLLAMA_MODEL, messages, stream: false, keep_alive: '30m', options: { temperature: 0.2, num_predict: 300, num_ctx: 4096 } })
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && (j.error.message || j.error)) || ('Ollama HTTP ' + r.status));
    const content = (j.message && j.message.content) || j.response;
    if (!content) throw new Error('Ollama trả về rỗng');
    return { answer: content, provider: 'ollama', model: OLLAMA_MODEL };
  } finally { clearTimeout(timer); }
}
function aiConfigured() {
  if (AI_PROVIDER === 'ollama') return true;
  if (AI_PROVIDER === 'openai') return !!AI_KEY;
  return !!AI_KEY || AI_PROVIDER === 'auto';
}

const server = http.createServer(async (req, res) => {
  const url = req.url || '/';
  const pathname = url.split('?')[0];

  try {
    if (pathname === '/api/login' && req.method === 'POST') {
      const ip = clientIp(req);
      if (!loginAllowed(ip)) return json(res, 429, { error: 'too-many-attempts' });
      const body = await readBody(req, 4096);
      const given = Buffer.from(String(body.passcode || ''));
      const expected = Buffer.from(PASSCODE);
      const ok = given.length === expected.length && crypto.timingSafeEqual(given, expected);
      if (!ok) return json(res, 401, { error: 'wrong-passcode' });
      const token = newSession({ role: 'admin', passcode: true, name: 'Quản trị' });
      return json(res, 200, { token, expiresIn: TOKEN_TTL, role: 'admin', user: { name: 'Quản trị', role: 'admin' } });
    }

    /* ---------------------------------------------------------- user auth */
    if (pathname === '/api/auth/register' && req.method === 'POST') {
      const ip = clientIp(req);
      if (!registerAllowed(ip)) return json(res, 429, { error: 'too-many-registrations' });
      const body = await readBody(req, 16 * 1024);
      let user;
      try {
        user = UserStore.create({ name: body.name, email: body.email, password: body.password, role: 'user' });
      } catch (e) {
        const code = e.message === 'email-exists' || e.message === 'email-invalid' || e.message === 'password-too-short' || e.message === 'name-required'
          ? e.message : 'register-failed';
        return json(res, 400, { error: code });
      }
      const token = newSession({ uid: user.id, role: user.role, name: user.name, email: user.email });
      Notifications.add('user', 'Người dùng mới', user.name + ' · ' + user.email, { userId: user.id });
      return json(res, 200, { ok: true, token, expiresIn: TOKEN_TTL, user });
    }

    if (pathname === '/api/auth/login' && req.method === 'POST') {
      const ip = clientIp(req);
      if (!userLoginAllowed(ip)) return json(res, 429, { error: 'too-many-attempts' });
      const body = await readBody(req, 8192);
      const user = UserStore.verify(body.email, body.password);
      if (!user) return json(res, 401, { error: 'wrong-credentials' });
      if (user.status !== 'active') return json(res, 403, { error: 'account-banned' });
      const token = newSession({ uid: user.id, role: user.role, name: user.name, email: user.email });
      return json(res, 200, { ok: true, token, expiresIn: TOKEN_TTL, user });
    }

    if (pathname === '/api/auth/me' && req.method === 'GET') {
      const s = authUser(req, res);
      if (!s) return;
      const user = sessionUser(s);
      if (!user) return json(res, 401, { error: 'session-user-missing' });
      return json(res, 200, { ok: true, user });
    }

    if (pathname === '/api/auth/logout' && req.method === 'POST') {
      const s = sessionOf(req);
      if (s) sessions.delete(s.token);
      return json(res, 200, { ok: true });
    }

    if (pathname === '/api/me/visits' && req.method === 'GET') {
      const s = authUser(req, res);
      if (!s) return;
      const user = sessionUser(s);
      if (!user) return json(res, 401, { error: 'session-user-missing' });
      return json(res, 200, { ok: true, items: UserStore.getVisits(user.id) });
    }

    if (pathname === '/api/me/visits' && req.method === 'POST') {
      const s = authUser(req, res);
      if (!s) return;
      const user = sessionUser(s);
      if (!user) return json(res, 401, { error: 'session-user-missing' });
      const body = await readBody(req, 4 * 1024 * 1024);
      const rec = UserStore.saveVisit(user.id, String(body.unitId || ''), body.record || {});
      return json(res, rec ? 200 : 400, rec ? { ok: true, item: rec } : { error: 'invalid-visit' });
    }

    /* Nhạc theo tỉnh — công khai để trình phát tải danh sách. */
    if (pathname === '/api/music' && req.method === 'GET') {
      return json(res, 200, MusicStore.publicView(MusicStore.read()));
    }

    if (pathname === '/api/site/background' && req.method === 'GET') {
      return json(res, 200, backgroundPublic());
    }

    /* Wikipedia: tra cứu công khai, giới hạn nhẹ và cache 30 phút. */
    if (pathname === '/api/wiki' && req.method === 'GET') {
      const ip = clientIp(req);
      const now = Date.now();
      const row = wikiHits.get(ip) || { count: 0, reset: now + 3600000 };
      if (now > row.reset) { row.count = 0; row.reset = now + 3600000; }
      row.count++;
      wikiHits.set(ip, row);
      if (row.count > 60) return json(res, 429, { error: 'too-many-wiki-requests' });
      const q = String(new URL(url, 'http://x').searchParams.get('q') || '').trim().slice(0, 120);
      if (q.length < 2) return json(res, 400, { error: 'query-too-short' });
      try {
        const data = await wikiSearch(q, new URL(url, 'http://x').searchParams.get('lang'));
        return json(res, 200, data);
      } catch (e) {
        return json(res, 502, { error: 'wiki-unavailable', detail: String(e.message || e).slice(0, 120) });
      }
    }

    if (pathname === '/api/admin/background' && req.method === 'GET') {
      if (!auth(req, res, ['admin'])) return;
      return json(res, 200, Object.assign({ ok: true, defaultSrc: DEFAULT_BACKGROUND }, backgroundPublic()));
    }

    if (pathname === '/api/admin/background' && req.method === 'POST') {
      if (!auth(req, res, ['admin'])) return;
      const body = await readBody(req, 100 * 1024 * 1024);
      const mime = String(body.mime || '').toLowerCase();
      const ext = mime === 'video/mp4' ? '.mp4' : mime === 'video/webm' ? '.webm' : '';
      if (!ext) return json(res, 400, { error: 'video-type-not-allowed' });
      const raw = String(body.data || '').replace(/^data:[^;]+;base64,/, '');
      const buf = Buffer.from(raw, 'base64');
      if (!buf.length) return json(res, 400, { error: 'video-required' });
      if (buf.length > 60 * 1024 * 1024) return json(res, 400, { error: 'video-too-large' });
      ensureSite();
      const file = 'background-' + Date.now().toString(36) + ext;
      fs.writeFileSync(path.join(SITE_DIR, file), buf);
      const old = readBackground();
      const rec = {
        file, mime, size: buf.length,
        originalName: String(body.filename || 'background' + ext).slice(0, 160),
        updatedAt: new Date().toISOString()
      };
      writeBackground(rec);
      if (old && old.file) { try { fs.unlinkSync(path.join(SITE_DIR, old.file)); } catch (e) {} }
      return json(res, 200, Object.assign({ ok: true }, backgroundPublic()));
    }

    if (pathname === '/api/admin/background' && req.method === 'DELETE') {
      if (!auth(req, res, ['admin'])) return;
      const old = readBackground();
      if (old && old.file) { try { fs.unlinkSync(path.join(SITE_DIR, old.file)); } catch (e) {} }
      try { if (fs.existsSync(SITE_FILE)) fs.unlinkSync(SITE_FILE); } catch (e) {}
      return json(res, 200, Object.assign({ ok: true }, backgroundPublic()));
    }

    if (pathname === '/api/content' && req.method === 'GET') {
      const store = readStore();
      const all = url.includes('all=1');
      if (all) { if (!auth(req, res)) return; return json(res, 200, store); }
      return json(res, 200, { version: store.version, updatedAt: store.updatedAt, posts: store.posts.filter((p) => p.status === 'published') });
    }

    if (pathname === '/api/posts' && req.method === 'POST') {
      if (!auth(req, res)) return;
      const body = await readBody(req, 2 * 1024 * 1024);
      const post = body.post || {};
      if (!post.id) post.id = 'post-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
      if (!post.section || !post.title) return json(res, 400, { error: 'section-and-title-required' });
      if (post.status === 'published') post.verificationStatus = post.verificationStatus || 'needs-review';
      const now = new Date().toISOString();
      post.updatedAt = now;
      post.updatedBy = post.updatedBy || 'admin';
      const store = readStore();
      const i = store.posts.findIndex((p) => p.id === post.id);
      if (i >= 0) store.posts[i] = Object.assign({}, store.posts[i], post);
      else { post.createdAt = post.createdAt || now; store.posts.unshift(post); }
      writeStore(store);
      return json(res, 200, { ok: true, post });
    }

    if (pathname.startsWith('/api/posts/') && req.method === 'DELETE') {
      if (!auth(req, res)) return;
      const id = decodeURIComponent(pathname.slice('/api/posts/'.length));
      const store = readStore();
      const before = store.posts.length;
      store.posts = store.posts.filter((p) => p.id !== id);
      writeStore(store);
      return json(res, 200, { ok: true, removed: before - store.posts.length });
    }

    if (pathname === '/api/import' && req.method === 'POST') {
      if (!auth(req, res, ['admin'])) return;
      const body = await readBody(req, 4 * 1024 * 1024);
      if (!body || !Array.isArray(body.posts)) return json(res, 400, { error: 'posts-required' });
      const store = { version: 3, updatedAt: new Date().toISOString(), posts: body.posts };
      writeStore(store);
      return json(res, 200, { ok: true, count: store.posts.length });
    }

    if (pathname === '/api/export' && req.method === 'GET') {
      if (!auth(req, res)) return;
      return json(res, 200, readStore());
    }

    /* -------------------------------------------------------- admin tools */
    if (pathname === '/api/admin/overview' && req.method === 'GET') {
      const s = auth(req, res);
      if (!s) return;
      const partners = PartnerStore.read().items;
      const users = UserStore.list();
      const reviews = readReviews().items;
      return json(res, 200, {
        ok: true,
        counts: {
          partnersPending: partners.filter((p) => p.status === 'pending').length,
          partners: partners.length,
          users: users.length,
          usersNew: users.filter((u) => Date.now() - new Date(u.createdAt).getTime() < 7 * 86400000).length,
          reviews: reviews.length,
          posts: readStore().posts.length,
          unread: Notifications.unreadCount()
        },
        notifications: Notifications.list({ unread: true, limit: 8 })
      });
    }

    if (pathname === '/api/admin/users' && req.method === 'GET') {
      if (!auth(req, res, ['admin'])) return;
      return json(res, 200, { ok: true, items: UserStore.list() });
    }

    /* Admin xem check-in của người dùng theo từng nơi (chỉ admin). */
    if (pathname === '/api/admin/visits' && req.method === 'GET') {
      if (!auth(req, res, ['admin'])) return;
      const params = new URL(url, 'http://x').searchParams;
      const unitFilter = String(params.get('unit') || '').trim();
      const q = String(params.get('q') || '').trim().toLowerCase();
      const users = UserStore.list();
      const items = [];
      users.forEach((u) => {
        const rec = UserStore.getVisits(u.id);
        Object.keys(rec).forEach((unitId) => {
          const v = rec[unitId] || {};
          if (unitFilter && unitId !== unitFilter) return;
          const name = UNIT_NAME.get(unitId) || unitId;
          if (q && ![u.name, u.email, name, unitId, v.note, v.date].filter(Boolean).join(' ').toLowerCase().includes(q)) return;
          const photo = String(v.photo || '');
          items.push({
            userId: u.id, userName: u.name, userEmail: u.email, userStatus: u.status,
            unitId, unitName: name, date: v.date || '', note: v.note || '', method: v.method || 'manual',
            at: v.at || null, updatedAt: v.updatedAt || '',
            photo: photo && photo.length < 240000 ? photo : '',
            hasPhoto: !!photo
          });
        });
      });
      items.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
      const byUnit = {};
      items.forEach((i) => { byUnit[i.unitId] = (byUnit[i.unitId] || 0) + 1; });
      return json(res, 200, {
        ok: true, count: items.length,
        usersWithVisits: new Set(items.map((i) => i.userId)).size,
        byUnit, units: UNIT_LIST, items: items.slice(0, 500)
      });
    }

    if (pathname === '/api/admin/users' && req.method === 'POST') {
      if (!auth(req, res, ['admin'])) return;
      const body = await readBody(req, 16 * 1024);
      try {
        const user = UserStore.create({ name: body.name, email: body.email, password: body.password, role: body.role });
        Notifications.add('user', 'Tài khoản mới', user.name + ' · ' + user.role, { userId: user.id });
        return json(res, 200, { ok: true, user });
      } catch (e) {
        return json(res, 400, { error: e.message || 'create-failed' });
      }
    }

    if (pathname.startsWith('/api/admin/users/') && (req.method === 'PATCH' || req.method === 'DELETE')) {
      if (!auth(req, res, ['admin'])) return;
      const id = decodeURIComponent(pathname.slice('/api/admin/users/'.length));
      const target = UserStore.findById(id);
      if (!target) return json(res, 404, { error: 'not-found' });
      if (req.method === 'PATCH') {
        const body = await readBody(req, 16 * 1024);
        if (target.role === 'admin' && ((body.role && body.role !== 'admin') || body.status === 'banned') && UserStore.countAdmins() <= 1) {
          return json(res, 400, { error: 'last-admin' });
        }
        try {
          const user = UserStore.update(id, body);
          return json(res, 200, { ok: true, user });
        } catch (e) { return json(res, 400, { error: e.message || 'update-failed' }); }
      }
      if (target.role === 'admin' && UserStore.countAdmins() <= 1) return json(res, 400, { error: 'last-admin' });
      return json(res, 200, { ok: true, removed: UserStore.remove(id) });
    }

    if (pathname === '/api/admin/notifications' && req.method === 'GET') {
      if (!auth(req, res)) return;
      const qs = new URL(url, 'http://x').searchParams;
      return json(res, 200, {
        ok: true,
        unread: Notifications.unreadCount(),
        items: Notifications.list({ unread: qs.get('unread') === '1', limit: Number(qs.get('limit') || 50) })
      });
    }

    if (pathname === '/api/admin/notifications' && req.method === 'POST') {
      if (!auth(req, res)) return;
      const body = await readBody(req, 4096);
      return json(res, 200, { ok: true, unread: Notifications.markRead(body.ids || 'all') });
    }

    if (pathname === '/api/admin/units' && req.method === 'GET') {
      if (!auth(req, res)) return;
      return json(res, 200, { ok: true, items: UNIT_LIST });
    }

    if (pathname === '/api/admin/music' && req.method === 'GET') {
      if (!auth(req, res)) return;
      const d = MusicStore.read();
      return json(res, 200, { ok: true, units: d.units || {}, unitList: UNIT_LIST });
    }

    if (pathname === '/api/admin/music' && req.method === 'POST') {
      if (!auth(req, res)) return;
      const body = await readBody(req, 16 * 1024 * 1024);
      const unitId = String(body.unitId || '');
      if (!UNIT_IDS.has(unitId)) return json(res, 400, { error: 'unit-invalid' });
      try {
        const track = MusicStore.add(unitId, body);
        return json(res, 200, { ok: true, track, units: MusicStore.read().units });
      } catch (e) { return json(res, 400, { error: e.message || 'music-failed' }); }
    }

    if (pathname.startsWith('/api/admin/music/') && req.method === 'DELETE') {
      if (!auth(req, res)) return;
      const rest = pathname.slice('/api/admin/music/'.length).split('/');
      const unitId = decodeURIComponent(rest[0] || '');
      const trackId = decodeURIComponent(rest[1] || '');
      return json(res, 200, { ok: true, removed: MusicStore.remove(unitId, trackId), units: MusicStore.read().units });
    }

    if (pathname === '/api/posts/bulk' && req.method === 'POST') {
      if (!auth(req, res)) return;
      const body = await readBody(req, 6 * 1024 * 1024);
      if (!Array.isArray(body.posts)) return json(res, 400, { error: 'posts-required' });
      const store = readStore();
      const now = new Date().toISOString();
      let count = 0;
      body.posts.slice(0, 1000).forEach((raw) => {
        const title = String(raw.title || '').trim().slice(0, 200);
        const text = String(raw.body || '').trim().slice(0, 20000);
        if (!title || !text) return;
        const post = {
          id: raw.id || 'post-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8),
          section: String(raw.section || 'destinations').slice(0, 40),
          unitId: String(raw.unitId || '').slice(0, 40),
          title,
          summary: String(raw.summary || '').slice(0, 400),
          body: text,
          sourceTitle: String(raw.sourceTitle || '').slice(0, 200),
          sourceUrl: String(raw.sourceUrl || '').slice(0, 800),
          checkedAt: String(raw.checkedAt || '').slice(0, 20),
          checkedBy: String(raw.checkedBy || '').slice(0, 80),
          status: body.publish === false ? 'draft' : 'published',
          verificationStatus: 'needs-review',
          tags: Array.isArray(raw.tags) ? raw.tags.slice(0, 8).map((t) => String(t).slice(0, 40)) : [],
          image: String(raw.image || '').slice(0, 800),
          accessibility: String(raw.accessibility || '').slice(0, 400),
          media360: String(raw.media360 || '').slice(0, 800),
          notes: String(raw.notes || '').slice(0, 1000),
          createdAt: now, updatedAt: now, updatedBy: 'admin-bulk'
        };
        const i = store.posts.findIndex((p) => p.id === post.id);
        if (i >= 0) store.posts[i] = Object.assign({}, store.posts[i], post);
        else store.posts.unshift(post);
        count++;
      });
      writeStore(store);
      return json(res, 200, { ok: true, count });
    }

    if (pathname === '/api/partners' && req.method === 'POST') {
      const ip = clientIp(req);
      const now = Date.now();
      const row = partnerHits.get(ip) || { count: 0, reset: now + 3600000 };
      if (now > row.reset) { row.count = 0; row.reset = now + 3600000; }
      row.count++;
      partnerHits.set(ip, row);
      if (row.count > 6) return json(res, 429, { error: 'too-many-partner-submissions' });
      const body = await readBody(req, 5 * 1024 * 1024);
      if (!body.name || !body.type || !body.contact) return json(res, 400, { error: 'name-type-contact-required' });
      const p = PartnerStore.create(body);
      Notifications.add('partner', 'Hồ sơ đối tác mới', p.name + ' · ' + p.type + (p.placeName ? ' · ' + p.placeName : ''), { partnerId: p.id, code: p.code });
      return json(res, 200, { ok: true, code: p.code, item: PartnerStore.publicView(p) });
    }

    if (pathname === '/api/partners' && req.method === 'GET') {
      const qs = new URL(url, 'http://x').searchParams;
      if (qs.get('all') === '1') {
        if (!auth(req, res)) return;
        return json(res, 200, PartnerStore.read());
      }
      const c = qs.get('code');
      if (c) {
        const p = PartnerStore.byCode(c);
        return json(res, p ? 200 : 404, p ? { item: PartnerStore.publicView(p) } : { error: 'not-found' });
      }
      if (qs.get('approved') === '1') return json(res, 200, { items: PartnerStore.approved() });
      return json(res, 200, { items: PartnerStore.approved() });
    }

    if (pathname === '/api/partners/update' && req.method === 'POST') {
      const body = await readBody(req, 5 * 1024 * 1024);
      const p = PartnerStore.update(body.code, body);
      if (p) Notifications.add('partner', 'Đối tác cập nhật hồ sơ', p.name + ' · chờ duyệt lại', { partnerId: p.id, code: p.code });
      return json(res, p ? 200 : 404, p ? { ok: true, item: PartnerStore.publicView(p) } : { error: 'not-found' });
    }

    if (pathname === '/api/partners/interest' && req.method === 'POST') {
      const body = await readBody(req, 4096);
      const n = PartnerStore.addInterest(body.id);
      return json(res, n === null ? 404 : 200, n === null ? { error: 'not-found' } : { ok: true, interest: n });
    }

    if (pathname.startsWith('/api/partners/') && pathname.endsWith('/moderate') && req.method === 'POST') {
      if (!auth(req, res)) return;
      const id = decodeURIComponent(pathname.slice('/api/partners/'.length, -'/moderate'.length));
      const body = await readBody(req, 16 * 1024);
      const p = PartnerStore.moderate(id, body.status, body.note);
      return json(res, p ? 200 : 404, p ? { ok: true, item: p } : { error: 'not-found' });
    }

    if (pathname.startsWith('/api/partners/') && req.method === 'DELETE') {
      if (!auth(req, res)) return;
      const id = decodeURIComponent(pathname.slice('/api/partners/'.length));
      return json(res, 200, { ok: true, removed: PartnerStore.remove(id) });
    }
    if (pathname === '/api/reviews' && req.method === 'GET') {
      const d = readReviews();
      const unit = new URL(url, 'http://x').searchParams.get('unit') || '';
      const all = url.includes('all=1');
      if (all && !auth(req, res)) return;
      const items = all ? d.items : d.items.filter((r) => r.status === 'approved' && (!unit || r.unitId === unit));
      return json(res, 200, { version: d.version, items });
    }

    if (pathname === '/api/reviews' && req.method === 'POST') {
      const ip = clientIp(req);
      const now = Date.now();
      const row = reviewHits.get(ip) || { count: 0, reset: now + 3600000 };
      if (now > row.reset) { row.count = 0; row.reset = now + 3600000; }
      row.count++;
      reviewHits.set(ip, row);
      if (row.count > 8) return json(res, 429, { error: 'too-many-reviews' });
      const body = await readBody(req, 16 * 1024);
      const unitId = String(body.unitId || '').slice(0, 40);
      const rating = Math.max(1, Math.min(5, Number(body.rating) || 0));
      const text = String(body.text || '').trim().slice(0, 1000);
      const session = optionalAuth(req);
      const account = session ? sessionUser(session) : null;
      const name = String((account && account.name) || body.name || 'Khách').trim().slice(0, 60);
      if (!UNIT_IDS.has(unitId)) return json(res, 400, { error: 'invalid-unit' });
      if (!rating || text.length < 3) return json(res, 400, { error: 'invalid-review' });
      const d = readReviews();
      const item = {
        id: 'rv-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6),
        unitId, rating, text, name,
        authorId: account ? account.id : '',
        status: 'approved', createdAt: new Date().toISOString()
      };
      d.items.unshift(item);
      writeReviews(d);
      Notifications.add('review', 'Đánh giá mới · ' + rating + ' sao', name + ' · ' + unitId + ': ' + text.slice(0, 120), { reviewId: item.id, unitId });
      return json(res, 200, { ok: true, item });
    }

    if (pathname.startsWith('/api/reviews/') && req.method === 'DELETE') {
      if (!auth(req, res)) return;
      const id = decodeURIComponent(pathname.slice('/api/reviews/'.length));
      const d = readReviews();
      const before = d.items.length;
      d.items = d.items.filter((r) => r.id !== id);
      writeReviews(d);
      return json(res, 200, { ok: true, removed: before - d.items.length });
    }

    if (pathname === '/api/ai/status' && req.method === 'GET') {
      return json(res, 200, {
        configured: aiConfigured(),
        provider: AI_PROVIDER,
        model: AI_PROVIDER === 'ollama' ? OLLAMA_MODEL : (AI_KEY ? AI_MODEL : OLLAMA_MODEL),
        note: aiConfigured() ? '' : 'Đặt MYVIETNAM_AI_KEY hoặc chạy Ollama để bật AI thật.'
      });
    }

    if (pathname === '/api/chat' && req.method === 'POST') {
      if (!authUser(req, res)) return;
      const ip = clientIp(req);
      const now = Date.now();
      const row = aiHits.get(ip) || { count: 0, reset: now + 3600000 };
      if (now > row.reset) { row.count = 0; row.reset = now + 3600000; }
      row.count++;
      aiHits.set(ip, row);
      if (row.count > 40) return json(res, 429, { error: 'too-many-ai-requests' });
      const body = await readBody(req, 64 * 1024);
      const message = String(body.message || '').slice(0, 2000).trim();
      if (!message) return json(res, 400, { error: 'message-required' });
      const ctx = aiContext(message);
      const system = [
        'Bạn là trợ lý du lịch My VIETNAM. Chỉ trả lời dựa trên CONTEXT được cung cấp.',
        'Tuyệt đối không bịa giá vé, giờ mở cửa, khoảng cách hay tuyến đường. Nếu CONTEXT thiếu, nói rõ "chưa có dữ liệu xác minh".',
        'Khi nhắc một địa điểm, ghi kèm đơn vị và nguồn nếu có. Ưu tiên câu trả lời ngắn, có gạch đầu dòng, hữu ích cho việc lập kế hoạch.',
        'Không khẳng định có đồng bộ đa thiết bị, người dùng thật, doanh thu hoặc đối tác khi CONTEXT không có.',
        'BẮT BUỘC: nếu câu hỏi có tiếng Việt, trả lời hoàn toàn bằng tiếng Việt, không trả lời tiếng Anh.',
        'Không thêm thông tin ngoài CONTEXT (không tự nói nơi nào là UNESCO, không tự thêm giá/giờ).',
        'Nếu người dùng hỏi nên đi mấy ngày, đưa gợi ý 2–3 ngày dựa trên số điểm trong CONTEXT và ghi rõ đây là gợi ý.',
        'Khi lập lịch trình: mỗi địa điểm chỉ xuất hiện MỘT lần trong toàn bộ chuyến đi; không lặp lại điểm đã dùng ở ngày khác.',
        'Dữ liệu ngày 29/11/2026. 34 đơn vị: ' + ctx.units,
        'CONTEXT:\n' + ctx.text
      ].join('\n');
      const history = Array.isArray(body.history) ? body.history.slice(-4).map((m) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '').slice(0, 600) })) : [];
      const viQuestion = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i.test(message);
      const finalUser = viQuestion ? 'Hãy trả lời hoàn toàn bằng tiếng Việt, không dùng tiếng Anh. Câu hỏi: ' + message : message;
      const messages = [{ role: 'system', content: system }].concat(history, [{ role: 'user', content: finalUser }]);
      try {
        let out;
        if (AI_PROVIDER === 'ollama') out = await callOllama(messages);
        else if (AI_KEY) {
          try { out = await callOpenAi(messages); }
          catch (primaryErr) {
            if (AI_PROVIDER !== 'auto') throw primaryErr;
            out = await callOllama(messages); // dự phòng local khi OpenRouter lỗi
          }
        } else if (AI_PROVIDER === 'auto') out = await callOllama(messages);
        else return json(res, 503, { error: 'ai-not-configured', note: 'Đặt MYVIETNAM_AI_KEY hoặc chạy Ollama.' });
        return json(res, 200, Object.assign({ ok: true, sources: ctx.sources }, out));
      } catch (e) {
        return json(res, 502, { error: 'ai-provider-error', detail: String(e.message || e).slice(0, 300) });
      }
    }

    if (pathname === '/api/logout' && req.method === 'POST') {
      const h = req.headers.authorization || '';
      const tok = h.startsWith('Bearer ') ? h.slice(7) : '';
      sessions.delete(tok);
      return json(res, 200, { ok: true });
    }

    if (pathname === '/api/contribute' && req.method === 'POST') {
      const ip = clientIp(req);
      const now = Date.now();
      const row = contributeHits.get(ip) || { count: 0, reset: now + 3600000 };
      if (now > row.reset) { row.count = 0; row.reset = now + 3600000; }
      row.count++;
      contributeHits.set(ip, row);
      if (row.count > 6) return json(res, 429, { error: 'too-many-contributions' });
      const body = await readBody(req, 512 * 1024);
      const p = body.post || {};
      if (!p.title || !p.body) return json(res, 400, { error: 'title-and-body-required' });
      const post = {
        id: 'contrib-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
        section: 'contributions', unitId: String(p.unitId || '').slice(0, 40),
        title: String(p.title).slice(0, 160), summary: String(p.summary || '').slice(0, 240),
        body: String(p.body).slice(0, 6000), sourceTitle: String(p.sourceTitle || '').slice(0, 160),
        sourceUrl: String(p.sourceUrl || '').slice(0, 500), checkedAt: '', checkedBy: '',
        status: 'draft', tags: [], image: '', accessibility: '', media360: '',
        notes: String(p.notes || '').slice(0, 1000), author: String(p.author || 'Cộng đồng').slice(0, 80),
        createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), updatedBy: 'contributor'
      };
      const store = readStore();
      store.posts.unshift(post);
      writeStore(store);
      Notifications.add('contribution', 'Bài đóng góp mới', post.title + ' · ' + (post.author || 'Cộng đồng'), { postId: post.id });
      return json(res, 200, { ok: true, post });
    }

    if (pathname === '/api/health') {
      let writable = true;
      try { fs.accessSync(DATA_ROOT, fs.constants.W_OK); } catch (e) { writable = false; }
      return json(res, 200, { ok: true, storage: 'file', writable, updatedAt: readStore().updatedAt });
    }

    if (pathname.startsWith('/media/site/') && (req.method === 'GET' || req.method === 'HEAD')) {
      const base = path.basename(pathname.slice('/media/site/'.length));
      if (!/^background-[a-z0-9]+\.(mp4|webm)$/i.test(base)) return json(res, 404, { error: 'not-found' });
      return serveMedia(req, res, path.join(SITE_DIR, base), base.toLowerCase().endsWith('.webm') ? 'video/webm' : 'video/mp4');
    }

    if (pathname.startsWith('/media/music/') && (req.method === 'GET' || req.method === 'HEAD')) {
      const absMusic = MusicStore.filePath(pathname.slice('/media/music/'.length));
      if (!absMusic) return json(res, 404, { error: 'not-found' });
      return fs.readFile(absMusic, (err, buf) => {
        if (err) { res.writeHead(404, Object.assign({ 'Content-Type': 'text/plain; charset=utf-8' }, securityHeaders())); res.end('404'); return; }
        res.writeHead(200, Object.assign({
          'Content-Type': path.extname(absMusic).toLowerCase() === '.webm' ? 'audio/webm' : (MIME[path.extname(absMusic).toLowerCase()] || 'audio/mpeg'),
          'Cache-Control': 'public, max-age=86400'
        }, securityHeaders()));
        res.end(req.method === 'HEAD' ? undefined : buf);
      });
    }

    // Static files (whitelist: chỉ tài nguyên công khai)
    if (req.method !== 'GET' && req.method !== 'HEAD') return json(res, 405, { error: 'method-not-allowed' });
    const abs = safeStatic(pathname);
    if (!abs) return json(res, 404, { error: 'not-found' });
    fs.readFile(abs, (err, buf) => {
      if (err) { res.writeHead(404, Object.assign({ 'Content-Type': 'text/plain; charset=utf-8' }, securityHeaders())); res.end('404'); return; }
      const ext = path.extname(abs).toLowerCase();
      const versioned = /[?&]v=/.test(url);
      const cc = versioned ? 'public, max-age=31536000, immutable'
        : /\.(html|json)$/i.test(ext) ? 'no-cache'
        : 'public, max-age=86400';
      const baseHeaders = Object.assign({
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': cc
      }, securityHeaders());
      const send = (payload, gz) => {
        if (req.method === 'HEAD') { res.writeHead(200, baseHeaders); res.end(); return; }
        if (gz) {
          baseHeaders['Content-Encoding'] = 'gzip';
          baseHeaders['Vary'] = 'Accept-Encoding';
          baseHeaders['Content-Length'] = payload.length;
        }
        res.writeHead(200, baseHeaders);
        res.end(payload);
      };
      const wantsGz = TEXT_EXT.test(ext) && /gzip/.test(req.headers['accept-encoding'] || '');
      if (!wantsGz) return send(buf, false);
      let mtime = 0;
      try { mtime = fs.statSync(abs).mtimeMs; } catch (e) {}
      const key = abs + ':' + mtime + ':' + buf.length;
      const cached = gzCache.get(key);
      if (cached) return send(cached, true);
      zlib.gzip(buf, { level: 6 }, (e, gz) => {
        if (e) return send(buf, false);
        if (gzCache.size > 80) gzCache.clear();
        gzCache.set(key, gz);
        send(gz, true);
      });
    });
  } catch (e) {
    json(res, 500, { error: e.message || 'server-error' });
  }
});

server.listen(PORT, HOST, () => {
  console.log('MY VIETNAM CMS: http://' + HOST + ':' + PORT + '/');
  console.log('Admin: /admin/cms.html  |  Storage:', DATA_ROOT);
  console.log('Data dir writable:', (() => { try { fs.accessSync(DATA_ROOT, fs.constants.W_OK); return 'yes'; } catch (e) { return 'NO'; } })());
  console.log('Trust proxy:', TRUST_PROXY ? 'yes' : 'no');
});

/* Hosting (Render/Railway/Fly/Docker) gửi SIGTERM khi deploy; đóng server gọn gàng. */
function shutdown(signal) {
  console.log(signal + ' received — shutting down');
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
