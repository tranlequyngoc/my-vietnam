/* ==========================================================================
   My VIETNAM — rich-guide.js
   Cẩm nang chi tiết cho Huế / Đà Nẵng / Quảng Trị: tìm kiếm, lọc theo nhóm,
   xem toàn bộ nội dung gốc từ DOCX, ảnh Wikimedia (khi có), nguồn và credit.
   Dữ liệu tải theo nhu cầu từ js/data-guides/<unit>.js.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MANIFEST = window.RichGuideManifest || {};
  const UNIT_ORDER = ['hue', 'da-nang', 'quang-tri'];
  const T = {
    vi: {
      kicker: 'Cẩm nang chi tiết', search: 'Tìm địa điểm, món ăn, địa chỉ…',
      all: 'Tất cả', places: 'Điểm đến', food: 'Ẩm thực', stay: 'Lưu trú', shop: 'Mua sắm & chợ', trips: 'Lịch trình',
      records: 'mục', openMap: 'Mở Google Maps', ask: 'Hỏi AI', source: 'Nguồn',
      address: 'Địa chỉ', hours: 'Giờ mở cửa', price: 'Giá tham khảo', best: 'Thời điểm đẹp',
      phone: 'Điện thoại', coords: 'Tọa độ', gallery: 'Ảnh', credit: 'Ảnh',
      noImage: 'Chưa có ảnh riêng cho mục này — đang chờ bổ sung ảnh có giấy phép.',
      back: '‹ Quay lại danh sách', empty: 'Không tìm thấy mục phù hợp.',
      enPending: 'Bản dịch tiếng Anh đang cập nhật — đang hiển thị nội dung tiếng Việt.',
      wikiVi: 'Wikipedia tiếng Việt', wikiEn: 'Wikipedia tiếng Anh', readMore: 'Đọc thêm'
    },
    en: {
      kicker: 'Detailed guide', search: 'Search place, dish, address…',
      all: 'All', places: 'Places', food: 'Food', stay: 'Stays', shop: 'Shopping & markets', trips: 'Itineraries',
      records: 'entries', openMap: 'Open Google Maps', ask: 'Ask AI', source: 'Source',
      address: 'Address', hours: 'Opening hours', price: 'Reference price', best: 'Best time',
      phone: 'Phone', coords: 'Coordinates', gallery: 'Photos', credit: 'Photo',
      noImage: 'No licensed photo for this entry yet.',
      back: '‹ Back to list', empty: 'No matching entries.',
      enPending: 'English translation is being added — showing the Vietnamese source text.',
      wikiVi: 'Vietnamese Wikipedia', wikiEn: 'English Wikipedia', readMore: 'Read more'
    }
  };
  const lang = () => (window.I18N ? window.I18N.lang : 'vi');
  const t = (k) => (T[lang()] && T[lang()][k]) || T.vi[k];

  let overlay = null, content = null, title = null, meta = null, search = null, tabs = null, units = null;
  const state = { unit: 'hue', tab: 'all', q: '', detail: null, loading: false };

  function guide() { return (window.RichGuides && window.RichGuides[state.unit]) || null; }

  function allRecords() {
    const g = guide();
    if (!g) return [];
    return [].concat(g.destinations || [], g.restaurants || [], g.foods || [], g.accommodations || [], g.shops || [], g.markets || [], g.itineraries || []);
  }

  function kindLabel(r) {
    if (r.kind === 'food') return lang() === 'en' ? 'Specialty' : 'Đặc sản';
    if (r.kind === 'restaurant') return lang() === 'en' ? 'Restaurant' : 'Quán ăn';
    if (r.kind === 'accommodation') return lang() === 'en' ? 'Stay' : 'Lưu trú';
    if (r.kind === 'shop') return lang() === 'en' ? 'Shop' : 'Cửa hàng';
    if (r.kind === 'market') return lang() === 'en' ? 'Market' : 'Chợ';
    if (r.kind === 'itinerary') return lang() === 'en' ? 'Itinerary' : 'Lịch trình';
    return r.category === 'di-san' ? (lang() === 'en' ? 'Heritage' : 'Di sản')
      : r.category === 'thien-nhien' ? (lang() === 'en' ? 'Nature' : 'Thiên nhiên')
      : (lang() === 'en' ? 'Check-in' : 'Check-in');
  }

  function cardImage(r) {
    if (r.images && r.images.length && r.images[0].url) return r.images[0].url;
    const p = window.Photos && window.Photos.photoFor ? window.Photos.photoFor(r.name) : null;
    if (p) return p.thumb || p.img;
    const d = docxImages(r);
    return d.length ? d[0].thumb : '';
  }

  function docxImages(r) {
    const list = (r.docxImages || []).slice().sort((a, b) => (b.bytes || 0) - (a.bytes || 0));
    const dir = r.id + '-' + String(r.index || '').replace(/\./g, '-');
    return list.map((im) => ({
      url: 'data/review-queue/docx-images/' + state.unit + '/' + dir + '/' + im.file,
      thumb: 'data/review-queue/docx-images/' + state.unit + '/' + dir + '/' + im.file.replace(/\.[^.]+$/, '@s.jpg'),
      creator: 'Cẩm nang do nhóm cung cấp', license: 'chưa xác minh giấy phép',
      sourceUrl: '', caption: r.name, unverified: true
    }));
  }

  function ensureData(unitId, cb) {
    if (window.RichGuides && window.RichGuides[unitId]) return cb();
    const info = MANIFEST[unitId];
    if (!info) return cb(new Error('missing manifest'));
    state.loading = true;
    const s = document.createElement('script');
    s.src = info.script;
    s.onload = () => { state.loading = false; cb(); };
    s.onerror = () => { state.loading = false; cb(new Error('load failed')); };
    document.body.appendChild(s);
  }

  function build() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'rg-overlay';
    overlay.id = 'richGuide';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="rg-panel">
        <header class="rg-head">
          <div class="rg-heading">
            <p class="rg-kicker">${esc(t('kicker'))}</p>
            <h2 id="rgTitle">My VIETNAM</h2>
            <p class="rg-meta" id="rgMeta"></p>
          </div>
          <div class="rg-head-actions">
            <button class="rg-lang" id="rgLang" type="button">${lang() === 'en' ? 'VI' : 'EN'}</button>
            <button class="rg-close" id="rgClose" type="button" aria-label="${esc(t('back'))}">✕</button>
          </div>
        </header>
        <div class="rg-tools">
          <div class="rg-units" id="rgUnits"></div>
          <label class="rg-search-wrap">
            <span aria-hidden="true">⌕</span>
            <input id="rgSearch" type="search" placeholder="${esc(t('search'))}" autocomplete="off">
          </label>
        </div>
        <div class="rg-tabs" id="rgTabs" role="tablist"></div>
        <div class="rg-content" id="rgContent"></div>
      </div>`;
    document.body.appendChild(overlay);
    content = $('#rgContent', overlay);
    title = $('#rgTitle', overlay);
    meta = $('#rgMeta', overlay);
    search = $('#rgSearch', overlay);
    tabs = $('#rgTabs', overlay);
    units = $('#rgUnits', overlay);

    $('#rgClose', overlay).addEventListener('click', close);
    $('#rgLang', overlay).addEventListener('click', () => {
      if (window.I18N) window.I18N.toggle();
      $('#rgLang', overlay).textContent = lang() === 'en' ? 'VI' : 'EN';
      renderList();
    });
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !overlay.hidden) close(); });
    search.addEventListener('input', () => { state.q = search.value.trim().toLowerCase(); renderList(); });
    tabs.addEventListener('click', (e) => {
      const b = e.target.closest('[data-rg-tab]');
      if (!b) return;
      state.tab = b.dataset.rgTab;
      renderList();
    });
    units.addEventListener('click', (e) => {
      const b = e.target.closest('[data-rg-unit]');
      if (!b) return;
      open(b.dataset.rgUnit);
    });
    content.addEventListener('click', (e) => {
      const card = e.target.closest('[data-rg-record]');
      if (card) { openDetail(card.dataset.rgRecord); return; }
      if (e.target.closest('[data-rg-back]')) { state.detail = null; renderList(); return; }
      const map = e.target.closest('[data-rg-map]');
      if (map) { window.open(map.dataset.rgMap, '_blank', 'noopener'); return; }
      const ask = e.target.closest('[data-rg-ask]');
      if (ask && window.Chat) window.Chat.open(ask.dataset.rgAsk);
    });
    window.addEventListener('i18n:change', () => { if (overlay && !overlay.hidden) { search.placeholder = t('search'); renderList(); } });
  }

  function open(unitId, recordId) {
    build();
    state.unit = MANIFEST[unitId] ? unitId : 'hue';
    state.tab = 'all';
    state.q = '';
    state.detail = null;
    search.value = '';
    overlay.hidden = false;
    document.body.classList.add('rg-open');
    ensureData(state.unit, (err) => {
      if (err) { content.innerHTML = `<p class="rg-empty">${esc(t('empty'))}</p>`; return; }
      renderList();
      if (recordId) openDetail(recordId); else search.focus();
    });
  }

  function close() {
    if (!overlay) return;
    overlay.hidden = true;
    document.body.classList.remove('rg-open');
    state.detail = null;
  }

  function renderUnitTabs() {
    units.innerHTML = UNIT_ORDER.filter((u) => MANIFEST[u]).map((u) => {
      const info = MANIFEST[u];
      const active = u === state.unit ? ' is-active' : '';
      return `<button type="button" class="rg-unit${active}" data-rg-unit="${u}">${esc(info.unitName)} <small>${info.records}</small></button>`;
    }).join('');
  }

  function renderTabs() {
    const items = [
      ['all', t('all')], ['places', t('places')], ['food', t('food')], ['stay', t('stay')], ['shop', t('shop')], ['trips', t('trips')]
    ];
    tabs.innerHTML = items.map(([k, label]) =>
      `<button type="button" role="tab" class="rg-tab${state.tab === k ? ' is-active' : ''}" data-rg-tab="${k}">${esc(label)}</button>`).join('');
  }

  function matches(r) {
    if (state.tab === 'places' && r.kind !== 'destination') return false;
    if (state.tab === 'food' && r.kind !== 'restaurant' && r.kind !== 'food') return false;
    if (state.tab === 'stay' && r.kind !== 'accommodation') return false;
    if (state.tab === 'shop' && r.kind !== 'shop' && r.kind !== 'market') return false;
    if (state.tab === 'trips' && r.kind !== 'itinerary') return false;
    if (!state.q) return true;
    const hay = [r.name, r.nameEn, r.tagline, r.address, r.description, r.section, r.where].filter(Boolean).join(' ').toLowerCase();
    return hay.includes(state.q);
  }

  function card(r) {
    const img = cardImage(r);
    const sub = r.tagline || r.description || r.address || '';
    return `<button type="button" class="rg-card" data-rg-record="${esc(r.id)}">
      ${img ? `<img src="${esc(img)}" alt="${esc(r.name)}" loading="lazy" decoding="async">` : `<span class="rg-card-ph" aria-hidden="true">${r.kind === 'food' ? '🍜' : r.kind === 'accommodation' ? '🛏' : '▣'}</span>`}
      <span class="rg-card-body">
        <span class="rg-badge">${esc(kindLabel(r))}</span>
        <strong>${esc(lang() === 'en' && r.nameEn ? r.nameEn : r.name)}</strong>
        <small>${esc(sub).slice(0, 150)}</small>
        ${r.address ? `<span class="rg-addr">${esc(r.address)}</span>` : ''}
      </span>
    </button>`;
  }

  function renderList() {
    if (!overlay) return;
    renderUnitTabs();
    renderTabs();
    const g = guide();
    const info = MANIFEST[state.unit] || {};
    title.textContent = g ? g.unitName : (info.unitName || 'My VIETNAM');
    meta.textContent = g ? `${g.counts.records} ${t('records')} · ${g.counts.destinations} ${t('places').toLowerCase()} · ${g.counts.restaurants + g.counts.foods} ${t('food').toLowerCase()}` : '';
    if (!g) { content.innerHTML = `<p class="rg-empty">${esc(t('empty'))}</p>`; return; }
    const list = allRecords().filter(matches);
    content.innerHTML = list.length
      ? `<div class="rg-grid">${list.map(card).join('')}</div>`
      : `<p class="rg-empty">${esc(t('empty'))}</p>`;
  }

  function findRecord(id) {
    return allRecords().find((r) => r.id === id) || null;
  }

  function infoRow(label, value) {
    return value ? `<div class="rg-fact"><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>` : '';
  }

  const STATUS_LABEL = {
    verified: ['Đã xác minh', 'Verified'], 'needs-review': ['Chưa xác minh', 'Needs review'],
    draft: ['Bản nháp', 'Draft'], outdated: ['Có thể đã cũ', 'Outdated'], disputed: ['Nguồn mâu thuẫn', 'Disputed']
  };
  function trustBlock(r) {
    const st = r.verificationStatus || 'needs-review';
    const label = (STATUS_LABEL[st] || STATUS_LABEL['needs-review'])[lang() === 'en' ? 1 : 0];
    const src = (r.source && r.source.title) || '';
    const checked = (r.fields && (r.fields['Ngày kiểm tra'] || r.fields['Cập nhật'])) || '';
    return `<div class="rg-trust"><span class="rg-trust-badge ${esc(st)}">${esc(label)}</span>${src ? `<span>${esc(src)}</span>` : ''}${checked ? `<span>· ${esc(checked)}</span>` : ''}</div>`;
  }

  function openDetail(id) {
    const r = findRecord(id);
    if (!r) return;
    state.detail = id;
    const en = lang() === 'en';
    const name = en && r.nameEn ? r.nameEn : r.name;
    const tagline = en && r.taglineEn ? r.taglineEn : r.tagline;
    const wikiImgs = (r.images && r.images.length) ? r.images : [];
    const docImgs = wikiImgs.length ? [] : docxImages(r);
    const img = wikiImgs[0] || docImgs[0] || null;
    const coords = r.coordinates && r.coordinates.lat != null ? `${r.coordinates.lat}, ${r.coordinates.lng}` : '';
    const mapUrl = coords ? 'https://www.google.com/maps?q=' + encodeURIComponent(coords) : '';
    const info = [
      infoRow(t('address'), r.address),
      infoRow(t('hours'), r.openingHours),
      infoRow(t('price'), r.price),
      infoRow(t('best'), r.bestTime),
      infoRow(t('phone'), r.phone),
      infoRow(t('coords'), coords),
      infoRow('Tiếp cận', r.accessibility || 'chưa có dữ liệu xác minh')
    ].join('');
    const schedule = (r.schedule || []).map((s) => `<div class="rg-sched"><b>${esc(s.time)}</b><span>${esc(s.activity)}</span></div>`).join('');
    const sections = (r.sections || []).map((s) =>
      `<section class="rg-sec"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></section>`).join('')
      || (r.description ? `<section class="rg-sec"><p>${esc(r.description)}</p></section>` : '');
    const gallery = (wikiImgs.length ? wikiImgs : docImgs).slice(0, 4).map((im) => `
      <figure class="rg-photo">
        <img src="${esc(im.url)}" alt="${esc(im.caption || name)}" loading="lazy" decoding="async">
        <figcaption>${esc(im.creator || '')}${im.license ? ' · ' + esc(im.license) : ''}${im.sourceUrl ? ` · <a href="${esc(im.sourceUrl)}" target="_blank" rel="noopener">Wikimedia</a>` : ''}${im.unverified ? ' · <b>chưa xác minh quyền</b>' : ''}</figcaption>
      </figure>`).join('');
    const wiki = r.wiki || {};
    const enExtract = en && wiki.enExtract ? `<section class="rg-sec rg-en"><h3>English summary · Wikipedia</h3><p>${esc(wiki.enExtract)}</p></section>` : '';
    const enNote = en && !r.nameEn && !wiki.enExtract ? `<p class="rg-note">${esc(t('enPending'))}</p>` : '';
    const sources = [
      r.source ? `<li>${esc(r.source.title)}</li>` : '',
      wiki.viUrl ? `<li><a href="${esc(wiki.viUrl)}" target="_blank" rel="noopener">${esc(t('wikiVi'))}: ${esc(wiki.viTitle || name)}</a></li>` : '',
      wiki.enUrl ? `<li><a href="${esc(wiki.enUrl)}" target="_blank" rel="noopener">${esc(t('wikiEn'))}: ${esc(wiki.enTitle || name)}</a></li>` : ''
    ].filter(Boolean).join('');

    content.innerHTML = `
      <div class="rg-detail">
        <button type="button" class="rg-back" data-rg-back>${esc(t('back'))}</button>
        <div class="rg-detail-hero">
          ${img ? `<img src="${esc(img.url)}" alt="${esc(name)}" loading="lazy" decoding="async">` : `<span class="rg-detail-ph" aria-hidden="true">▣</span>`}
          <div class="rg-detail-head">
            <span class="rg-badge">${esc(kindLabel(r))}</span>
            <h2>${esc(name)}</h2>
            ${tagline ? `<p>${esc(tagline)}</p>` : ''}
          </div>
          ${img ? `<span class="rg-hero-credit">${esc(img.creator || 'Ảnh tư liệu')}${img.license ? ' · ' + esc(img.license) : ''}${img.unverified ? ' · chưa xác minh quyền' : ''}</span>` : ''}
        </div>
        ${enNote}
        ${trustBlock(r)}
        <div class="rg-actions">
          ${mapUrl ? `<a class="btn btn--ghost" href="${esc(mapUrl)}" target="_blank" rel="noopener" data-rg-map="${esc(mapUrl)}">${esc(t('openMap'))}</a>` : ''}
          <button type="button" class="btn btn--gold" data-rg-ask="${esc('Cho mình hỏi thêm về ' + r.name + (r.address ? ' (' + r.address + ')' : ''))}">${esc(t('ask'))}</button>
        </div>
        ${info ? `<div class="rg-facts">${info}</div>` : ''}
        ${sections}
        ${schedule ? `<div class="rg-schedule">${schedule}</div>` : ''}
        ${enExtract}
        ${docImgs.length ? `<p class="rg-note"><b>Ảnh từ cẩm nang:</b> ảnh do nhóm cung cấp trong DOCX, chưa xác minh giấy phép. Trước khi phát hành công khai cần thay bằng ảnh Wikimedia có credit hoặc có xác nhận quyền.</p>` : ''}
        ${gallery ? `<h3 class="rg-gallery-title">${esc(t('gallery'))}</h3><div class="rg-gallery">${gallery}</div>` : `<p class="rg-note">${esc(t('noImage'))}</p>`}
        ${sources ? `<div class="rg-sources"><h3>${esc(t('source'))}</h3><ul>${sources}</ul></div>` : ''}
      </div>`;
    content.scrollTop = 0;
    overlay.querySelector('.rg-panel').scrollTop = 0;
  }

  window.RichGuide = {
    open, close,
    openRecord: function (unitId, id) { open(unitId, id); },
    openPicker: function () { open(state.unit || 'hue'); },
    has: (unitId) => !!MANIFEST[unitId],
    countFor: (unitId) => (MANIFEST[unitId] ? MANIFEST[unitId].records : 0),
    get unit() { return state.unit; }
  };
})();
