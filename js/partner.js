/* ==========================================================================
   My VIETNAM 3.0 — Partner portal client
   Server: /api/partners (lưu data/partners/partners.json). Fallback localStorage.
   ========================================================================== */
(function () {
  'use strict';
  const LS = 'myvietnam.partners';
  const LAST = 'myvietnam.partner.lastCode';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (s, r) => (r || document).querySelector(s);
  const STATUS = { pending: 'Chờ duyệt', approved: 'Đã duyệt', rejected: 'Từ chối' };

  function local() { try { const a = JSON.parse(localStorage.getItem(LS) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function saveLocal(a) { localStorage.setItem(LS, JSON.stringify(a.slice(-200))); }
  function code() { return 'PT-LOCAL-' + Math.random().toString(36).slice(2, 6).toUpperCase(); }
  async function api(path, opts) {
    try {
      const r = await fetch(path, Object.assign({ headers: { 'Content-Type': 'application/json' } }, opts || {}));
      const j = await r.json().catch(() => ({}));
      return { ok: r.ok, status: r.status, data: j };
    } catch (e) { return { ok: false, status: 0, data: {} }; }
  }
  function readFiles(input, maxCount, maxBytes) {
    return new Promise((resolve) => {
      const files = Array.from(input.files || []).slice(0, maxCount);
      if (!files.length) return resolve([]);
      const out = [];
      let left = files.length;
      files.forEach((f) => {
        if (f.size > maxBytes) { left--; return; }
        const fr = new FileReader();
        fr.onload = () => { out.push(String(fr.result)); if (--left === 0) resolve(out); };
        fr.onerror = () => { if (--left === 0) resolve(out); };
        fr.readAsDataURL(f);
      });
      if (left === 0) resolve(out);
    });
  }
  function val(fd, k) { return String(fd.get(k) || '').trim(); }

  $('#partnerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const msg = $('#formMsg');
    if (!form.consent.checked) { msg.textContent = 'Cần đồng ý điều kiện lưu và kiểm duyệt.'; return; }
    const btn = form.querySelector('button[type=submit]'); btn.disabled = true; msg.textContent = 'Đang gửi…';
    const fd = new FormData(form);
    const body = {
      type: val(fd, 'type'), name: val(fd, 'name'), contact: val(fd, 'contact'), email: val(fd, 'email'),
      phone: val(fd, 'phone'), website: val(fd, 'website'), unitId: val(fd, 'unitId'),
      placeName: val(fd, 'placeName'), address: val(fd, 'address'), hours: val(fd, 'hours'),
      price: val(fd, 'price'), description: val(fd, 'description'),
      images: await readFiles(form.images, 4, 1.2 * 1024 * 1024),
      documents: await readFiles(form.documents, 3, 1.5 * 1024 * 1024)
    };
    let item = null;
    const r = await api('/api/partners', { method: 'POST', body: JSON.stringify(body) });
    if (r.ok) item = r.data.item;
    else {
      const c = code();
      item = Object.assign({ id: 'local-' + Date.now(), code: c, status: 'pending', interest: 0, adminNote: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }, body);
      const all = local(); all.unshift(item); saveLocal(all);
    }
    localStorage.setItem(LAST, item.code);
    $('#codeValue').textContent = item.code;
    $('#codeBox').hidden = false;
    msg.textContent = 'Đã gửi hồ sơ. Lưu mã để theo dõi.';
    btn.disabled = false;
    form.reset();
    renderApproved();
  });

  $('#copyCode').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText($('#codeValue').textContent); $('#copyCode').textContent = 'Đã sao chép'; }
    catch (e) { $('#copyCode').textContent = 'Không sao chép được'; }
  });

  function statusCard(p) {
    return `<div class="p-card"><p><b>${esc(p.name || p.placeName || 'Hồ sơ')}</b> · <span class="p-status ${esc(p.status)}">${esc(STATUS[p.status] || p.status)}</span></p>
      <p>Mã: <b>${esc(p.code)}</b></p>
      ${p.placeName ? `<p>Địa điểm: ${esc(p.placeName)}</p>` : ''}
      ${p.hours ? `<p>Giờ: ${esc(p.hours)}</p>` : ''}
      ${p.price ? `<p>Giá: ${esc(p.price)}</p>` : ''}
      ${p.interest != null ? `<p>Lượt quan tâm: <b>${esc(p.interest)}</b></p>` : ''}
      ${p.adminNote ? `<p>Ghi chú từ ban biên tập: ${esc(p.adminNote)}</p>` : ''}
      <p style="color:#6E8578">Cập nhật: ${esc((p.updatedAt || p.createdAt || '').slice(0, 10))}</p></div>`;
  }

  $('#statusForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const c = e.currentTarget.code.value.trim().toUpperCase();
    const host = $('#statusResult');
    if (!c) return;
    host.innerHTML = '<p class="p-empty">Đang kiểm tra…</p>';
    const r = await api('/api/partners?code=' + encodeURIComponent(c));
    if (r.ok && r.data.item) { host.innerHTML = statusCard(r.data.item); return; }
    const p = local().find((x) => x.code === c);
    host.innerHTML = p ? statusCard(p) : '<div class="p-card">Không tìm thấy mã hồ sơ. Kiểm tra lại hoặc gửi hồ sơ mới.</div>';
  });

  $('#updateForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const msg = $('#updateMsg');
    const codeVal = form.code.value.trim().toUpperCase();
    const body = { code: codeVal, hours: form.hours.value.trim(), price: form.price.value.trim(), description: form.description.value.trim() };
    msg.textContent = 'Đang gửi…';
    const r = await api('/api/partners/update', { method: 'POST', body: JSON.stringify(body) });
    if (r.ok) { msg.textContent = 'Đã gửi cập nhật — hồ sơ chờ duyệt lại.'; form.reset(); return; }
    const all = local();
    const p = all.find((x) => x.code === codeVal);
    if (!p) { msg.textContent = 'Không tìm thấy mã hồ sơ.'; return; }
    ['hours', 'price', 'description'].forEach((k) => { if (body[k]) p[k] = body[k]; });
    p.status = 'pending'; p.updatedAt = new Date().toISOString(); saveLocal(all);
    msg.textContent = 'Đã gửi cập nhật (chế độ trình duyệt) — chờ duyệt.';
    form.reset();
  });

  async function approved() {
    const r = await api('/api/partners?approved=1');
    if (r.ok && Array.isArray(r.data.items)) return r.data.items;
    return local().filter((x) => x.status === 'approved');
  }
  async function renderApproved() {
    const host = $('#partnerList');
    const list = await approved();
    if (!list.length) { host.innerHTML = '<p class="p-empty">Chưa có đối tác được duyệt.</p>'; return; }
    host.innerHTML = list.map((p) => `<article class="p-partner">
      ${p.images && p.images[0] ? `<img src="${esc(p.images[0])}" alt="" loading="lazy">` : '<div style="height:150px;background:#DCE8DF"></div>'}
      <div class="p-partner-body"><span class="p-status approved">${esc(p.type || 'Đối tác')}</span>
        <h3>${esc(p.name)}</h3>
        ${p.placeName ? `<p>${esc(p.placeName)}</p>` : ''}
        ${p.address ? `<p>${esc(p.address)}</p>` : ''}
        ${p.hours ? `<p>Giờ: ${esc(p.hours)}</p>` : ''}
        ${p.price ? `<p>Giá: ${esc(p.price)}</p>` : ''}
        <div class="p-row"><span class="p-interest">♥ <b data-interest="${esc(p.id)}">${esc(p.interest || 0)}</b> lượt quan tâm</span>
        <button class="p-btn" type="button" data-like="${esc(p.id)}">Quan tâm</button></div>
      </div></article>`).join('');
    host.querySelectorAll('[data-like]').forEach((b) => b.addEventListener('click', async () => {
      const id = b.dataset.like;
      const r = await api('/api/partners/interest', { method: 'POST', body: JSON.stringify({ id }) });
      let n = null;
      if (r.ok) n = r.data.interest;
      else {
        const all = local();
        const p = all.find((x) => x.id === id);
        if (p) { p.interest = (p.interest || 0) + 1; n = p.interest; saveLocal(all); }
      }
      if (n != null) { const el = host.querySelector('[data-interest="' + CSS.escape(id) + '"]'); if (el) el.textContent = n; b.disabled = true; b.textContent = 'Đã quan tâm'; }
    }));
  }

  try { const last = localStorage.getItem(LAST); if (last) { $('#statusForm').code.value = last; $('#updateForm').code.value = last; } } catch (e) {}
  renderApproved();
})();
