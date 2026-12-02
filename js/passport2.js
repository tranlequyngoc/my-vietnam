/* ==========================================================================
   My VIETNAM — passport2.js
   MY VIETNAM PASSPORT 2.0 · Hộ chiếu du lịch số.

   Khác biệt cốt lõi so với bản cũ: con dấu KHÔNG còn được cấp chỉ vì mở hồ sơ
   địa danh. "Đã tìm hiểu" (xem trên web) và "đã đến" (xác thực) là hai trạng
   thái tách biệt. Con dấu xác thực chỉ có khi người dùng xác nhận chuyến đi:
     · GPS ưu tiên: phải đang ở trong khung bao đơn vị hành chính.
     · Tự khai: ngày đi + ghi chú + ảnh kỷ niệm (nén trước khi lưu).

   Gồm: 5 cấp độ thành tích · thẻ thành tích PNG · xuất hộ chiếu PDF ·
   mã QR chia sẻ (tự sinh, không CDN) · nhật ký chuyến đi · bộ sưu tập đặc sản
   & di sản · bản đồ những nơi đã khám phá.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const toast = (m, g) => (window.App && window.App.toast ? window.App.toast(m, g) : null);

  const K = 'myvietnam.v2.';
  const store = {
    get(k, f) { try { const v = localStorage.getItem(K + k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
    set(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };

  const U = () => window.App.UNITS;
  const unitKeys = () => window.App.allUnitKeys();
  const studiedIn = (k) => ((window.App.state.viewed || {})[k] || []);

  let visited = store.get('visited', {});
  if (!visited || typeof visited !== 'object' || Array.isArray(visited)) visited = {};
  let achievements = store.get('achievements', {});
  if (!achievements || typeof achievements !== 'object' || Array.isArray(achievements)) achievements = {};
  let shared = null;          // mảng unit key đọc từ #passport=… (chế độ chỉ xem)
  let collTab = 'food';

  /* ------------------------------------------------------------- cấp độ */
  const LEVELS = [
    { id: 'explorer', name: 'Explorer', vi: 'Nhà khám phá', ico: '🧭', kind: 'units', need: 3, desc: 'Khám phá 3 địa phương' },
    { id: 'adventurer', name: 'Adventurer', vi: 'Nhà phiêu lưu', ico: '🎒', kind: 'units', need: 10, desc: 'Khám phá 10 địa phương' },
    { id: 'culture', name: 'Culture Lover', vi: 'Người mê di sản', ico: '🏛', kind: 'heritage', need: 5, desc: 'Hoàn thành 5 thử thách di sản' },
    { id: 'food', name: 'Food Hunter', vi: 'Thợ săn ẩm thực', ico: '🍜', kind: 'foods', need: 10, desc: 'Khám phá 10 món đặc sản' },
    { id: 'master', name: 'Vietnam Master', vi: 'Bậc thầy Việt Nam', ico: '👑', kind: 'units', need: 34, desc: 'Hoàn thành hành trình 34 đơn vị' }
  ];

  const visitedKeys = () => Object.keys(visited).filter((k) => U()[k]);
  const count = () => visitedKeys().length;
  const entry = (k) => visited[k] || null;

  function heritageInUnit(k) {
    return window.App.unitDestinations(k).filter((x) => x.dest.cat === 'di-san').map((x) => x.dest.name);
  }

  /* Di sản đã khám phá = điểm di sản bạn đã mở hồ sơ, tại đơn vị bạn đã đến. */
  function heritageDone() {
    let n = 0;
    visitedKeys().forEach((k) => {
      const studied = studiedIn(k);
      n += heritageInUnit(k).filter((name) => studied.indexOf(name) >= 0).length;
    });
    return n;
  }

  function foodsCollected() {
    const set = {};
    visitedKeys().forEach((k) => (U()[k].foods || []).forEach((f) => { set[f] = 1; }));
    return Object.keys(set);
  }

  const VALUE = { units: count, heritage: heritageDone, foods: () => foodsCollected().length };

  function checkAchievements() {
    const newly = [];
    LEVELS.forEach((l) => {
      if (achievements[l.id]) return;
      if (VALUE[l.kind]() >= l.need) { achievements[l.id] = Date.now(); newly.push(l); }
    });
    if (newly.length) {
      store.set('achievements', achievements);
      newly.forEach((l) => {
        const extra = l.kind === 'units' ? ' — mở “Hành trình” để xem lại bản đồ, nhật ký và ảnh chuyến đi.' : '';
        toast('Mở khoá thành tích: ' + l.name + ' · ' + l.vi + extra, true);
      });
    }
    return newly;
  }

  /* ------------------------------------------------------- lưu / xác nhận */
  function saveVisited(obj) {
    try { localStorage.setItem(K + 'visited', JSON.stringify(obj)); visited = obj; return true; }
    catch (e) { return false; }
  }

  /* Đồng bộ check-in với tài khoản trên máy chủ (nếu đã đăng nhập). */
  function pushVisit(key, rec) {
    if (!window.Auth || !window.Auth.user || !key || !rec) return;
    try {
      fetch('/api/me/visits', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, window.Auth.headers()),
        body: JSON.stringify({ unitId: key, record: rec })
      }).catch(function () {});
    } catch (e) {}
  }
  async function syncFromServer() {
    if (!window.Auth || !window.Auth.user) return;
    try {
      const r = await fetch('/api/me/visits', { headers: window.Auth.headers(), cache: 'no-store' });
      if (!r.ok) return;
      const remote = (await r.json()).items || {};
      let changed = false;
      Object.keys(remote).forEach((k) => {
        if (!U()[k]) return;
        const local = visited[k];
        const rt = Date.parse(remote[k].updatedAt || 0) || 0;
        const lt = Number(local && local.updatedAt) || 0;
        if (!local || rt > lt) { visited[k] = remote[k]; changed = true; }
        else if (lt > rt) pushVisit(k, local);
      });
      Object.keys(visited).forEach((k) => { if (!remote[k]) pushVisit(k, visited[k]); });
      if (changed) {
        saveVisited(visited);
        checkAchievements();
        if (window.App.refreshStampCount) window.App.refreshStampCount();
        if (window.App.paintMap) window.App.paintMap(true);
        if ($('#passport') && $('#passport').classList.contains('open')) render();
      }
    } catch (e) {}
  }

  function visit(key, payload) {
    if (window.Auth && !window.Auth.require('checkin')) return null;
    if (!U()[key]) return null;
    const prev = visited[key] || {};
    const rec = {
      date: (payload && payload.date) || new Date().toISOString().slice(0, 10),
      note: ((payload && payload.note) || '').slice(0, 280),
      photo: (payload && payload.photo) || null,
      method: (payload && payload.method) || 'manual',
      at: (payload && payload.at) || null,
      createdAt: prev.createdAt || Date.now(),
      updatedAt: Date.now()
    };
    let next = Object.assign({}, visited, { [key]: rec });
    if (!saveVisited(next) && rec.photo) {
      rec.photo = null;
      saveVisited(Object.assign({}, visited, { [key]: rec }));
      toast('Ảnh quá lớn để lưu — đã ghi nhận chuyến đi không kèm ảnh');
    }
    checkAchievements();
    pushVisit(key, visited[key]);
    if (window.App.refreshStampCount) window.App.refreshStampCount();
    if (window.App.paintMap) window.App.paintMap(true);
    if ($('#passport').classList.contains('open')) render();
    toast('Đã ghi nhận bạn đến ' + U()[key].name, true);
    return rec;
  }

  function fmtDate(iso) {
    if (!iso) return '';
    const p = String(iso).split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso;
  }

  /* ---------------------------------------------------------- overlay xác nhận */
  let sheet = null, sheetKey = null, photoData = null;

  function buildSheet() {
    if (sheet) return sheet;
    sheet = document.createElement('section');
    sheet.className = 'visit';
    sheet.id = 'visitSheet';
    sheet.setAttribute('aria-hidden', 'true');
    sheet.innerHTML = '<div class="visit-backdrop" data-visit-close></div><div class="visit-box" role="dialog" aria-modal="true"></div>';
    document.body.appendChild(sheet);
    sheet.querySelector('[data-visit-close]').addEventListener('click', closeVisit);
    return sheet;
  }

  const box = () => sheet.querySelector('.visit-box');

  function openVisit(key) {
    if (window.Auth && !window.Auth.require('checkin')) return;
    if (!U()[key]) return;
    if (visited[key]) { toast('Bạn đã xác nhận đến ' + U()[key].name); return; }
    buildSheet();
    sheetKey = key;
    photoData = null;
    sheet.classList.add('open');
    sheet.setAttribute('aria-hidden', 'false');
    document.body.classList.add('panel-open');
    const u = U()[key];
    box().innerHTML = `
      <header class="visit-head">
        <div>
          <p class="visit-eyebrow">Xác nhận chuyến đi</p>
          <h3>Tôi đã đến <span>${esc(u.name)}</span></h3>
        </div>
        <button class="visit-x" data-visit-close aria-label="Đóng">✕</button>
      </header>
      <div class="visit-body">
        <div class="visit-gps"><span class="vg-spin"></span> Đang xác định vị trí của bạn…</div>
        <p class="visit-hint">Con dấu hộ chiếu chỉ được cấp khi bạn thực sự có mặt — không cấp chỉ vì đã mở hồ sơ trên web.</p>
      </div>`;
    bindSheetClose();
    runGps(key);
  }

  function closeVisit() {
    if (!sheet) return;
    sheet.classList.remove('open');
    sheet.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.drawer.open') && !document.querySelector('#modal:not([hidden])')) {
      document.body.classList.remove('panel-open');
    }
  }

  function bindSheetClose() {
    $$('[data-visit-close]', sheet).forEach((b) => b.addEventListener('click', closeVisit));
  }

  const haversine = (a, b) => {
    const R = 6371, r = Math.PI / 180;
    const dLat = (b[0] - a[0]) * r, dLon = (b[1] - a[1]) * r;
    const s = Math.sin(dLat / 2) ** 2 +
      Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
  };

  function runGps(key) {
    const geo = window.App.unitGeo(key);
    const u = U()[key];

    if (!navigator.geolocation) {
      return renderForm(key, 'Thiết bị/trình duyệt không hỗ trợ định vị. Bạn tự khai chuyến đi nhé.', 'manual', null);
    }

    let settled = false;
    const fallback = (msg) => {
      if (settled) return;
      settled = true;
      renderForm(key, msg, 'manual', null);
    };
    const timer = setTimeout(() => fallback('Hết thời gian chờ định vị — bạn có thể tự khai.'), 9000);

    navigator.geolocation.getCurrentPosition((pos) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const lat = pos.coords.latitude, lon = pos.coords.longitude;
      const pad = 0.02;   // ~2 km dung sai biên
      const inside = lat >= geo.minLat - pad && lat <= geo.maxLat + pad &&
        lon >= geo.minLon - pad && lon <= geo.maxLon + pad;
      if (inside) {
        const dist = haversine([lat, lon], [geo.lat, geo.lon]);
        renderForm(key, 'GPS xác nhận: bạn đang ở trong ' + u.name +
          ' (cách tâm khung bao ~' + Math.round(dist) + ' km). Bấm “Xác nhận đã đến”.',
          'gps', [lon, lat], 'ok');
      } else {
        const dist = haversine([lat, lon], [geo.lat, geo.lon]);
        renderForm(key, 'Vị trí hiện tại cách ' + u.name + ' khoảng ' + Math.round(dist) +
          ' km — nằm ngoài đơn vị này. Bạn vẫn có thể tự khai nếu đã đến trước đó.', 'manual', [lon, lat], 'warn');
      }
    }, (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      fallback(err && err.code === 1
        ? 'Bạn chưa cho phép truy cập vị trí. Hãy tự khai chuyến đi kèm ảnh/ghi chú.'
        : 'Không lấy được vị trí hiện tại. Hãy tự khai chuyến đi.');
    }, { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 });
  }

  function renderForm(key, msg, method, at, tone) {
    const u = U()[key];
    const today = new Date().toISOString().slice(0, 10);
    box().innerHTML = `
      <header class="visit-head">
        <div>
          <p class="visit-eyebrow">Xác nhận chuyến đi</p>
          <h3>Tôi đã đến <span>${esc(u.name)}</span></h3>
        </div>
        <button class="visit-x" data-visit-close aria-label="Đóng">✕</button>
      </header>
      <div class="visit-body">
        <div class="visit-banner ${tone === 'ok' ? 'is-ok' : tone === 'warn' ? 'is-warn' : ''}">${esc(msg)}</div>
        <label class="visit-field">
          <span>Ngày đi</span>
          <input type="date" max="${today}" value="${today}" data-visit-date>
        </label>
        <label class="visit-field">
          <span>Ghi chú chuyến đi <em>(không bắt buộc)</em></span>
          <textarea rows="3" maxlength="280" data-visit-note placeholder="Bạn đã ghé đâu, ăn gì, ấn tượng nhất điều gì?"></textarea>
        </label>
        <label class="visit-field visit-file">
          <span>Ảnh kỷ niệm <em>(không bắt buộc)</em></span>
          <input type="file" accept="image/*" data-visit-photo>
          <span class="visit-file-btn">Chọn ảnh</span>
        </label>
        <div class="visit-preview" data-visit-preview></div>
        <div class="visit-actions">
          <button class="btn btn--ghost" data-visit-close>Huỷ</button>
          <button class="btn btn--gold" data-visit-save>${method === 'gps' ? '🔒 Xác nhận bằng GPS' : 'Xác nhận đã đến'}</button>
        </div>
        <p class="visit-note">Bạn có thể sửa hoặc xoá bất cứ lúc nào trong Hộ chiếu. Ảnh được nén và chỉ lưu trên thiết bị này.</p>
      </div>`;

    bindSheetClose();
    box().querySelector('[data-visit-photo]').addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      const prev = box().querySelector('[data-visit-preview]');
      if (!f) { photoData = null; prev.innerHTML = ''; return; }
      const btn = box().querySelector('.visit-file-btn');
      btn.textContent = 'Đang xử lý…';
      compressImage(f, (data) => {
        photoData = data;
        btn.textContent = data ? 'Đổi ảnh' : 'Chọn ảnh';
        prev.innerHTML = data ? `<img src="${data}" alt="Ảnh kỷ niệm"><button type="button" data-visit-rmphoto>Bỏ ảnh</button>` : '<span class="vp-err">Không đọc được ảnh này</span>';
        const rm = prev.querySelector('[data-visit-rmphoto]');
        if (rm) rm.addEventListener('click', () => { photoData = null; prev.innerHTML = ''; btn.textContent = 'Chọn ảnh'; });
      });
    });

    box().querySelector('[data-visit-save]').addEventListener('click', () => {
      const date = box().querySelector('[data-visit-date]').value || today;
      const note = box().querySelector('[data-visit-note]').value.trim();
      visit(key, { date, note, photo: photoData, method, at });
      closeVisit();
      refreshHubVisit(key);
    });
  }

  /* Nén ảnh về tối đa 720px để vừa localStorage (~5MB). */
  function compressImage(file, cb) {
    if (!/^image\//.test(file.type)) { cb(null); return; }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 720;
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * s));
      const h = Math.max(1, Math.round(img.height * s));
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      try { cb(c.toDataURL('image/jpeg', 0.72)); } catch (e) { cb(null); }
    };
    img.onerror = () => { URL.revokeObjectURL(url); cb(null); };
    img.src = url;
  }

  function refreshHubVisit(key) {
    const boxEl = $('.hub-visit-cta');
    if (!boxEl) return;
    const v = visited[key];
    if (!v) return;
    boxEl.innerHTML = `<div class="visit-done"><span class="vd-ico">✓</span><span><strong>Đã xác nhận đến ${esc(U()[key].name)}</strong><small>${esc(fmtDate(v.date))} · ${v.method === 'gps' ? 'xác thực bằng GPS' : 'tự khai có ghi chú/ảnh'}</small></span></div>`;
  }

  /* ------------------------------------------------------------------- map */
  function miniMapSVG() {
    const MAP = window.VN_MAP, UO = window.UNIT_OF, UU = U();
    const b = MAP.meta.bbox;
    const stud = {};
    Object.keys(window.App.state.viewed || {}).forEach((k) => {
      if ((window.App.state.viewed[k] || []).length) stud[k] = 1;
    });
    const paths = MAP.provinces.map((p) => {
      const k = UO[p.id];
      const cls = visited[k] ? 'pm-vis' : (stud[k] ? 'pm-stud' : 'pm-none');
      return '<path class="pm ' + cls + '" d="' + p.d + '"><title>' + esc((UU[k] || {}).name || '') + '</title></path>';
    }).join('');
    return '<svg class="p2-map-svg" viewBox="' + b[0] + ' ' + b[1] + ' ' + (b[2] - b[0]) + ' ' + (b[3] - b[1]) +
      '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Bản đồ những nơi đã khám phá">' + paths + '</svg>';
  }

  /* --------------------------------------------------------------- render */
  function render() {
    const body = $('#passportBody');
    if (!body) return;
    const keys = unitKeys();
    const vis = visitedKeys();
    const total = keys.length;

    const lv = LEVELS.map((l) => {
      const value = VALUE[l.kind]();
      return Object.assign({}, l, { value, done: !!achievements[l.id], at: achievements[l.id], pct: Math.min(100, Math.round((value / l.need) * 100)) });
    });
    const current = lv.slice().reverse().find((l) => l.done);
    const next = lv.find((l) => !l.done);
    const foods = foodsCollected();
    const heritage = heritageDone();

    body.innerHTML = `
      ${shared ? `<div class="p2-shared">
        <p class="p2-shared-eyebrow">Hành trình được chia sẻ</p>
        <p>Ai đó đã gửi bạn hộ chiếu <b>${shared.length}</b> đơn vị. Đây là dữ liệu của họ — hộ chiếu của bạn vẫn nằm bên dưới.</p>
        <div class="chip-cloud">${shared.map((k) => `<span class="mini-chip">${esc(U()[k].name)}</span>`).join('')}</div>
        <button class="p2-shared-x" data-p2-shared-clear>Đóng</button>
      </div>` : ''}

      <div class="p2-hero">
        <div class="p2-rank">
          <span class="p2-rank-ico">${current ? current.ico : '✦'}</span>
          <div>
            <p class="p2-rank-label">${current ? 'Cấp độ hiện tại' : 'Chưa có cấp độ'}</p>
            <strong>${current ? esc(current.name) : 'Người mới bắt đầu'}</strong>
            <small>${current ? esc(current.vi) : 'Xác nhận chuyến đi đầu tiên để mở khoá'}</small>
          </div>
        </div>
        <div class="p2-stats">
          <div><strong>${count()}</strong><span>đơn vị đã đến</span></div>
          <div><strong>${heritage}</strong><span>di sản đã khám phá</span></div>
          <div><strong>${foods.length}</strong><span>đặc sản đã gặp</span></div>
        </div>
        ${next ? `<div class="p2-next">
          <div class="p2-next-top"><span>Cấp độ kế tiếp: <b>${esc(next.name)}</b></span><span>${next.value}/${next.need}</span></div>
          <div class="pp-bar"><i style="width:${next.pct}%"></i></div>
          <small>${esc(next.desc)}</small>
        </div>` : `<div class="p2-next is-max"><div class="p2-next-top"><span>👑 <b>Vietnam Master</b></span><span>34/34</span></div><small>Bạn đã hoàn thành toàn bộ hành trình 34 đơn vị.</small></div>`}
      </div>

      <div class="p2-actions">
        <button class="p2-act" data-p2-card><span>🖼</span>Thẻ thành tích</button>
        <button class="p2-act" data-p2-pdf><span>📄</span>Xuất PDF</button>
        <button class="p2-act" data-p2-qr><span>🔗</span>Mã QR chia sẻ</button>
        <button class="p2-act" data-p2-maptoggle><span>🗺</span>Tô bản đồ</button>
      </div>
      <div id="p2QrSlot"></div>

      <p class="block-label" style="margin-top:22px">Cấp độ & thành tích</p>
      <div class="p2-levels">
        ${lv.map((l) => `
          <div class="p2-lv ${l.done ? 'is-done' : ''}">
            <span class="p2-lv-ico">${l.ico}</span>
            <div class="p2-lv-main">
              <strong>${esc(l.name)}</strong>
              <small>${esc(l.desc)}</small>
              <div class="p2-lv-bar"><i style="width:${l.pct}%"></i></div>
            </div>
            <span class="p2-lv-val">${l.done ? '✓' : l.value + '/' + l.need}</span>
          </div>`).join('')}
      </div>

      <p class="block-label" style="margin-top:24px">Bản đồ những nơi đã khám phá</p>
      <div class="p2-map">
        ${miniMapSVG()}
        <div class="p2-map-legend">
          <span><i class="pm-dot is-vis"></i>Đã đến</span>
          <span><i class="pm-dot is-stud"></i>Đã tìm hiểu</span>
          <span><i class="pm-dot is-none"></i>Chưa ghé</span>
        </div>
      </div>

      <p class="block-label" style="margin-top:24px">Nhật ký chuyến đi · ${vis.length}</p>
      <div class="p2-journal">
        ${vis.length ? vis.slice().sort((a, b) => String(visited[b].date).localeCompare(String(visited[a].date))).map((k) => {
          const v = visited[k], u = U()[k];
          return `<article class="jr">
            ${v.photo ? `<img class="jr-photo" src="${v.photo}" alt="Ảnh chuyến đi ${esc(u.name)}">` : `<span class="jr-photo jr-no">${u.no}</span>`}
            <div class="jr-main">
              <div class="jr-top"><strong>${esc(u.name)}</strong><span class="jr-badge ${v.method}">${v.method === 'gps' ? 'GPS' : 'Tự khai'}</span></div>
              <small>${esc(fmtDate(v.date))}</small>
              ${v.note ? `<p>${esc(v.note)}</p>` : ''}
              <div class="jr-acts"><button data-jr-edit="${k}">Sửa ghi chú</button><button data-jr-del="${k}">Xoá</button></div>
            </div>
          </article>`;
        }).join('') : `<p class="p2-empty">Chưa có chuyến đi nào. Mở một đơn vị trên bản đồ và bấm <b>“Tôi đã đến đây”</b> để ghi lại — đó cũng là cách mở khoá con dấu.</p>`}
      </div>

      <p class="block-label" style="margin-top:24px">Bộ sưu tập</p>
      <div class="chips p2-tabs">
        <button class="chip ${collTab === 'food' ? 'is-active' : ''}" data-p2-tab="food">Đặc sản · ${foods.length}</button>
        <button class="chip ${collTab === 'heritage' ? 'is-active' : ''}" data-p2-tab="heritage">Di sản · ${heritage}</button>
      </div>
      <div class="p2-coll">
        ${collTab === 'food'
          ? (foods.length ? foods.map((f) => `<span class="coll-item is-have">🍜 ${esc(f)}</span>`).join('') : '<p class="p2-empty">Chưa gặp đặc sản nào. Đặc sản được mở khoá từ những đơn vị bạn đã đến.</p>')
          : (() => {
            const list = [];
            vis.forEach((k) => heritageInUnit(k).forEach((n) => { if (list.indexOf(n) < 0) list.push(n); }));
            return list.length ? list.map((n) => `<span class="coll-item is-have">🏛 ${esc(n)}</span>`).join('') : '<p class="p2-empty">Chưa có di sản nào. Mở hồ sơ một điểm di sản tại nơi bạn đã đến.</p>';
          })()}
      </div>

      <p class="block-label" style="margin-top:24px">Con dấu 34 đơn vị</p>
      <p class="p2-legend"><span><i class="pm-dot is-vis"></i>Đã xác nhận</span><span><i class="pm-dot is-stud"></i>Đã tìm hiểu</span></p>
      <div class="stamp-grid">
        ${keys.map((k) => {
          const u = U()[k], v = visited[k], st = studiedIn(k).length;
          const cls = v ? 'is-visited' : (st ? 'is-studied' : '');
          return `<div class="stamp ${cls}" title="${esc(u.name)} · ${esc(u.stamp)}${v ? ' · đến ' + esc(fmtDate(v.date)) : st ? ' · đã tìm hiểu' : ''}">
            <span class="s-ico">${v ? u.no : st ? '◍' : '—'}</span>
            <span class="s-name">${esc(u.name)}</span>
            ${v ? `<span class="s-date">${esc(fmtDate(v.date))}</span>` : ''}
          </div>`;
        }).join('')}
      </div>

      <p class="block-label" style="margin-top:26px">Lịch trình đã lưu</p>
      <div id="tripList">${window.App.renderTrips()}</div>`;

    bind();
  }

  function bind() {
    const body = $('#passportBody');
    $$('[data-p2-tab]', body).forEach((b) => b.addEventListener('click', () => { collTab = b.dataset.p2Tab; render(); }));
    const card = $('[data-p2-card]', body); if (card) card.addEventListener('click', achievementCard);
    const pdf = $('[data-p2-pdf]', body); if (pdf) pdf.addEventListener('click', exportPdf);
    const qr = $('[data-p2-qr]', body); if (qr) qr.addEventListener('click', showQr);
    const mp = $('[data-p2-maptoggle]', body); if (mp) mp.addEventListener('click', () => {
      if (window.App.paintMap) window.App.paintMap(true);
      toast('Đã tô sáng ' + count() + ' đơn vị bạn đã đến trên bản đồ');
    });
    const clr = $('[data-p2-shared-clear]', body); if (clr) clr.addEventListener('click', () => {
      shared = null; render();
    });

    $$('[data-jr-edit]', body).forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.jrEdit;
      const v = visited[k];
      const note = window.prompt('Ghi chú cho ' + U()[k].name, v.note || '');
      if (note == null) return;
      const next = Object.assign({}, visited, { [k]: Object.assign({}, v, { note: note.slice(0, 280), updatedAt: Date.now() }) });
      saveVisited(next); render();
    }));
    $$('[data-jr-del]', body).forEach((b) => b.addEventListener('click', () => {
      const k = b.dataset.jrDel;
      if (!window.confirm('Xoá chuyến đi ' + U()[k].name + '? Con dấu xác thực sẽ bị thu hồi.')) return;
      const next = Object.assign({}, visited); delete next[k];
      saveVisited(next);
      if (window.App.refreshStampCount) window.App.refreshStampCount();
      if (window.App.paintMap) window.App.paintMap(true);
      render();
    }));
    $$('#tripList [data-del-trip]', body).forEach((b) => b.addEventListener('click', () => {
      if (window.App.removeTrip) window.App.removeTrip(b.dataset.delTrip);
    }));
  }

  /* ---------------------------------------------------------------- QR chia sẻ */
  function b64url(str) {
    try { return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
    catch (e) { return ''; }
  }
  function unb64url(s) {
    s = String(s).replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    try { return decodeURIComponent(escape(atob(s))); } catch (e) { return ''; }
  }
  const baseUrl = () => {
    const href = location.href.split('#')[0];
    return href || (location.origin || '') + '/';
  };
  const shareUrl = (keys) => baseUrl() + '#passport=' + b64url(keys.join(','));

  function showQr() {
    const slot = $('#p2QrSlot');
    if (!slot) return;
    const keys = visitedKeys();
    if (!keys.length) { toast('Hãy xác nhận ít nhất một chuyến đi trước khi chia sẻ'); return; }
    if (!window.QRCode) { toast('Không nạp được bộ tạo QR'); return; }
    const url = shareUrl(keys);
    slot.innerHTML = `<div class="p2-qr">
      <div class="p2-qr-code">${window.QRCode.svg(url, { scale: 4, margin: 3 })}</div>
      <div class="p2-qr-info">
        <strong>Chia sẻ hành trình của bạn</strong>
        <p>Quét mã để mở hộ chiếu ${keys.length} đơn vị. Dữ liệu nằm ngay trong đường dẫn — không cần máy chủ.</p>
        <code>${esc(url)}</code>
        <button class="btn btn--ghost" data-p2-copy>Copy đường dẫn</button>
      </div>
    </div>`;
    const cp = slot.querySelector('[data-p2-copy]');
    if (cp) cp.addEventListener('click', () => {
      if (window.App.copyText) window.App.copyText(url);
      else toast('Không copy được — bạn chọn tay giúp nhé');
    });
  }

  /* ------------------------------------------------------- thẻ thành tích PNG */
  function achievementCard() {
    const W = 1080, H = 1350;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    if (!g) { toast('Trình duyệt không hỗ trợ vẽ ảnh'); return; }

    const grd = g.createLinearGradient(0, 0, W, H);
    grd.addColorStop(0, '#0E8874'); grd.addColorStop(.55, '#0B5F52'); grd.addColorStop(1, '#123F45');
    g.fillStyle = grd; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,212,121,.10)';
    g.beginPath(); g.arc(W * .92, H * .08, 320, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,138,102,.10)';
    g.beginPath(); g.arc(W * .05, H * .95, 260, 0, Math.PI * 2); g.fill();

    const cur = LEVELS.slice().reverse().find((l) => achievements[l.id]);
    g.fillStyle = 'rgba(255,255,255,.62)';
    g.font = '600 24px "Be Vietnam Pro", Arial, sans-serif';
    g.fillText('MY VIETNAM · HỘ CHIẾU DU LỊCH SỐ', 86, 132);
    g.fillStyle = '#FFD479';
    g.font = '700 76px "Playfair Display", Georgia, serif';
    g.fillText(cur ? cur.name : 'Người mới bắt đầu', 86, 232);
    g.fillStyle = 'rgba(255,255,255,.78)';
    g.font = '500 28px "Be Vietnam Pro", Arial, sans-serif';
    g.fillText(cur ? cur.vi : 'Hành trình bắt đầu từ chuyến đi đầu tiên', 86, 282);

    // đường kẻ
    g.strokeStyle = 'rgba(255,255,255,.22)'; g.lineWidth = 1;
    g.beginPath(); g.moveTo(86, 330); g.lineTo(W - 86, 330); g.stroke();

    // thống kê
    const stats = [
      [count(), 'đơn vị đã đến'],
      [heritageDone(), 'di sản đã khám phá'],
      [foodsCollected().length, 'đặc sản đã gặp']
    ];
    stats.forEach((s, i) => {
      const x = 86 + i * ((W - 172) / 3);
      g.fillStyle = '#fff';
      g.font = '700 62px "Be Vietnam Pro", Arial, sans-serif';
      g.fillText(String(s[0]), x, 420);
      g.fillStyle = 'rgba(255,255,255,.62)';
      g.font = '500 20px "Be Vietnam Pro", Arial, sans-serif';
      g.fillText(s[1], x, 452);
    });

    // lưới 34 đơn vị
    const keys = unitKeys();
    const cols = 6, cell = 112, gapX = 34, gapY = 40;
    const gridW = cols * cell + (cols - 1) * gapX;
    const startX = (W - gridW) / 2;
    const startY = 560;
    keys.forEach((k, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const x = startX + col * (cell + gapX);
      const y = startY + row * (cell + gapY);
      const v = visited[k];
      const st = studiedIn(k).length;
      g.fillStyle = v ? '#FFD479' : (st ? 'rgba(255,255,255,.30)' : 'rgba(255,255,255,.09)');
      roundRect(g, x, y, cell, cell, 20); g.fill();
      g.fillStyle = v ? '#0A3B34' : 'rgba(255,255,255,.72)';
      g.font = '700 34px "Be Vietnam Pro", Arial, sans-serif';
      g.textAlign = 'center';
      g.fillText(String(U()[k].no), x + cell / 2, y + cell / 2 + 12);
      g.textAlign = 'left';
    });

    g.fillStyle = 'rgba(255,255,255,.70)';
    g.font = '500 22px "Be Vietnam Pro", Arial, sans-serif';
    g.fillText(count() + '/34 đơn vị · ' + fmtDate(new Date().toISOString().slice(0, 10)), 86, H - 96);
    g.fillStyle = 'rgba(255,255,255,.42)';
    g.font = '500 19px "Be Vietnam Pro", Arial, sans-serif';
    g.fillText('myvietnam · Chạm vào từng miền di sản', 86, H - 58);

    c.toBlob((blob) => {
      if (!blob) { toast('Không tạo được ảnh'); return; }
      download(blob, 'my-vietnam-passport.png');
      toast('Đã tải thẻ thành tích', true);
    }, 'image/png');
  }

  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);
    g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r);
    g.arcTo(x, y, x + w, y, r);
    g.closePath();
  }

  function download(blob, name) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1200);
  }

  /* ----------------------------------------------------------- xuất PDF (print) */
  function exportPdf() {
    let box = $('#p2-print');
    if (!box) {
      box = document.createElement('section');
      box.id = 'p2-print';
      document.body.appendChild(box);
    }
    const vis = visitedKeys();
    box.innerHTML = `
      <div class="pp-doc">
        <header class="pp-doc-head">
          <div class="pp-doc-brand">MY VIETNAM</div>
          <div class="pp-doc-title">Hộ chiếu du lịch số</div>
          <div class="pp-doc-sub">${count()}/34 đơn vị · ${heritageDone()} di sản · ${foodsCollected().length} đặc sản · in ngày ${fmtDate(new Date().toISOString().slice(0, 10))}</div>
        </header>
        <div class="pp-doc-grid">
          ${unitKeys().map((k) => {
            const u = U()[k], v = visited[k];
            return `<div class="pp-doc-stamp ${v ? 'on' : ''}">
              <span class="pp-ds-no">${v ? u.no : '—'}</span>
              <span class="pp-ds-name">${esc(u.name)}</span>
              <span class="pp-ds-date">${v ? esc(fmtDate(v.date)) : ''}</span>
            </div>`;
          }).join('')}
        </div>
        <div class="pp-doc-journal">
          <h4>Nhật ký chuyến đi</h4>
          ${vis.length ? vis.map((k) => {
            const v = visited[k];
            return `<div class="pp-jrow"><b>${esc(U()[k].name)}</b> — ${esc(fmtDate(v.date))}${v.note ? '<br><span>' + esc(v.note) + '</span>' : ''}</div>`;
          }).join('') : '<p>Chưa có chuyến đi nào.</p>'}
        </div>
      </div>`;
    const done = () => { window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(() => window.print(), 60);
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    // đọc hash chia sẻ
    const m = String(location.hash || '').match(/passport=([A-Za-z0-9_-]+)/);
    if (m) {
      const keys = unb64url(m[1]).split(',').map((s) => s.trim()).filter((k) => k && U()[k]);
      if (keys.length) {
        shared = keys;
        setTimeout(() => {
          const nav = document.querySelector('[data-action="open-passport"]');
          if (nav) nav.click();
          toast('Đang xem hành trình được chia sẻ · ' + keys.length + ' đơn vị');
        }, 1400);
      }
    }

    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-visit]');
      if (b) { e.preventDefault(); openVisit(b.dataset.visit); }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sheet && sheet.classList.contains('open')) closeVisit();
    });

    if (window.App.refreshStampCount) window.App.refreshStampCount();
    if (window.Auth) {
      window.Auth.onChange((u) => { if (u) syncFromServer(); });
      if (window.Auth.user) syncFromServer();
      setTimeout(() => { if (window.Auth.user) syncFromServer(); }, 900);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.Passport2 = {
    render, visit, entry, visitedKeys, count, openVisit,
    levels: LEVELS,
    achievements: () => Object.assign({}, achievements),
    progress: () => ({ units: count(), heritage: heritageDone(), foods: foodsCollected().length })
  };
})();