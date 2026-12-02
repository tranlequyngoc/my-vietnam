/* ==========================================================================
   My VIETNAM — photospot.js
   VIETNAM PHOTO SPOT · Bản đồ thiên đường nhiếp ảnh.

   · Lớp ghim máy ảnh trên bản đồ (nút 📷 / #photoLayerToggle).
   · Drawer "Vietnam Photo Spot": lọc theo mùa · thời điểm · phong cách.
   · Thẻ chi tiết từng điểm: ảnh tham khảo, vị trí góc chụp, thời gian đẹp,
     hướng ánh sáng, concept, thiết bị/tiêu cự, lưu ý.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const toast = (m, g) => (window.App && window.App.toast ? window.App.toast(m, g) : null);

  const MAP = window.VN_MAP;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  const B = MAP.meta.bbox;
  const GEO = MAP.meta.geo;
  const KX = (B[2] - B[0]) / (GEO.right - GEO.left);
  const lonToX = (lon) => B[0] + (lon - GEO.left) * KX;
  const latToY = (lat) => {
    const merc = (d) => Math.log(Math.tan(Math.PI / 4 + (d * Math.PI) / 360));
    const t = merc(GEO.top), b = merc(GEO.bottom), v = merc(lat);
    return B[1] + ((t - v) / (t - b)) * (B[3] - B[1]);
  };

  let layerOn = false;
  let drawer = null;
  let localLayer = null;
  let filters = { season: null, time: null, style: null };
  let focusSlug = null;

  /* Lớp ghim máy ảnh: ưu tiên App.photoLayer (do app.js tạo trong buildMap). */
  function getLayer() {
    if (window.App && window.App.photoLayer) {
      const l = window.App.photoLayer();
      if (l) return l;
    }
    if (!localLayer) {
      const svg = $('#vnMap');
      if (svg) localLayer = el('g', { class: 'photo-layer' }, svg);
    }
    return localLayer;
  }

  function clearLayer() {
    const l = getLayer();
    if (l) l.innerHTML = '';
  }

  function renderLayer() {
    const layer = getLayer();
    if (!layer) return;
    clearLayer();
    const list = window.PhotoSpots.all();
    list.forEach((s) => {
      const l = window.Photos && window.Photos.byslug[s.slug];
      if (!l) return;
      const g = el('g', { class: 'photo-spot', style: '--tint:#F2684A' }, layer);
      g.dataset.x = lonToX(l.lon);
      g.dataset.y = latToY(l.lat);
      g.dataset.slug = s.slug;
      el('circle', { class: 'ps-pulse', r: 10 }, g);
      el('circle', { class: 'ps-ring', r: 7 }, g);
      el('text', { class: 'ps-ico', y: 2.2 }, g).textContent = '📷';
      el('title', {}, g).textContent = s.name || l.name;
      g.addEventListener('click', (ev) => { ev.stopPropagation(); open(s.slug); });
    });
    if (window.App && window.App.scalePins) window.App.scalePins();
  }

  function toggle() {
    layerOn = !layerOn;
    if (layerOn) renderLayer(); else clearLayer();
    const btn = $('#photoLayerToggle');
    if (btn) btn.classList.toggle('is-on', layerOn);
    toast(layerOn ? 'Đã bật lớp điểm chụp ảnh · ' + window.PhotoSpots.count() + ' điểm' : 'Đã tắt lớp điểm chụp ảnh');
    return layerOn;
  }

  function isOpen() { return layerOn; }

  /* ---------------------------------------------------------------- drawer */
  function buildDrawer() {
    if (drawer) return drawer;
    drawer = document.createElement('aside');
    drawer.className = 'drawer ps-drawer';
    drawer.id = 'photoSpotDrawer';
    drawer.setAttribute('aria-hidden', 'true');
    drawer.innerHTML = `
      <header class="drawer-head">
        <div>
          <p class="eyebrow">Vietnam Photo Spot</p>
          <h2>Bản đồ thiên đường nhiếp ảnh</h2>
        </div>
        <button class="icon-btn" data-close-drawer aria-label="Đóng">✕</button>
      </header>
      <div class="drawer-body" id="photoSpotBody"></div>`;
    document.body.appendChild(drawer);
    drawer.querySelector('[data-close-drawer]').addEventListener('click', close);
    drawer.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-ps-filter]');
      if (chip) {
        const kind = chip.getAttribute('data-ps-filter');
        const key = chip.dataset.key;
        filters[kind] = filters[kind] === key ? null : key;
        renderDrawer();
        return;
      }
      const openBtn = e.target.closest('[data-ps-open]');
      if (openBtn) { close(); setTimeout(() => window.App.openLandmark(openBtn.dataset.psOpen), 240); }
    });
    return drawer;
  }

  function open(slug) {
    buildDrawer();
    filters = { season: null, time: null, style: null };
    focusSlug = slug || null;
    renderDrawer();
    if (focusSlug) {
      drawer.scrollTop = 0;
      document.body.classList.add('panel-open');
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      $('#scrim') && ($('#scrim').hidden = false);
      setTimeout(() => {
        const target = drawer.querySelector('[data-ps-card="' + focusSlug + '"]');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 240);
    } else {
      document.body.classList.add('panel-open');
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      $('#scrim') && ($('#scrim').hidden = false);
    }
  }

  function close() {
    if (!drawer) return;
    drawer.classList.remove('open');
    drawer.setAttribute('aria-hidden', 'true');
    $('#scrim') && ($('#scrim').hidden = true);
    if (!document.querySelector('.drawer.open')) document.body.classList.remove('panel-open');
  }

  function filtered() {
    let list = window.PhotoSpots.all();
    if (filters.season) list = list.filter((s) => s.seasons.indexOf(filters.season) >= 0);
    if (filters.time) list = list.filter((s) => window.PhotoSpots.byTime(filters.time).indexOf(s) >= 0);
    if (filters.style) list = list.filter((s) => (s.styles || []).indexOf(filters.style) >= 0);
    return list;
  }

  function renderDrawer() {
    const body = $('#photoSpotBody');
    if (!body) return;
    const list = filtered();
    const seasons = ['xu', 'he', 'thu', 'dong'];
    const times = ['sang', 'chieu', 'hoang-hon', 'toi'];
    const styles = ['di-san', 'thien-nhien', 'checkin', 'am-thuc', 'bien-dao'];

    body.innerHTML = `
      <p class="ps-intro">Bộ <b>${window.PhotoSpots.count()}</b> điểm chụp ảnh đẹp nhất Việt Nam — ảnh tham khảo thật, vị trí góc chụp, thời gian đẹp, hướng sáng và thiết bị gợi ý.
        Thời gian là gợi ý tham khảo, cần kiểm chứng theo mùa và điều kiện thực tế.</p>

      <div class="ps-filters">
        <div class="ps-filter-row">
          <span class="ps-filter-label">Mùa</span>
          <div class="chips">
            ${seasons.map((k) => `<button class="chip ${filters.season === k ? 'is-active' : ''}" data-ps-filter="season" data-key="${k}">${window.PhotoSpots.seasonLabel(k)}</button>`).join('')}
          </div>
        </div>
        <div class="ps-filter-row">
          <span class="ps-filter-label">Thời điểm</span>
          <div class="chips">
            ${times.map((k) => `<button class="chip ${filters.time === k ? 'is-active' : ''}" data-ps-filter="time" data-key="${k}">${window.PhotoSpots.timeLabel(k)}</button>`).join('')}
          </div>
        </div>
        <div class="ps-filter-row">
          <span class="ps-filter-label">Phong cách</span>
          <div class="chips">
            ${styles.map((k) => `<button class="chip ${filters.style === k ? 'is-active' : ''}" data-ps-filter="style" data-key="${k}">${window.PhotoSpots.styleLabel(k)}</button>`).join('')}
          </div>
        </div>
      </div>

      <p class="ps-count">${list.length} điểm${filters.season || filters.time || filters.style ? ' phù hợp bộ lọc' : ' · chưa lọc'}</p>

      <div class="ps-grid">
        ${list.map((s) => card(s)).join('') || '<p class="ps-empty">Chưa có điểm nào khớp bộ lọc. Thử bỏ bớt điều kiện.</p>'}
      </div>`;
  }

  function card(s) {
    const l = window.Photos.byslug[s.slug];
    if (!l) return '';
    const u = window.App.unitData ? window.App.unitData(l.unit) : null;
    const times = (s.gioDep || []).map((g) => `<li><b>${esc(g.slot)} ${esc(g.gio)}</b><span>${esc(g.note || '')}</span></li>`).join('');
    return `<article class="ps-card ${s.slug === focusSlug ? 'is-focus' : ''}" data-ps-card="${s.slug}">
      <button class="ps-card-photo" data-ps-open="${s.slug}" title="Mở hồ sơ ${esc(l.name)}">
        <img src="${esc(l.img)}" alt="${esc(l.name)}" loading="lazy">${l.credit && l.credit.trim() && l.credit !== "·" ? '<div class="ps-card-credit">Ảnh: '+esc(l.credit)+'</div>' : ''}
        <span class="ps-card-cat">${esc(window.PhotoSpots.styleLabel(s.styles && s.styles[0]))}</span>
      </button>
      <div class="ps-card-body">
        <div class="ps-card-top">
          <strong>${esc(l.name)}</strong>
          ${u ? `<span class="ps-card-unit">${esc(u.name)}</span>` : ''}
        </div>
        <p class="ps-card-sub">${esc(l.blurb || '')}</p>

        <div class="ps-block">
          <p class="ps-block-label">📐 Vị trí góc chụp</p>
          <p class="ps-block-text">${esc(s.gocChup)}</p>
        </div>

        <div class="ps-block">
          <p class="ps-block-label">⏰ Thời gian đẹp</p>
          <ul class="ps-times">${times}</ul>
        </div>

        <div class="ps-block">
          <p class="ps-block-label">🌤 Hướng ánh sáng</p>
          <p class="ps-block-text">${esc(s.huongSang)}</p>
        </div>

        <div class="ps-block">
          <p class="ps-block-label">🎨 Concept phù hợp</p>
          <div class="chip-cloud">${(s.concept || []).map((c) => `<span class="mini-chip">${esc(c)}</span>`).join('')}</div>
        </div>

        <div class="ps-block">
          <p class="ps-block-label">📷 Thiết bị / tiêu cự gợi ý</p>
          <p class="ps-block-text">${esc(s.thietBi)}</p>
        </div>

        ${(s.luuY || []).length ? `<div class="ps-block">
          <p class="ps-block-label">⚠️ Lưu ý khi chụp</p>
          <ul class="ps-notes">${s.luuY.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
        </div>` : ''}

        <div class="ps-card-acts">
          <button class="btn btn--gold" data-ps-open="${s.slug}">Mở hồ sơ địa danh</button>
        </div>
      </div>
    </article>`;
  }

  /* ------------------------------------------------------------------ boot */
  function boot() {
    const btn = $('#photoLayerToggle');
    if (btn) btn.addEventListener('click', (e) => { e.stopPropagation(); toggle(); });

    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-action="open-photospot"]');
      if (b) { e.preventDefault(); open(); }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (drawer && drawer.classList.contains('open')) close();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.PhotoSpot = { toggle, open, close, isOpen, renderLayer };
})();