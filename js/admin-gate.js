/* ==========================================================================
   My VIETNAM 3.0 — admin gate
   Cửa vào ẩn: Ctrl+Shift+A hoặc bấm 3 lần vào chấm nhỏ ở góc trái dưới.
   Không có mật khẩu/hash trong mã nguồn; chỉ xác thực qua server.
   ========================================================================== */
(function () {
  'use strict';
  const TOKEN_KEY = 'myvietnam.cms.token';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let modal = null, hits = 0, hitTimer = null;

  function isAuthed() {
    return !!sessionStorage.getItem(TOKEN_KEY);
  }

  async function serverUp() {
    try {
      const r = await fetch('/api/health', { cache: 'no-store' });
      return r.ok && !!(await r.json()).ok;
    } catch (e) { return false; }
  }

  function build() {
    if (modal) return modal;
    modal = document.createElement('div');
    modal.className = 'admin-gate';
    modal.id = 'adminGate';
    modal.hidden = true;
    modal.innerHTML = `
      <form class="ag-card" id="agForm" autocomplete="off">
        <button class="ag-close" type="button" aria-label="Đóng" id="agClose">✕</button>
        <div class="ag-brand"><img class="ag-logo" src="img/logo-mark.png" alt="My VIETNAM"><div><strong>My VIETNAM</strong><small>Admin access</small></div></div>
        <h2>Khu vực quản trị</h2>
        <p>Nhập mã quản trị để mở CMS. Mã được xác thực ở máy chủ, không lưu trong JavaScript phía client.</p>
        <label for="agPass">Mã quản trị</label>
        <input id="agPass" type="password" maxlength="64" placeholder="********" required>
        <button type="submit" id="agSubmit">Mở CMS</button>
        <div class="ag-err" id="agErr" role="alert"></div>
        <div class="ag-note" id="agNote">Đang kiểm tra máy chủ…</div>
      </form>`;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeGate(); });
    document.getElementById('agClose').addEventListener('click', closeGate);
    document.getElementById('agForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('agSubmit');
      btn.disabled = true; document.getElementById('agErr').textContent = '';
      try {
        const code = document.getElementById('agPass').value;
        if (!(await serverUp())) throw new Error('Máy chủ CMS chưa chạy. Không thể đăng nhập.');
        const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ passcode: code }) });
        if (!r.ok) throw new Error(r.status === 429 ? 'Sai quá nhiều lần. Thử lại sau 1 phút.' : 'Mã quản trị không đúng.');
        const j = await r.json();
        sessionStorage.setItem(TOKEN_KEY, j.token);
        location.href = '/admin/cms.html';
      } catch (err) {
        document.getElementById('agErr').textContent = err.message || 'Không đăng nhập được.';
        document.getElementById('agPass').select();
      } finally { btn.disabled = false; }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeGate(); });
    return modal;
  }

  async function openGate() {
    if (isAuthed()) { location.href = '/admin/cms.html'; return; }
    build().hidden = false;
    document.body.style.overflow = 'hidden';
    const up = await serverUp();
    document.getElementById('agNote').textContent = up
      ? 'Máy chủ CMS đang chạy — dữ liệu lưu file trên máy chủ.'
      : 'Không thấy máy chủ CMS. CMS không có chế độ lưu tạm trong trình duyệt.';
    document.getElementById('agSubmit').disabled = !up;
    setTimeout(() => document.getElementById('agPass').focus(), 60);
  }

  function closeGate() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    document.getElementById('agPass').value = '';
    document.getElementById('agErr').textContent = '';
  }

  function installHiddenTrigger() {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'admin-dot';
    dot.setAttribute('aria-label', 'Quản trị');
    dot.title = '';
    dot.addEventListener('click', () => {
      hits++;
      clearTimeout(hitTimer);
      hitTimer = setTimeout(() => { hits = 0; }, 1500);
      if (hits >= 3) { hits = 0; openGate(); }
    });
    document.body.appendChild(dot);
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        openGate();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installHiddenTrigger);
  else installHiddenTrigger();
  window.AdminGate = { open: openGate, close: closeGate };
})();
