/* ==========================================================================
   My VIETNAM — tài khoản người dùng
   - Đăng ký / đăng nhập qua /api/auth/*, token lưu localStorage.
   - AI và check-in yêu cầu tài khoản; các tính năng khác vẫn dùng tự do.
   ========================================================================== */
(function () {
  'use strict';
  const KEY = 'myvietnam.auth.token';
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let token = '';
  try { token = localStorage.getItem(KEY) || ''; } catch (e) {}
  let user = null;
  let mode = 'login';
  let reason = '';
  let overlay = null;
  let busy = false;
  const subs = [];

  function emit() { subs.forEach((f) => { try { f(user); } catch (e) {} }); }
  function saveToken(t) {
    token = t || '';
    try { t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY); } catch (e) {}
  }
  async function api(path, opts) {
    const o = Object.assign({ headers: { 'Content-Type': 'application/json' } }, opts || {});
    if (token) o.headers.Authorization = 'Bearer ' + token;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 15000);
    try {
      const r = await fetch(path, Object.assign(o, { signal: ctl.signal }));
      const data = await r.json().catch(() => ({}));
      return { ok: r.ok, status: r.status, data };
    } finally { clearTimeout(timer); }
  }

  function button() {
    const label = $('#accountLabel');
    const ico = $('#accountIco');
    const btn = $('#accountBtn');
    if (!label || !ico || !btn) return;
    if (user) {
      const short = String(user.name || user.email || 'Tài khoản').trim().split(/\s+/).slice(-1)[0];
      label.textContent = short.length > 12 ? short.slice(0, 12) + '…' : short;
      ico.textContent = String(user.name || user.email || 'U').trim().charAt(0).toUpperCase();
      btn.classList.add('is-authed');
      btn.setAttribute('aria-label', 'Tài khoản ' + (user.name || user.email));
    } else {
      label.textContent = 'Đăng nhập';
      ico.textContent = '◉';
      btn.classList.remove('is-authed');
      btn.setAttribute('aria-label', 'Đăng nhập hoặc đăng ký');
    }
  }

  function build() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'auth-overlay';
    overlay.id = 'authOverlay';
    overlay.hidden = true;
    overlay.innerHTML = `
      <div class="auth-backdrop" data-auth-close></div>
      <section class="auth-card" role="dialog" aria-modal="true" aria-labelledby="authTitle">
        <button class="auth-x" type="button" data-auth-close aria-label="Đóng">✕</button>
        <div class="auth-brand"><img class="auth-mark" src="img/logo-mark.png" alt="My VIETNAM"><span><strong>My VIETNAM</strong><small>Tài khoản hành trình</small></span></div>
        <h2 id="authTitle">Đăng nhập</h2>
        <p class="auth-reason" id="authReason" hidden></p>
        <div class="auth-tabs" id="authTabs">
          <button type="button" data-auth-tab="login" class="is-active">Đăng nhập</button>
          <button type="button" data-auth-tab="register">Đăng ký mới</button>
        </div>
        <form class="auth-form" id="authForm" autocomplete="on">
          <label class="auth-field" id="authNameField" hidden>Họ tên
            <input name="name" type="text" maxlength="80" autocomplete="name" placeholder="Nguyễn Văn A">
          </label>
          <label class="auth-field">Email
            <input name="email" type="email" maxlength="160" autocomplete="email" placeholder="ban@example.com" required>
          </label>
          <label class="auth-field">Mật khẩu
            <input name="password" type="password" minlength="8" maxlength="200" autocomplete="current-password" placeholder="Tối thiểu 8 ký tự" required>
          </label>
          <button class="auth-submit" id="authSubmit" type="submit">Đăng nhập</button>
          <p class="auth-msg" id="authMsg" role="alert"></p>
        </form>
        <div class="auth-account" id="authAccount" hidden>
          <div class="auth-account-head"><span id="authAvatar">U</span><div><strong id="authName">—</strong><small id="authEmail">—</small></div></div>
          <span class="auth-role" id="authRole">Thành viên</span>
          <button class="auth-submit auth-submit--ghost" id="authLogout" type="button">Đăng xuất</button>
        </div>
        <p class="auth-note">Tài khoản dùng cho trợ lý AI và check-in/hộ chiếu. Bản đồ, cẩm nang, câu chuyện và ảnh vẫn dùng tự do.</p>
      </section>`;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => { if (e.target.closest('[data-auth-close]')) close(); });
    $('#authTabs', overlay).addEventListener('click', (e) => {
      const b = e.target.closest('[data-auth-tab]');
      if (b) setMode(b.dataset.authTab);
    });
    $('#authForm', overlay).addEventListener('submit', submit);
    $('#authLogout', overlay).addEventListener('click', logout);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay && !overlay.hidden) close(); });
  }

  function setMode(next) {
    mode = next === 'register' ? 'register' : 'login';
    if (!overlay) return;
    $('#authTitle', overlay).textContent = mode === 'register' ? 'Tạo tài khoản' : 'Đăng nhập';
    $('#authSubmit', overlay).textContent = mode === 'register' ? 'Tạo tài khoản' : 'Đăng nhập';
    $('#authNameField', overlay).hidden = mode !== 'register';
    const pw = $('input[name="password"]', overlay);
    if (pw) pw.autocomplete = mode === 'register' ? 'new-password' : 'current-password';
    overlay.querySelectorAll('[data-auth-tab]').forEach((b) => b.classList.toggle('is-active', b.dataset.authTab === mode));
    $('#authMsg', overlay).textContent = '';
  }

  function accountView() {
    if (!overlay) return;
    const form = $('#authForm', overlay);
    const acc = $('#authAccount', overlay);
    const tabs = $('#authTabs', overlay);
    const title = $('#authTitle', overlay);
    const note = $('.auth-note', overlay);
    form.hidden = !!user;
    acc.hidden = !user;
    tabs.hidden = !!user;
    title.textContent = user ? 'Tài khoản của bạn' : (mode === 'register' ? 'Tạo tài khoản' : 'Đăng nhập');
    if (user) {
      $('#authAvatar', overlay).textContent = String(user.name || user.email || 'U').charAt(0).toUpperCase();
      $('#authName', overlay).textContent = user.name || 'Thành viên';
      $('#authEmail', overlay).textContent = user.email || '';
      $('#authRole', overlay).textContent = user.role === 'admin' ? 'Quản trị' : user.role === 'editor' ? 'Biên tập' : 'Thành viên';
    }
    note.textContent = user
      ? 'Dữ liệu check-in và đánh giá của bạn được lưu trên máy chủ khi có kết nối.'
      : 'Tài khoản dùng cho trợ lý AI và check-in/hộ chiếu. Bản đồ, cẩm nang, câu chuyện và ảnh vẫn dùng tự do.';
  }

  function open(nextMode, nextReason) {
    build();
    if (nextMode) mode = nextMode;
    reason = nextReason || '';
    const reasonEl = $('#authReason', overlay);
    reasonEl.hidden = !reason;
    reasonEl.textContent = reason;
    overlay.hidden = false;
    document.body.classList.add('auth-open');
    setMode(mode);
    accountView();
    if (!user) setTimeout(() => $('input[name="email"]', overlay).focus(), 120);
  }

  function close() {
    if (!overlay) return;
    overlay.hidden = true;
    document.body.classList.remove('auth-open');
  }

  async function submit(e) {
    e.preventDefault();
    if (busy || !overlay) return;
    const form = e.currentTarget;
    const msg = $('#authMsg', overlay);
    const btn = $('#authSubmit', overlay);
    const name = String(form.name.value || '').trim();
    const email = String(form.email.value || '').trim();
    const password = String(form.password.value || '');
    if (mode === 'register' && name.length < 2) { msg.textContent = 'Nhập họ tên (ít nhất 2 ký tự).'; return; }
    if (!email || !password) { msg.textContent = 'Nhập email và mật khẩu.'; return; }
    if (mode === 'register' && password.length < 8) { msg.textContent = 'Mật khẩu cần ít nhất 8 ký tự.'; return; }
    busy = true; btn.disabled = true; msg.textContent = 'Đang xử lý…';
    try {
      const r = await api(mode === 'register' ? '/api/auth/register' : '/api/auth/login', {
        method: 'POST', body: JSON.stringify({ name, email, password })
      });
      if (!r.ok || !r.data.token) {
        const map = {
          'email-exists': 'Email này đã được đăng ký.',
          'email-invalid': 'Email không hợp lệ.',
          'password-too-short': 'Mật khẩu cần ít nhất 8 ký tự.',
          'name-required': 'Nhập họ tên.',
          'wrong-credentials': 'Email hoặc mật khẩu không đúng.',
          'account-banned': 'Tài khoản đã bị khóa.',
          'too-many-attempts': 'Thử quá nhiều lần. Chờ một phút rồi thử lại.',
          'too-many-registrations': 'Đã đạt giới hạn đăng ký. Thử lại sau.'
        };
        msg.textContent = map[r.data.error] || 'Không kết nối được máy chủ. Kiểm tra lại sau.';
        return;
      }
      saveToken(r.data.token);
      user = r.data.user;
      button(); emit();
      msg.textContent = mode === 'register' ? 'Đã tạo tài khoản.' : 'Đã đăng nhập.';
      accountView();
      setTimeout(close, 500);
    } catch (err) {
      msg.textContent = 'Không kết nối được máy chủ.';
    } finally { busy = false; btn.disabled = false; }
  }

  async function logout() {
    try { await api('/api/auth/logout', { method: 'POST' }); } catch (e) {}
    saveToken('');
    user = null;
    button(); emit();
    if (overlay) { setMode('login'); accountView(); close(); }
  }

  async function boot() {
    button();
    if (!token) return;
    try {
      const r = await api('/api/auth/me');
      if (r.ok && r.data.user) { user = r.data.user; button(); emit(); }
      else { saveToken(''); button(); }
    } catch (e) {}
  }

  const btn = $('#accountBtn');
  if (btn) btn.addEventListener('click', () => open(user ? null : 'login'));
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-auth-open]');
    if (b) { e.preventDefault(); open(b.dataset.authOpen || 'login'); }
  });

  window.Auth = {
    open, close, logout,
    get user() { return user; },
    get token() { return token; },
    isLoggedIn: () => !!user,
    require(feature) {
      if (user) return true;
      open('login', feature === 'ai'
        ? 'Đăng nhập để dùng trợ lý AI và lập lịch trình cùng AI.'
        : 'Đăng nhập để check-in và lưu chuyến đi vào hộ chiếu của bạn.');
      return false;
    },
    headers() { return token ? { Authorization: 'Bearer ' + token } : {}; },
    api,
    onChange(fn) { if (typeof fn === 'function') subs.push(fn); }
  };

  boot();
})();
