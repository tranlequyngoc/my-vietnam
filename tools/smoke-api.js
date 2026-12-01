#!/usr/bin/env node
'use strict';
/* Smoke test bảo mật/API: chạy khi server đang chạy. Không in hoặc lưu mật khẩu. */
const fs = require('fs');
const path = require('path');
const ROOT = path.dirname(__dirname);
const base = process.env.TEST_BASE || 'http://127.0.0.1:8788';

function envPass() {
  if (process.env.MYVIETNAM_ADMIN_PASS) return process.env.MYVIETNAM_ADMIN_PASS;
  try {
    const raw = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
    const m = raw.match(/^MYVIETNAM_ADMIN_PASS=(.*)$/m);
    return m ? m[1].trim() : '';
  } catch (e) { return ''; }
}
async function req(method, p, body, token) {
  const r = await fetch(base + p, {
    method,
    headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}),
    body: body === undefined ? undefined : JSON.stringify(body)
  });
  const text = await r.text();
  let data = {};
  try { data = JSON.parse(text); } catch (e) {}
  return { status: r.status, data };
}
function ok(name, cond, extra) {
  console.log((cond ? '  ✓ ' : '  ✗ ') + name + (extra ? ' — ' + extra : ''));
  if (!cond) process.exitCode = 1;
}

(async () => {
  console.log('Smoke test API: ' + base);
  for (const p of ['/.env', '/server.js', '/data/reviews/reviews.json', '/data/users/users.json', '/data/partners/partners.json', '/.git/config']) {
    const r = await req('GET', p);
    ok('chặn file nội bộ ' + p, r.status === 404, 'HTTP ' + r.status);
  }
  let r = await req('GET', '/api/admin/overview');
  ok('admin API chặn chưa đăng nhập', r.status === 401, 'HTTP ' + r.status);
  r = await req('POST', '/api/login', { passcode: 'wrong-password' });
  ok('sai mật khẩu bị từ chối', r.status === 401, 'HTTP ' + r.status);
  r = await req('POST', '/api/login', { passcode: envPass() });
  ok('đăng nhập admin', r.status === 200 && !!r.data.token, 'HTTP ' + r.status);
  const admin = r.data.token;
  if (!admin) return;

  r = await req('GET', '/api/admin/overview', undefined, admin);
  ok('admin overview', r.status === 200 && !!r.data.counts, 'HTTP ' + r.status);

  const email = 'smoke-' + Date.now() + '@example.com';
  const password = 'TestPass123!';
  r = await req('POST', '/api/auth/register', { name: 'Smoke Test', email, password });
  ok('đăng ký người dùng', r.status === 200 && !!r.data.token, 'HTTP ' + r.status);
  const userToken = r.data.token;
  const userId = r.data.user && r.data.user.id;
  r = await req('GET', '/api/auth/me', undefined, userToken);
  ok('phiên người dùng', r.status === 200 && r.data.user.email === email);
  r = await req('GET', '/api/admin/overview', undefined, userToken);
  ok('user không được vào API admin', r.status === 403, 'HTTP ' + r.status);
  r = await req('POST', '/api/import', { posts: [] }, userToken);
  ok('user không được thay toàn bộ CMS', r.status === 403, 'HTTP ' + r.status);
  r = await req('POST', '/api/auth/login', { email, password });
  ok('đăng nhập người dùng', r.status === 200 && !!r.data.token, 'HTTP ' + r.status);

  r = await req('POST', '/api/me/visits', { unitId: 'hue', record: { date: '2026-12-01', note: 'smoke', method: 'manual' } }, userToken);
  ok('lưu check-in', r.status === 200, 'HTTP ' + r.status);
  r = await req('GET', '/api/me/visits', undefined, userToken);
  ok('đọc lại check-in', r.status === 200 && r.data.items && r.data.items.hue, 'HTTP ' + r.status);

  r = await req('POST', '/api/reviews', { unitId: 'hue', rating: 5, text: 'Smoke test review ' + Date.now() }, userToken);
  ok('gửi đánh giá', r.status === 200 && r.data.item, 'HTTP ' + r.status);
  const reviewId = r.data.item && r.data.item.id;
  const unit = 'hue';
  r = await req('GET', '/api/reviews?unit=' + unit);
  ok('đánh giá xuất hiện công khai', r.status === 200 && (r.data.items || []).some((x) => x.id === reviewId));

  r = await req('POST', '/api/admin/music', { unitId: 'hue', title: 'Smoke track', artist: 'Test', url: 'https://example.com/smoke.mp3' }, admin);
  ok('admin thêm nhạc tỉnh', r.status === 200 && r.data.track, 'HTTP ' + r.status);
  const trackId = r.data.track && r.data.track.id;
  r = await req('GET', '/api/music');
  ok('nhạc tỉnh hiện công khai', r.status === 200 && (r.data.units.hue || []).some((x) => x.id === trackId));

  r = await req('POST', '/api/posts/bulk', { posts: [{ title: 'Smoke bulk ' + Date.now(), body: 'Nội dung test', section: 'guides', unitId: 'hue' }] }, admin);
  ok('nhập file tự đăng bài', r.status === 200 && r.data.count === 1, 'HTTP ' + r.status);
  r = await req('GET', '/api/content?all=1', undefined, admin);
  const bulk = (r.data.posts || []).find((p) => /Smoke bulk/.test(p.title || ''));
  ok('bài bulk đã published', !!bulk && bulk.status === 'published');
  if (bulk) { await req('DELETE', '/api/posts/' + encodeURIComponent(bulk.id), undefined, admin); }

  if (trackId) await req('DELETE', '/api/admin/music/hue/' + encodeURIComponent(trackId), undefined, admin);
  if (reviewId) await req('DELETE', '/api/reviews/' + encodeURIComponent(reviewId), undefined, admin);
  if (userId) await req('DELETE', '/api/admin/users/' + encodeURIComponent(userId), undefined, admin);

  r = await req('GET', '/api/admin/notifications?limit=5', undefined, admin);
  ok('thông báo admin', r.status === 200 && Array.isArray(r.data.items), 'HTTP ' + r.status);
  console.log(process.exitCode ? 'KẾT QUẢ: CÓ LỖI' : 'KẾT QUẢ: ĐẠT');
})();
