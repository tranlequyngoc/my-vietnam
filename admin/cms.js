/* ==========================================================================
   My VIETNAM 3.0 — Smart Data CMS (client)
   - Chỉ hoạt động với máy chủ; không có mật khẩu/hash quản trị trong client.
   - Lưu bài: server ghi data/cms/content.json trên vùng dữ liệu bền vững.
   - Không render HTML từ nội dung người dùng (escape toàn bộ).
   ========================================================================== */
(function () {
  'use strict';

  const TOKEN_KEY = 'myvietnam.cms.token';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const SECTIONS = {
    destinations: 'Điểm đến', food: 'Ẩm thực', stays: 'Lưu trú', stories: 'Câu chuyện',
    events: 'Sự kiện', guides: 'Hướng dẫn', partners: 'Đối tác', contributions: 'Đóng góp'
  };
  const VIEWS = Object.assign({
    all: 'Tổng quan', reviews: 'Đánh giá & bình luận', partnerApps: 'Hồ sơ đối tác',
    users: 'Người dùng', notifications: 'Thông báo', music: 'Nhạc theo tỉnh',
    checkins: 'Check-in người dùng', wiki: 'Wikipedia',
    insights: 'Tourism Insight', appearance: 'Video nền', settings: 'Cài đặt & lưu trữ'
  }, SECTIONS);
  const STATUS = { published: 'Đã đăng', draft: 'Bản nháp', archived: 'Lưu trữ' };

  let mode = 'server';           // server-only
  let token = sessionStorage.getItem(TOKEN_KEY) || '';
  let posts = [];
  let view = 'all';
  let query = '';
  let statusFilter = '';
  let serverUp = false;
  let role = sessionStorage.getItem('myvietnam.cms.role') || 'admin';
  let loginMode = 'pass';
  let notifTimer = null;
  let lastUnread = 0;

  const state = { loaded: false };

  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function setModeBadge() {
    const b = $('#modeBadge');
    if (!b) return;
    b.classList.toggle('local', !serverUp);
    b.innerHTML = serverUp
      ? '<i></i><span>Máy chủ · lưu file vĩnh viễn</span>'
      : '<i></i><span>Mất kết nối máy chủ</span>';
  }

  async function api(path, opts, timeoutMs) {
    const o = Object.assign({ headers: {} }, opts || {});
    o.headers = Object.assign({ 'Content-Type': 'application/json' }, o.headers);
    if (token) o.headers.Authorization = 'Bearer ' + token;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), timeoutMs || 6000);
    try {
      const r = await fetch(path, Object.assign(o, { signal: ctl.signal }));
      const data = await r.json().catch(() => ({}));
      return { ok: r.ok, status: r.status, data };
    } finally { clearTimeout(timer); }
  }

  async function detectServer() {
    try {
      const r = await fetch('/api/health', { cache: 'no-store' });
      if (!r.ok) return false;
      const j = await r.json();
      return !!j.ok;
    } catch (e) { return false; }
  }

  /* ------------------------------------------------------------- auth */
  async function showGate() {
    $('#app').hidden = true;
    $('#lockScreen').hidden = false;
    serverUp = await detectServer();
    mode = 'server';
    setModeBadge();
    $('#modeNote').innerHTML = serverUp
      ? 'Máy chủ CMS đang chạy. Bài đăng được ghi vào <b>data/cms/content.json</b> trên vùng dữ liệu bền vững.'
      : '<b>Không thấy máy chủ CMS.</b> CMS không có chế độ lưu tạm trong trình duyệt. Hãy chạy <code>node server.js</code> trên máy chủ rồi mở lại.';
    if (token && serverUp) {
      const r = await api('/api/content?all=1');
      if (r.ok) { posts = r.data.posts || []; return openApp(); }
      token = ''; sessionStorage.removeItem(TOKEN_KEY);
    }
    if (!serverUp) {
      const btn = $('#loginBtn'); if (btn) btn.disabled = true;
    }
    $('#passInput').focus();
  }

  async function login(passcode, account) {
    if (!serverUp) throw new Error('Máy chủ CMS chưa chạy. Không thể đăng nhập.');
    let r;
    if (account) {
      r = await api('/api/auth/login', { method: 'POST', body: JSON.stringify({ email: account.email, password: account.password }) });
      if (!r.ok) {
        if (r.status === 429) throw new Error('Sai quá nhiều lần. Thử lại sau 1 phút.');
        throw new Error('Email hoặc mật khẩu không đúng.');
      }
      if (!r.data.user || !['admin', 'editor'].includes(r.data.user.role)) {
        throw new Error('Tài khoản này không có quyền vào CMS.');
      }
      role = r.data.user.role;
    } else {
      r = await api('/api/login', { method: 'POST', body: JSON.stringify({ passcode }) });
      if (!r.ok) {
        if (r.status === 429) throw new Error('Sai quá nhiều lần. Thử lại sau 1 phút.');
        throw new Error('Mã quản trị không đúng.');
      }
      role = 'admin';
    }
    token = r.data.token;
    sessionStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem('myvietnam.cms.role', role);
    const c = await api('/api/content?all=1');
    if (!c.ok) throw new Error('Không tải được dữ liệu CMS.');
    posts = c.data.posts || [];
    openApp();
  }

  function openApp() {
    $('#lockScreen').hidden = true;
    $('#app').hidden = false;
    state.loaded = true;
    setModeBadge();
    restrictNav();
    render();
    startNotifyPoll();
  }

  function restrictNav() {
    const adminOnly = $$('.side-btn[data-admin-only]');
    adminOnly.forEach((b) => { b.hidden = role !== 'admin'; });
    const imp = $('#btnImport');
    if (imp) imp.hidden = role !== 'admin';
  }

  /* ------------------------------------------------------------- render */
  function countBy(section) {
    return posts.filter((p) => section === 'all' || p.section === section).length;
  }

  function statsHtml() {
    const total = posts.length;
    const published = posts.filter((p) => p.status === 'published').length;
    const draft = posts.filter((p) => p.status === 'draft').length;
    const missingSource = posts.filter((p) => p.status === 'published' && (!p.sourceUrl || !p.checkedAt)).length;
    if (view === 'settings' || view === 'checkins' || view === 'wiki') {
      return '';
    }
    return `
      <div class="stat green"><b>${published}</b><span>Đã đăng công khai</span></div>
      <div class="stat gold"><b>${draft}</b><span>Bản nháp / chờ duyệt</span></div>
      <div class="stat"><b>${total}</b><span>Tổng bài</span></div>
      <div class="stat ${missingSource ? 'red' : ''}"><b>${missingSource}</b><span>Thiếu nguồn / ngày kiểm tra</span></div>`;
  }

  function sectionLabel(k) { return SECTIONS[k] || k; }
  function statusLabel(k) { return STATUS[k] || k; }

  function filtered() {
    let list = posts.slice();
    if (view !== 'all' && view !== 'settings') list = list.filter((p) => p.section === view);
    if (statusFilter) list = list.filter((p) => p.status === statusFilter);
    if (query) {
      const q = query.toLowerCase();
      list = list.filter((p) => [p.title, p.summary, p.unitId, p.sourceTitle, p.tags, p.body].filter(Boolean).join(' ').toLowerCase().includes(q));
    }
    return list.sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  }

  function renderTable() {
    const list = filtered();
    const tb = $('#postRows');
    const empty = $('#emptyState');
    if (!list.length) {
      tb.innerHTML = '';
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    tb.innerHTML = list.map((p) => {
      const src = p.sourceUrl ? `<a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener">${esc(p.sourceTitle || 'Nguồn')}</a>` : '<span class="muted">—</span>';
      return `<tr>
        <td><strong>${esc(p.title)}</strong><div class="muted">${esc((p.summary || '').slice(0, 90))}</div></td>
        <td>${esc(sectionLabel(p.section))}</td>
        <td>${esc(p.unitId || '—')}</td>
        <td><span class="tag ${esc(p.status)}">${esc(statusLabel(p.status))}</span></td>
        <td>${src}</td>
        <td class="muted">${esc((p.updatedAt || '').slice(0, 10))}</td>
        <td><div class="row-actions">
          <button class="btn btn--sm" data-edit="${esc(p.id)}">Sửa</button>
          ${p.status === 'published' ? `<a class="btn btn--sm btn--gold" href="../?post=${encodeURIComponent(p.id)}" target="_blank" rel="noopener" title="Mở bài đã duyệt trên trang công khai">Xem bài ↗</a>` : ''}
          ${p.status !== 'published' ? `<button class="btn btn--sm" data-publish="${esc(p.id)}">Đăng</button>` : `<button class="btn btn--sm" data-unpublish="${esc(p.id)}">Ẩn</button>`}
          <button class="btn btn--sm btn--danger" data-del="${esc(p.id)}">Xóa</button>
        </div></td>
      </tr>`;
    }).join('');
  }

  function settingsHtml() {
    return `
      <div style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px;line-height:1.75;font-size:12.5px;max-width:820px">
        <h2 style="margin:0 0 8px;font-family:Georgia,serif">Lưu trữ & sao lưu</h2>
        <p><b>Chế độ:</b> Máy chủ (file JSON trên vùng dữ liệu bền vững).</p>
        <p>Bài đăng được ghi vào <code>data/cms/content.json</code>; mỗi lần ghi có bản sao <code>content.backup.json</code>. Không có chế độ lưu tạm trong trình duyệt.</p>
        <p><b>Quy tắc an toàn:</b> không có mật khẩu/hash quản trị trong JavaScript client; server xác thực, phân quyền admin/editor và cấp token 8 giờ. Nội dung bài được escape khi hiển thị.</p>
        <p><b>Thư mục dữ liệu:</b> đặt <code>MYVIETNAM_DATA_DIR</code> trỏ tới volume bền vững khi chạy hosting. Sao lưu định kỳ thư mục này.</p>
        <p><b>Quy trình duyệt:</b> Bản nháp → có nguồn + ngày kiểm tra + người kiểm tra → Đã đăng. Bài thiếu nguồn bị gắn nhãn chưa xác minh.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button class="btn" id="btnExport2">⇩ Xuất JSON</button>
          <button class="btn" id="btnImport2">⇧ Nhập JSON</button>
          <button class="btn" id="btnHealth">↻ Kiểm tra máy chủ</button>
        </div>
        <p class="muted" style="margin-top:14px">Đường dẫn admin: <code>/admin/cms.html</code>. Trang này không được index bởi công cụ tìm kiếm.</p>
      </div>`;
  }

  function insightsHtml() {
    const s = window.Insights ? window.Insights.summary() : { total: 0, byType: {}, byDay: {} };
    const rows = Object.keys(s.byType).sort((a, b) => s.byType[b] - s.byType[a]).map((k) => `<tr><td>${esc(k)}</td><td>${s.byType[k]}</td></tr>`).join('') || '<tr><td colspan="2" class="muted">Chưa có dữ liệu.</td></tr>';
    const days = Object.keys(s.byDay).sort().slice(-7).map((d) => `<span class="tag draft">${esc(d)}: ${s.byDay[d]}</span>`).join(' ') || '<span class="muted">—</span>';
    return `<div style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:20px;max-width:860px">
      <h2 style="margin:0 0 6px;font-family:Georgia,serif">Tourism Insight (cục bộ)</h2>
      <p style="font-size:12px;line-height:1.7;color:var(--muted)">Chỉ ghi loại tương tác và thời điểm; không lưu nội dung tìm kiếm, vị trí hay dữ liệu cá nhân. Số liệu dưới đây chỉ từ trình duyệt này, không phải analytics máy chủ.</p>
      <div class="stats" style="margin:14px 0">
        <div class="stat green"><b>${s.total}</b><span>Sự kiện</span></div>
        <div class="stat gold"><b>${Object.keys(s.byType).length}</b><span>Loại tương tác</span></div>
        <div class="stat"><b>${Object.keys(s.byDay).length}</b><span>Ngày có hoạt động</span></div>
      </div>
      <div style="margin:10px 0">${days}</div>
      <table style="min-width:0;width:100%"><thead><tr><th>Loại</th><th>Số lần</th></tr></thead><tbody>${rows}</tbody></table>
      <div style="margin-top:12px"><button class="btn btn--danger" id="btnClearInsights">Xóa dữ liệu insight</button></div>
    </div>`;
  }

  function reviewsHtml() {
    return '<div id="rvAdmin" style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;max-width:980px"><p class="muted">Đang tải đánh giá…</p></div>';
  }

  async function loadReviewsInto() {
    const host = document.getElementById('rvAdmin');
    if (!host) return;
    const r = await api('/api/reviews?all=1');
    if (!r.ok) { host.innerHTML = '<p class="muted">Không tải được đánh giá.</p>'; return; }
    const items = r.data.items || [];
    host.innerHTML = `<h2 style="margin:0 0 4px;font-family:Georgia,serif">Đánh giá & bình luận</h2>
      <p class="muted" style="font-size:11.5px;margin:0 0 12px">${items.length} đánh giá · hiển thị công khai ngay sau khi gửi; admin có thể xóa.</p>
      ${items.length ? `<table style="min-width:0"><thead><tr><th>Đơn vị</th><th>Sao</th><th>Nội dung</th><th>Người gửi</th><th>Ngày</th><th></th></tr></thead><tbody>${items.map((x) => `<tr><td>${esc(x.unitId)}</td><td>${'★'.repeat(x.rating)}${'☆'.repeat(5 - x.rating)}</td><td>${esc(x.text).slice(0,180)}</td><td>${esc(x.name || 'Khách')}</td><td class="muted">${esc((x.createdAt || '').slice(0,10))}</td><td><button class="btn btn--sm btn--danger" data-del-review="${esc(x.id)}">Xóa</button></td></tr>`).join('')}</tbody></table>` : '<p class="muted">Chưa có đánh giá.</p>'}`;
    host.querySelectorAll('[data-del-review]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('Xóa đánh giá này?')) return;
      const d = await api('/api/reviews/' + encodeURIComponent(b.dataset.delReview), { method: 'DELETE' });
      if (d.ok) { toast('Đã xóa đánh giá'); loadReviewsInto(); } else toast('Không xóa được');
    }));
  }

  /* --------------------------------------------------- check-in người dùng */
  function checkinsHtml() {
    return `<div id="ckAdmin" style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;max-width:1120px">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap">
        <div>
          <h2 style="margin:0 0 4px;font-family:Georgia,serif">Check-in của người dùng</h2>
          <p class="muted" style="font-size:11.5px;margin:0">Ai đã đến đâu, ngày nào, ghi chú và ảnh kỷ niệm — chỉ tài khoản admin xem được.</p>
        </div>
        <button class="btn btn--sm" id="ckReload">↻ Làm mới</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 10px">
        <input id="ckQuery" type="search" placeholder="Tìm người dùng, email, đơn vị, ghi chú..." style="flex:1;min-width:220px">
        <select id="ckUnit"><option value="">Tất cả đơn vị</option></select>
      </div>
      <div id="ckSummary" class="muted" style="font-size:11.5px;margin-bottom:10px">Đang tải check-in...</div>
      <div id="ckList"></div>
    </div>`;
  }

  let ckTimer = null;
  async function loadCheckins() {
    const list = document.getElementById('ckList');
    if (!list) return;
    const unit = (document.getElementById('ckUnit') || {}).value || '';
    const q = (document.getElementById('ckQuery') || {}).value || '';
    const r = await api('/api/admin/visits?unit=' + encodeURIComponent(unit) + '&q=' + encodeURIComponent(q));
    if (!r.ok) {
      list.innerHTML = '<p class="muted">Không tải được check-in. Kiểm tra quyền admin.</p>';
      return;
    }
    const items = r.data.items || [];
    const units = r.data.units || [];
    const sel = document.getElementById('ckUnit');
    if (sel && sel.options.length <= 1) {
      sel.insertAdjacentHTML('beforeend', units.map((u) => `<option value="${esc(u.id)}">${esc(u.name)}</option>`).join(''));
      sel.value = unit;
    }
    const summary = document.getElementById('ckSummary');
    if (summary) summary.textContent = `${r.data.count || 0} check-in · ${r.data.usersWithVisits || 0} người dùng đã ghi hành trình${items.length < (r.data.count || 0) ? ' · hiển thị 500 mục mới nhất' : ''}`;
    if (!items.length) {
      list.innerHTML = '<p class="muted" style="padding:14px 0">Chưa có check-in nào khớp bộ lọc.</p>';
      return;
    }
    list.innerHTML = `<table style="min-width:0;width:100%"><thead><tr>
        <th>Người dùng</th><th>Đơn vị</th><th>Ngày đi</th><th>Cách xác nhận</th><th>Ghi chú</th><th>Ảnh</th><th>Cập nhật</th>
      </tr></thead><tbody>${items.map((x) => `<tr>
        <td><b>${esc(x.userName || 'Ẩn danh')}</b><div class="muted" style="font-size:10px">${esc(x.userEmail || '')}${x.userStatus === 'banned' ? ' · đã khóa' : ''}</div></td>
        <td>${esc(x.unitName)}<div class="muted" style="font-size:10px">${esc(x.unitId)}</div></td>
        <td class="muted">${esc(x.date || '—')}</td>
        <td><span class="tag ${x.method === 'gps' ? 'published' : 'draft'}">${x.method === 'gps' ? 'GPS' : 'Tự khai'}</span></td>
        <td style="max-width:260px">${x.note ? esc(x.note).slice(0, 220) : '<span class="muted">—</span>'}</td>
        <td>${x.photo ? `<a href="${esc(x.photo)}" target="_blank" rel="noopener"><img src="${esc(x.photo)}" alt="Ảnh check-in" style="width:52px;height:40px;object-fit:cover;border-radius:8px"></a>` : (x.hasPhoto ? '<span class="muted">ảnh lớn</span>' : '<span class="muted">—</span>')}</td>
        <td class="muted" style="font-size:10px">${esc((x.updatedAt || '').replace('T', ' ').slice(0, 16))}</td>
      </tr>`).join('')}</tbody></table>`;

    const input = document.getElementById('ckQuery');
    if (input && !input._wired) {
      input._wired = true;
      input.addEventListener('input', () => { clearTimeout(ckTimer); ckTimer = setTimeout(loadCheckins, 320); });
    }
    const unitSel = document.getElementById('ckUnit');
    if (unitSel && !unitSel._wired) { unitSel._wired = true; unitSel.addEventListener('change', loadCheckins); }
    const reload = document.getElementById('ckReload');
    if (reload) reload.onclick = loadCheckins;
  }

  /* ----------------------------------------------------------- Wikipedia */
  function wikiHtml() {
    return `<div style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;max-width:1120px">
      <h2 style="margin:0 0 4px;font-family:Georgia,serif">Tra cứu Wikipedia</h2>
      <p class="muted" style="font-size:11.5px;margin:0 0 12px">Lấy tóm tắt, ảnh và liên kết bài gốc từ API Wikipedia chính thức. Kết quả chỉ là <b>bản nháp</b> — bạn vẫn phải kiểm tra, ghi ngày/người kiểm tra rồi mới đăng.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <input id="wikiQuery" type="search" placeholder="Ví dụ: Chùa Thiên Mụ, Phố cổ Hội An, Bún bò Huế..." style="flex:1;min-width:240px" autocomplete="off">
        <select id="wikiLang"><option value="vi">Tiếng Việt</option><option value="en">English</option></select>
        <button class="btn btn--primary" id="wikiGo">Tra cứu</button>
      </div>
      <div id="wikiStatus" class="muted" style="font-size:11.5px;margin:12px 0">Nhập từ khóa để bắt đầu.</div>
      <div id="wikiResults"></div>
    </div>`;
  }

  function wikiToDraft(item) {
    const body = [item.extract, '', 'Nguồn: Wikipedia (' + item.lang + ') — ' + item.url].join('\n');
    openEditor({
      section: 'guides', status: 'draft', title: item.title,
      summary: item.description || item.extract.slice(0, 180),
      body,
      sourceTitle: 'Wikipedia (' + item.lang.toUpperCase() + ')',
      sourceUrl: item.url,
      image: item.thumbnail || '',
      tags: ['wikipedia'],
      notes: 'Tạo từ API Wikipedia ngày ' + new Date().toISOString().slice(0, 10) + '. Cần kiểm tra lại thông tin và ghi ngày/người kiểm tra trước khi đăng.'
    });
  }

  async function runWikiSearch() {
    const q = (document.getElementById('wikiQuery') || {}).value || '';
    const lang = (document.getElementById('wikiLang') || {}).value || 'vi';
    const status = document.getElementById('wikiStatus');
    const out = document.getElementById('wikiResults');
    if (!q.trim()) { if (status) status.textContent = 'Nhập từ khóa trước.'; return; }
    if (status) status.textContent = 'Đang gọi API Wikipedia...';
    if (out) out.innerHTML = '';
    const r = await api('/api/wiki?q=' + encodeURIComponent(q.trim()) + '&lang=' + encodeURIComponent(lang), {}, 12000);
    if (!r.ok) {
      if (status) status.textContent = 'Không tra cứu được Wikipedia: ' + (r.data.error || r.status) + '. Thử lại sau.';
      return;
    }
    const items = r.data.items || [];
    if (status) status.textContent = items.length ? `${items.length} kết quả · cập nhật ${(r.data.fetchedAt || '').replace('T', ' ').slice(0, 16)}` : 'Không tìm thấy bài phù hợp.';
    if (!items.length) return;
    out.innerHTML = items.map((x, i) => `<article style="display:flex;gap:12px;border:1px solid var(--line);border-radius:12px;padding:12px;margin-bottom:9px">
      ${x.thumbnail ? `<img src="${esc(x.thumbnail)}" alt="" loading="lazy" style="width:96px;height:72px;object-fit:cover;border-radius:9px;flex:0 0 96px">` : ''}
      <div style="min-width:0;flex:1">
        <strong style="font-size:13px">${esc(x.title)}</strong>
        ${x.description ? `<div class="muted" style="font-size:10.5px">${esc(x.description)}</div>` : ''}
        <p style="margin:6px 0 8px;font-size:11.5px;line-height:1.6;color:var(--muted)">${esc(x.extract.slice(0, 330))}${x.extract.length > 330 ? '…' : ''}</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn btn--sm btn--gold" data-wiki-draft="${i}">✍️ Tạo bài nháp</button>
          <a class="btn btn--sm" href="${esc(x.url)}" target="_blank" rel="noopener">Mở Wikipedia ↗</a>
        </div>
      </div>
    </article>`).join('');
    out.querySelectorAll('[data-wiki-draft]').forEach((b) => {
      b.onclick = () => {
        const item = items[Number(b.dataset.wikiDraft)];
        if (item) { wikiToDraft(item); toast('Đã điền bản nháp từ Wikipedia — kiểm tra rồi lưu.'); }
      };
    });
  }

  function wireWiki() {
    const go = document.getElementById('wikiGo');
    const q = document.getElementById('wikiQuery');
    if (go && !go._wired) { go._wired = true; go.onclick = runWikiSearch; }
    if (q && !q._wired) {
      q._wired = true;
      q.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runWikiSearch(); } });
    }
  }

  function partnerAppsHtml() {
    return '<div id="paAdmin" style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;max-width:1080px"><p class="muted">Đang tải hồ sơ đối tác…</p></div>';
  }

  async function loadPartnerApps() {
    const host = document.getElementById('paAdmin');
    if (!host) return;
    const r = await api('/api/partners?all=1');
    if (!r.ok) { host.innerHTML = '<p class="muted">Không tải được hồ sơ đối tác.</p>'; return; }
    const items = r.data.items || [];
    const st = { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' };
    host.innerHTML = `<h2 style="margin:0 0 4px;font-family:Georgia,serif">Hồ sơ đối tác</h2>
      <p class="muted" style="font-size:11.5px;margin:0 0 12px">${items.length} hồ sơ · chỉ hồ sơ <b>Đã duyệt</b> mới xuất hiện ở cổng đối tác.</p>
      ${items.length ? `<table style="min-width:0"><thead><tr><th>Đơn vị</th><th>Loại</th><th>Liên hệ</th><th>Trạng thái</th><th>Quan tâm</th><th>Mã</th><th></th></tr></thead><tbody>${items.map((x) => `<tr>
        <td><b>${esc(x.name)}</b><div class="muted" style="font-size:10px">${esc(x.placeName || '')} · ${esc(x.unitId || '')}</div></td>
        <td>${esc(x.type)}</td>
        <td>${esc(x.contact)}<div class="muted" style="font-size:10px">${esc(x.email || '')} ${esc(x.phone || '')}</div></td>
        <td><span class="tag ${x.status === 'approved' ? 'published' : x.status === 'rejected' ? 'archived' : 'draft'}">${esc(st[x.status] || x.status)}</span></td>
        <td>${x.interest || 0}</td>
        <td class="muted">${esc(x.code)}</td>
        <td><div class="row-actions">
          ${x.status !== 'approved' ? `<button class="btn btn--sm" data-pa-ok="${esc(x.id)}">Duyệt</button>` : ''}
          ${x.status !== 'rejected' ? `<button class="btn btn--sm btn--danger" data-pa-no="${esc(x.id)}">Từ chối</button>` : ''}
          <button class="btn btn--sm" data-pa-view="${esc(x.id)}">Xem</button>
          <button class="btn btn--sm btn--danger" data-pa-del="${esc(x.id)}">Xóa</button>
        </div></td></tr>`).join('')}</tbody></table>` : '<p class="muted">Chưa có hồ sơ đối tác.</p>'}`;
    host.querySelectorAll('[data-pa-ok]').forEach((b) => b.addEventListener('click', async () => {
      const d = await api('/api/partners/' + encodeURIComponent(b.dataset.paOk) + '/moderate', { method: 'POST', body: JSON.stringify({ status: 'approved', note: '' }) });
      if (d.ok) { toast('Đã duyệt hồ sơ'); loadPartnerApps(); } else toast('Không duyệt được');
    }));
    host.querySelectorAll('[data-pa-no]').forEach((b) => b.addEventListener('click', async () => {
      const note = prompt('Lý do từ chối (tùy chọn):') || '';
      const d = await api('/api/partners/' + encodeURIComponent(b.dataset.paNo) + '/moderate', { method: 'POST', body: JSON.stringify({ status: 'rejected', note }) });
      if (d.ok) { toast('Đã từ chối hồ sơ'); loadPartnerApps(); } else toast('Không cập nhật được');
    }));
    host.querySelectorAll('[data-pa-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('Xóa hồ sơ đối tác này?')) return;
      const d = await api('/api/partners/' + encodeURIComponent(b.dataset.paDel), { method: 'DELETE' });
      if (d.ok) { toast('Đã xóa hồ sơ'); loadPartnerApps(); } else toast('Không xóa được');
    }));
    host.querySelectorAll('[data-pa-view]').forEach((b) => b.addEventListener('click', () => {
      const x = items.find((i) => i.id === b.dataset.paView);
      if (!x) return;
      alert(['Mã: ' + x.code, 'Đơn vị: ' + x.name, 'Địa điểm: ' + (x.placeName || ''), 'Địa chỉ: ' + (x.address || ''), 'Giờ: ' + (x.hours || ''), 'Giá: ' + (x.price || ''), 'Mô tả: ' + (x.description || ''), 'Email: ' + (x.email || ''), 'Điện thoại: ' + (x.phone || '')].join('\n'));
    }));
  }

  function notificationsHtml() {
    return '<div id="ntAdmin" style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;max-width:980px"><p class="muted">Đang tải thông báo…</p></div>';
  }
  async function loadNotifications() {
    const host = document.getElementById('ntAdmin');
    if (!host) return;
    const r = await api('/api/admin/notifications?limit=100');
    if (!r.ok) { host.innerHTML = '<p class="muted">Không tải được thông báo.</p>'; return; }
    const items = r.data.items || [];
    const unread = r.data.unread || 0;
    host.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <div><h2 style="margin:0 0 3px;font-family:Georgia,serif">Thông báo</h2><p class="muted" style="font-size:11.5px;margin:0">${unread} chưa đọc · đối tác, đánh giá, người dùng mới</p></div>
        ${unread ? '<button class="btn btn--sm" id="ntReadAll">Đánh dấu đã đọc</button>' : ''}
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">
      ${items.length ? items.map((x) => `<div style="border:1px solid ${x.read ? 'var(--line)' : '#D9C69F'};background:${x.read ? '#fff' : '#FFF9ED'};border-radius:12px;padding:11px 13px">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><b style="font-size:12px">${esc(x.title)}</b><small class="muted">${esc((x.createdAt || '').replace('T', ' ').slice(0, 16))}</small></div>
        <p style="margin:4px 0 0;font-size:11.5px;color:var(--muted);line-height:1.55">${esc(x.body)}</p>
        <span class="tag ${x.type === 'partner' ? 'gold' : 'draft'}" style="margin-top:6px;display:inline-block">${esc(x.type)}</span>
      </div>`).join('') : '<p class="muted">Chưa có thông báo.</p>'}
      </div>`;
    const all = document.getElementById('ntReadAll');
    if (all) all.onclick = async () => {
      const d = await api('/api/admin/notifications', { method: 'POST', body: JSON.stringify({ ids: 'all' }) });
      if (d.ok) { toast('Đã đánh dấu đã đọc'); $('#cntNotif').textContent = '0'; loadNotifications(); }
    };
  }
  async function refreshNotify(announce) {
    const r = await api('/api/admin/notifications?unread=1&limit=1');
    if (!r.ok) return;
    const n = r.data.unread || 0;
    const el = $('#cntNotif'); if (el) el.textContent = String(n);
    if (announce && n > lastUnread && lastUnread >= 0) toast('Có ' + (n - lastUnread) + ' thông báo mới');
    lastUnread = n;
  }
  function startNotifyPoll() {
    if (notifTimer) clearInterval(notifTimer);
    refreshNotify(false);
    notifTimer = setInterval(() => refreshNotify(true), 15000);
  }

  function usersHtml() {
    if (role !== 'admin') return '<div style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px"><p class="muted">Chỉ quản trị viên mới xem được người dùng.</p></div>';
    return `<div id="userAdmin" style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;max-width:1080px"><p class="muted">Đang tải người dùng…</p></div>`;
  }
  async function loadUsers() {
    const host = document.getElementById('userAdmin');
    if (!host) return;
    if (role !== 'admin') return;
    const r = await api('/api/admin/users');
    if (!r.ok) { host.innerHTML = '<p class="muted">Không tải được người dùng.</p>'; return; }
    const items = r.data.items || [];
    host.innerHTML = `<h2 style="margin:0 0 4px;font-family:Georgia,serif">Người dùng</h2>
      <p class="muted" style="font-size:11.5px;margin:0 0 12px">${items.length} tài khoản · user dùng AI/check-in; editor/admin vào được CMS.</p>
      <form id="userCreate" style="display:grid;grid-template-columns:1fr 1fr 1fr auto;gap:7px;margin:0 0 14px">
        <input id="uName" placeholder="Họ tên" required maxlength="80">
        <input id="uEmail" type="email" placeholder="Email" required maxlength="160">
        <input id="uPass" type="password" placeholder="Mật khẩu ≥ 8" required minlength="8" maxlength="200">
        <div style="display:flex;gap:5px"><select id="uRole"><option value="user">User</option><option value="editor">Editor</option><option value="admin">Admin</option></select><button class="btn btn--primary" type="submit">Tạo</button></div>
      </form>
      <table style="min-width:0"><thead><tr><th>Tên</th><th>Email</th><th>Vai trò</th><th>Trạng thái</th><th>Ngày tạo</th><th></th></tr></thead><tbody>
      ${items.map((u) => `<tr>
        <td><b>${esc(u.name)}</b></td><td>${esc(u.email)}</td>
        <td><span class="tag ${u.role === 'admin' ? 'published' : 'draft'}">${esc(u.role)}</span></td>
        <td><span class="tag ${u.status === 'active' ? 'published' : 'archived'}">${esc(u.status === 'active' ? 'Hoạt động' : 'Đã khóa')}</span></td>
        <td class="muted">${esc((u.createdAt || '').slice(0, 10))}</td>
        <td><div class="row-actions">
          ${u.role !== 'admin' ? `<button class="btn btn--sm" data-u-role="${esc(u.id)}" data-role="admin">Cấp admin</button>` : ''}
          ${u.role === 'user' ? `<button class="btn btn--sm" data-u-role="${esc(u.id)}" data-role="editor">Cấp editor</button>` : ''}
          <button class="btn btn--sm" data-u-status="${esc(u.id)}" data-status="${u.status === 'active' ? 'banned' : 'active'}">${u.status === 'active' ? 'Khóa' : 'Mở khóa'}</button>
          <button class="btn btn--sm btn--danger" data-u-del="${esc(u.id)}">Xóa</button>
        </div></td></tr>`).join('')}
      </tbody></table>`;
    const form = document.getElementById('userCreate');
    form.onsubmit = async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button'); btn.disabled = true;
      const d = await api('/api/admin/users', { method: 'POST', body: JSON.stringify({ name: $('#uName').value, email: $('#uEmail').value, password: $('#uPass').value, role: $('#uRole').value }) });
      btn.disabled = false;
      if (d.ok) { toast('Đã tạo tài khoản'); loadUsers(); } else toast('Không tạo được: ' + (d.data.error || d.status));
    };
    host.querySelectorAll('[data-u-role]').forEach((b) => b.onclick = async () => {
      const d = await api('/api/admin/users/' + encodeURIComponent(b.dataset.uRole), { method: 'PATCH', body: JSON.stringify({ role: b.dataset.role }) });
      if (d.ok) { toast('Đã đổi vai trò'); loadUsers(); } else toast('Không đổi được: ' + (d.data.error || ''));
    });
    host.querySelectorAll('[data-u-status]').forEach((b) => b.onclick = async () => {
      const d = await api('/api/admin/users/' + encodeURIComponent(b.dataset.uStatus), { method: 'PATCH', body: JSON.stringify({ status: b.dataset.status }) });
      if (d.ok) { toast('Đã cập nhật trạng thái'); loadUsers(); } else toast('Không cập nhật được');
    });
    host.querySelectorAll('[data-u-del]').forEach((b) => b.onclick = async () => {
      if (!confirm('Xóa tài khoản này?')) return;
      const d = await api('/api/admin/users/' + encodeURIComponent(b.dataset.uDel), { method: 'DELETE' });
      if (d.ok) { toast('Đã xóa tài khoản'); loadUsers(); } else toast('Không xóa được: ' + (d.data.error || ''));
    });
  }

  function musicHtml() {
    return '<div id="musicAdmin" style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;max-width:980px"><p class="muted">Đang tải nhạc…</p></div>';
  }
  async function loadMusic() {
    const host = document.getElementById('musicAdmin');
    if (!host) return;
    const r = await api('/api/admin/music');
    if (!r.ok) { host.innerHTML = '<p class="muted">Không tải được thư viện nhạc.</p>'; return; }
    const units = r.data.units || {};
    const unitList = r.data.unitList || [];
    const selected = host.dataset.unit || (unitList[0] && unitList[0].id) || 'hue';
    host.dataset.unit = selected;
    const nameOf = (id) => { const u = unitList.find((x) => x.id === id); return u ? u.name : id; };
    const list = units[selected] || [];
    host.innerHTML = `<h2 style="margin:0 0 4px;font-family:Georgia,serif">Nhạc theo tỉnh</h2>
      <p class="muted" style="font-size:11.5px;margin:0 0 12px">Bài đầu tiên của tỉnh sẽ phát khi mở tỉnh đó và tự tắt nhạc miền. Tỉnh chưa có bài → phát nhạc nền.</p>
      <label style="display:block;font-size:10px;letter-spacing:1px;text-transform:uppercase;color:var(--gold);font-weight:700;margin-bottom:5px">Chọn tỉnh/thành</label>
      <select id="musicUnit" style="min-width:280px">${unitList.map((u) => `<option value="${esc(u.id)}" ${u.id === selected ? 'selected' : ''}>${esc(u.name)}</option>`).join('')}</select>
      <div style="margin:14px 0;display:flex;flex-direction:column;gap:6px">
        ${list.length ? list.map((t) => `<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;border:1px solid var(--line);border-radius:10px;padding:9px 11px">
          <div><b style="font-size:12px">${esc(t.title)}</b><div class="muted" style="font-size:10px">${esc(t.artist || '')} · ${esc(t.src)}</div></div>
          <button class="btn btn--sm btn--danger" data-m-del="${esc(t.id)}">Xóa</button></div>`).join('') : '<p class="muted">Tỉnh này chưa có nhạc riêng.</p>'}
      </div>
      <form id="musicAdd" style="border-top:1px solid var(--line);padding-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:7px">
        <input id="mTitle" placeholder="Tên bài" required maxlength="160">
        <input id="mArtist" placeholder="Nghệ sĩ / nguồn" maxlength="160">
        <input id="mUrl" placeholder="URL file mp3 (hoặc chọn file bên dưới)" style="grid-column:1/-1">
        <input id="mFile" type="file" accept="audio/*" style="grid-column:1/-1">
        <button class="btn btn--primary" type="submit" style="justify-self:start">Thêm bài cho ${esc(nameOf(selected))}</button>
        <span class="muted" id="mMsg" style="align-self:center;font-size:10px"></span>
      </form>`;
    document.getElementById('musicUnit').onchange = (e) => { host.dataset.unit = e.target.value; loadMusic(); };
    host.querySelectorAll('[data-m-del]').forEach((b) => b.onclick = async () => {
      if (!confirm('Xóa bài nhạc này?')) return;
      const d = await api('/api/admin/music/' + encodeURIComponent(selected) + '/' + encodeURIComponent(b.dataset.mDel), { method: 'DELETE' });
      if (d.ok) { toast('Đã xóa bài nhạc'); loadMusic(); } else toast('Không xóa được');
    });
    document.getElementById('musicAdd').onsubmit = async (e) => {
      e.preventDefault();
      const msg = document.getElementById('mMsg');
      const file = document.getElementById('mFile').files[0];
      const body = { unitId: selected, title: $('#mTitle').value, artist: $('#mArtist').value, url: $('#mUrl').value.trim() };
      if (file) {
        if (file.size > 12 * 1024 * 1024) { msg.textContent = 'File > 12MB.'; return; }
        body.data = await new Promise((resolve) => { const fr = new FileReader(); fr.onload = () => resolve(String(fr.result)); fr.readAsDataURL(file); });
        body.mime = file.type; body.filename = file.name;
      }
      if (!body.url && !body.data) { msg.textContent = 'Nhập URL hoặc chọn file.'; return; }
      msg.textContent = 'Đang thêm…';
      const d = await api('/api/admin/music', { method: 'POST', body: JSON.stringify(body) });
      if (d.ok) { toast('Đã thêm nhạc'); loadMusic(); } else msg.textContent = 'Lỗi: ' + (d.data.error || d.status);
    };
  }


  function appearanceHtml() {
    if (role !== 'admin') return '<div style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px"><p class="muted">Chỉ quản trị viên mới đổi được video nền.</p></div>';
    return `<div id="bgAdmin" style="background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;max-width:900px">
      <h2 style="margin:0 0 4px;font-family:Georgia,serif">Video nền</h2>
      <p class="muted" style="font-size:11.5px;margin:0 0 12px">Video phát hết một lần mỗi phiên rồi làm nền lặp. Hỗ trợ MP4/WebM, tối đa 60MB.</p>
      <div id="bgPreviewWrap" class="bg-preview"><p class="muted">Đang tải…</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:12px">
        <input type="file" id="bgFile" accept="video/mp4,video/webm">
        <button class="btn btn--primary" id="bgUpload" type="button">Tải video mới</button>
        <button class="btn btn--danger" id="bgReset" type="button">Về video mặc định</button>
        <span class="muted" id="bgMsg" style="font-size:10px"></span>
      </div>
      <p class="muted" style="font-size:10px;margin-top:10px">Video lưu trên volume dữ liệu của server; người dùng cần tải lại trang để nhận video mới.</p>
    </div>`;
  }
  async function loadAppearance() {
    const host = document.getElementById('bgAdmin');
    if (!host) return;
    if (role !== 'admin') return;
    const r = await api('/api/admin/background');
    const wrap = document.getElementById('bgPreviewWrap');
    if (!wrap) return;
    if (!r.ok) { wrap.innerHTML = '<p class="muted">Không tải được cấu hình video.</p>'; return; }
    const j = r.data || {};
    wrap.innerHTML = `<video src="${esc(j.src)}" muted loop playsinline controls preload="metadata"></video>
      <p class="muted">${j.isCustom ? 'Video admin · ' + (j.size ? (j.size / 1024 / 1024).toFixed(1) + ' MB' : '') : 'Video mặc định của website'}</p>`;
    document.getElementById('bgUpload').onclick = async () => {
      const file = document.getElementById('bgFile').files[0];
      const msg = document.getElementById('bgMsg');
      if (!file) { msg.textContent = 'Chọn file video trước.'; return; }
      if (file.size > 60 * 1024 * 1024) { msg.textContent = 'File > 60MB.'; return; }
      msg.textContent = 'Đang tải video…';
      const data = await new Promise((resolve) => { const fr = new FileReader(); fr.onload = () => resolve(String(fr.result)); fr.readAsDataURL(file); });
      const d = await api('/api/admin/background', { method: 'POST', body: JSON.stringify({ data, mime: file.type, filename: file.name }) }, 120000);
      if (d.ok) { msg.textContent = 'Đã lưu video mới.'; loadAppearance(); toast('Đã đổi video nền'); }
      else msg.textContent = 'Lỗi: ' + (d.data.error || d.status);
    };
    document.getElementById('bgReset').onclick = async () => {
      if (!confirm('Quay về video nền mặc định?')) return;
      const d = await api('/api/admin/background', { method: 'DELETE' });
      if (d.ok) { toast('Đã về video mặc định'); loadAppearance(); }
      else toast('Không đặt lại được');
    };
  }

  function render() {
    if (!state.loaded) return;
    $('#viewTitle').textContent = VIEWS[view] || 'CMS';
    $('#viewSub').textContent = view === 'settings'
      ? 'Thông tin lưu trữ, sao lưu và quy trình duyệt'
      : view === 'users'
        ? 'Tài khoản người dùng, phân quyền admin/editor và khóa tài khoản'
        : view === 'notifications'
          ? 'Thông báo đối tác, đánh giá và người dùng mới'
          : view === 'music'
            ? 'Thêm nhạc riêng cho từng tỉnh; phát thay nhạc miền khi mở tỉnh'
            : view === 'appearance'
              ? 'Đổi video nền mở đầu/làm nền cho toàn bộ website'
              : view === 'checkins'
                ? 'Người dùng đã check-in ở đâu, ngày nào, ghi chú và ảnh'
                : view === 'wiki'
                  ? 'Tra cứu Wikipedia và tạo bản nháp có nguồn'
            : 'Quản lý bài đăng theo từng phần · chỉ bài published mới hiển thị công khai';
    $$('.side-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.view === view));
    $$('[data-count]').forEach((el) => { el.textContent = countBy(el.dataset.count); });
    $('#cntAll').textContent = posts.length;
    $('#stats').innerHTML = statsHtml();
    const panelView = ['settings', 'insights', 'reviews', 'partnerApps', 'users', 'notifications', 'music', 'appearance', 'checkins', 'wiki'].includes(view);
    $('#stats').hidden = panelView;
    $('#listWrap').hidden = panelView;
    const tb = document.querySelector('.toolbar');
    if (tb) tb.hidden = panelView;
    if (panelView) {
      const oldPanel = $('#settingsPanel'); if (oldPanel) oldPanel.remove();
      $('#stats').insertAdjacentHTML('afterend', '<div id="settingsPanel"></div>');
      const panel = $('#settingsPanel');
      panel.innerHTML = view === 'settings' ? settingsHtml()
        : view === 'insights' ? insightsHtml()
        : view === 'reviews' ? reviewsHtml()
        : view === 'partnerApps' ? partnerAppsHtml()
        : view === 'users' ? usersHtml()
        : view === 'notifications' ? notificationsHtml()
        : view === 'music' ? musicHtml()
        : view === 'checkins' ? checkinsHtml()
        : view === 'wiki' ? wikiHtml()
        : appearanceHtml();
      if (view === 'reviews') loadReviewsInto();
      if (view === 'partnerApps') loadPartnerApps();
      if (view === 'users') loadUsers();
      if (view === 'notifications') loadNotifications();
      if (view === 'music') loadMusic();
      if (view === 'appearance') loadAppearance();
      if (view === 'checkins') loadCheckins();
      if (view === 'wiki') wireWiki();
      $$('#settingsPanel [id^=btn]').forEach((b) => {
        if (b.id === 'btnExport2') b.onclick = exportJson;
        if (b.id === 'btnImport2') b.onclick = () => $('#importFile').click();
        if (b.id === 'btnHealth') b.onclick = async () => { toast((await detectServer()) ? 'Máy chủ CMS đang chạy.' : 'Không thấy máy chủ CMS.'); };
        if (b.id === 'btnClearInsights') b.onclick = () => { if (confirm('Xóa toàn bộ insight trên trình duyệt này?')) { window.Insights && window.Insights.clear(); render(); } };
      });
    } else {
      const old = $('#settingsPanel'); if (old) old.remove();
      renderTable();
    }
  }

  /* ------------------------------------------------------------- editor */
  function openEditor(post) {
    const p = post || { section: view === 'all' ? 'destinations' : view, status: 'draft' };
    $('#editorTitle').textContent = post ? 'Sửa bài' : 'Bài mới';
    $('#fId').value = p.id || '';
    $('#fSection').value = p.section || 'destinations';
    $('#fUnit').value = p.unitId || '';
    $('#fTitle').value = p.title || '';
    $('#fSummary').value = p.summary || '';
    $('#fBody').value = p.body || '';
    $('#fSourceTitle').value = p.sourceTitle || '';
    $('#fSourceUrl').value = p.sourceUrl || '';
    $('#fCheckedAt').value = p.checkedAt || '';
    $('#fCheckedBy').value = p.checkedBy || '';
    $('#fStatus').value = p.status || 'draft';
    $('#fTags').value = Array.isArray(p.tags) ? p.tags.join(', ') : (p.tags || '');
    $('#fImage').value = p.image || '';
    $('#fAccess').value = p.accessibility || '';
    $('#fMedia360').value = p.media360 || '';
    $('#fNotes').value = p.notes || '';
    $('#btnDelete').hidden = !post;
    $('#editor').hidden = false;
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('#fTitle').focus(), 50);
  }

  function closeEditor() {
    $('#editor').hidden = true;
    document.body.style.overflow = '';
  }

  function formPost(statusOverride) {
    const status = statusOverride || $('#fStatus').value;
    const tags = $('#fTags').value.split(',').map((s) => s.trim()).filter(Boolean);
    return {
      id: $('#fId').value || undefined,
      section: $('#fSection').value,
      unitId: $('#fUnit').value,
      title: $('#fTitle').value.trim(),
      summary: $('#fSummary').value.trim(),
      body: $('#fBody').value.trim(),
      sourceTitle: $('#fSourceTitle').value.trim(),
      sourceUrl: $('#fSourceUrl').value.trim(),
      checkedAt: $('#fCheckedAt').value,
      checkedBy: $('#fCheckedBy').value.trim(),
      status,
      tags,
      image: $('#fImage').value.trim(),
      accessibility: $('#fAccess').value.trim(),
      media360: $('#fMedia360').value.trim(),
      notes: $('#fNotes').value.trim(),
      updatedAt: new Date().toISOString(),
      updatedBy: role === 'admin' ? 'admin' : 'editor'
    };
  }

  async function savePost(status) {
    const post = formPost(status);
    if (!post.title) { toast('Cần nhập tiêu đề.'); $('#fTitle').focus(); return; }
    if (post.status === 'published') {
      post.verificationStatus = (post.sourceTitle && post.sourceUrl && post.checkedAt && post.checkedBy) ? 'needs-review' : 'needs-review';
    }
    if (!post.id) post.id = 'post-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
    const r = await api('/api/posts', { method: 'POST', body: JSON.stringify({ post }) });
    if (!r.ok) { toast('Không lưu được: ' + (r.data.error || r.status)); return; }
    posts = (await api('/api/content?all=1')).data.posts || posts;
    closeEditor();
    render();
    toast('Đã lưu: ' + post.title);
  }

  async function deletePost(id) {
    const p = posts.find((x) => x.id === id);
    if (!p || !confirm('Xóa bài “' + p.title + '”? Thao tác không thể hoàn tác.')) return;
    const r = await api('/api/posts/' + encodeURIComponent(id), { method: 'DELETE' });
    if (!r.ok) { toast('Không xóa được.'); return; }
    posts = (await api('/api/content?all=1')).data.posts || posts;
    render();
    toast('Đã xóa bài.');
  }

  async function togglePublish(id) {
    const p = posts.find((x) => x.id === id);
    if (!p) return;
    p.status = p.status !== 'published' ? 'published' : 'draft';
    p.updatedAt = new Date().toISOString();
    const r = await api('/api/posts', { method: 'POST', body: JSON.stringify({ post: p }) });
    if (!r.ok) { toast('Không cập nhật được.'); return; }
    posts = (await api('/api/content?all=1')).data.posts || posts;
    render();
    toast(p.status === 'published' ? 'Đã đăng — bấm “Xem bài ↗” hoặc vào Thêm → Bài viết trên trang chủ.' : 'Đã ẩn bài.');
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify({ version: 3, exportedAt: new Date().toISOString(), posts }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'myvietnam-cms-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function importJson(file) {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || !Array.isArray(data.posts)) throw new Error('invalid');
      if (!confirm('Nhập ' + data.posts.length + ' bài? Dữ liệu hiện tại sẽ bị thay thế.')) return;
      const r = await api('/api/import', { method: 'POST', body: JSON.stringify({ posts: data.posts }) });
      if (!r.ok) throw new Error('server');
      posts = (await api('/api/content?all=1')).data.posts || posts;
      render();
      toast('Đã nhập ' + posts.length + ' bài.');
    } catch (e) {
      toast('File JSON không hợp lệ.');
    }
  }

  /* Nhập file hàng loạt → tự đăng bài (JSON / CSV / Markdown). */
  function parseCsv(text) {
    const lines = String(text || '').split(/\r?\n/).filter((l) => l.trim());
    if (!lines.length) return [];
    const head = lines[0].split(',').map((s) => s.trim().toLowerCase());
    return lines.slice(1).map((line) => {
      const cells = [];
      let cur = '', quoted = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') { if (quoted && line[i + 1] === '"') { cur += '"'; i++; } else quoted = !quoted; }
        else if (ch === ',' && !quoted) { cells.push(cur); cur = ''; }
        else cur += ch;
      }
      cells.push(cur);
      const row = {};
      head.forEach((h, i) => { row[h] = String(cells[i] || '').trim(); });
      return { title: row.title, body: row.body, summary: row.summary, section: row.section || 'guides', unitId: row.unitid || row.unit || '', tags: row.tags ? row.tags.split(';').map((s) => s.trim()).filter(Boolean) : [] };
    });
  }
  function parseMarkdown(text) {
    const raw = String(text || '').trim();
    if (!raw) return [];
    const chunks = raw.split(/\n\s*---\s*\n|\n(?=#\s)/);
    return chunks.map((c) => {
      const lines = c.trim().split(/\r?\n/);
      let title = '';
      if (/^#\s/.test(lines[0])) title = lines.shift().replace(/^#\s*/, '');
      return { title, body: lines.join('\n').trim(), section: 'guides', tags: [] };
    }).filter((p) => p.title && p.body);
  }
  async function bulkImport(file) {
    if (!file) return;
    try {
      const text = await file.text();
      let list = [];
      if (/\.json$/i.test(file.name)) {
        const data = JSON.parse(text);
        list = Array.isArray(data) ? data : (data.posts || []);
      } else if (/\.(csv|tsv)$/i.test(file.name)) {
        list = parseCsv(text);
      } else {
        list = parseMarkdown(text);
      }
      if (!Array.isArray(list) || !list.length) throw new Error('empty');
      if (!confirm('Tìm thấy ' + list.length + ' bài. Tự đăng tất cả lên website?')) return;
      const r = await api('/api/posts/bulk', { method: 'POST', body: JSON.stringify({ posts: list, publish: true }) });
      if (!r.ok) throw new Error('server');
      posts = (await api('/api/content?all=1')).data.posts || posts;
      render();
      toast('Đã tự đăng ' + r.data.count + ' bài.');
    } catch (e) {
      toast('File không hợp lệ hoặc không có bài nào.');
    }
  }

  /* ------------------------------------------------------------- events */
  $('#lockTabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-lock-mode]');
    if (!b) return;
    loginMode = b.dataset.lockMode === 'account' ? 'account' : 'pass';
    $$('#lockTabs [data-lock-mode]').forEach((x) => x.classList.toggle('is-active', x === b));
    $('#passFields').hidden = loginMode !== 'pass';
    $('#accountFields').hidden = loginMode !== 'account';
    const first = loginMode === 'pass' ? $('#passInput') : $('#emailInput');
    if (first) first.focus();
    $('#loginErr').textContent = '';
  });
  $('#loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#loginBtn');
    btn.disabled = true;
    $('#loginErr').textContent = '';
    try {
      if (loginMode === 'account') {
        await login('', { email: $('#emailInput').value.trim(), password: $('#accountPass').value });
      } else {
        await login($('#passInput').value);
      }
    } catch (err) {
      $('#loginErr').textContent = err.message || 'Không đăng nhập được.';
      if (loginMode === 'account') $('#accountPass').select(); else $('#passInput').select();
    } finally { btn.disabled = false; }
  });

  $('#sideNav').addEventListener('click', (e) => {
    const b = e.target.closest('[data-view]');
    if (!b) return;
    view = b.dataset.view;
    render();
  });

  $('#searchInput').addEventListener('input', (e) => { query = e.target.value.trim(); render(); });
  $('#statusFilter').addEventListener('change', (e) => { statusFilter = e.target.value; render(); });
  $('#btnRefresh').addEventListener('click', async () => {
    const r = await api('/api/content?all=1');
    if (r.ok) posts = r.data.posts || posts;
    await refreshNotify();
    render(); toast('Đã làm mới.');
  });
  $('#btnNew').addEventListener('click', () => openEditor(null));
  $('#btnCloseEditor').addEventListener('click', closeEditor);
  $('#btnSaveDraft').addEventListener('click', () => savePost('draft'));
  $('#editorForm').addEventListener('submit', (e) => { e.preventDefault(); savePost($('#fStatus').value); });
  $('#btnDelete').addEventListener('click', () => {
    const id = $('#fId').value;
    if (id) deletePost(id).then(closeEditor);
  });
  $('#postRows').addEventListener('click', (e) => {
    const edit = e.target.closest('[data-edit]');
    const del = e.target.closest('[data-del]');
    const pub = e.target.closest('[data-publish]');
    const unpub = e.target.closest('[data-unpublish]');
    if (edit) openEditor(posts.find((p) => p.id === edit.dataset.edit));
    if (del) deletePost(del.dataset.del);
    if (pub) togglePublish(pub.dataset.publish);
    if (unpub) togglePublish(unpub.dataset.unpublish);
  });
  $('#btnExport').addEventListener('click', exportJson);
  $('#btnImport').addEventListener('click', () => $('#importFile').click());
  $('#importFile').addEventListener('change', (e) => { importJson(e.target.files[0]); e.target.value = ''; });
  $('#btnBulk').addEventListener('click', () => $('#bulkFile').click());
  $('#bulkFile').addEventListener('change', (e) => { bulkImport(e.target.files[0]); e.target.value = ''; });
  $('#btnLogout').addEventListener('click', async () => {
    if (token) { try { await api('/api/logout', { method: 'POST' }); } catch (e) {} }
    token = ''; sessionStorage.removeItem(TOKEN_KEY); sessionStorage.removeItem('myvietnam.cms.role');
    location.reload();
  });
  $('#editor').addEventListener('click', (e) => { if (e.target === $('#editor')) closeEditor(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#editor').hidden) closeEditor();
  });

  showGate();
})();
