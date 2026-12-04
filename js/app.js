/* ==========================================================================
   My VIETNAM — app.js  (bản 34 đơn vị hành chính, giao diện sáng)
   Bản đồ sống · Destination Hub theo đơn vị mới · Hồ sơ địa danh ·
   Hộ chiếu 34 con dấu · Local Bingo · Lộ trình AI
   ========================================================================== */
(function () {
  'use strict';

  const MAP = window.VN_MAP;
  const DATA = window.PROVINCES;          // dữ liệu chi tiết theo 64 đường bao cũ
  const UNITS = window.UNITS;             // 34 đơn vị hành chính mới
  const UNIT_OF = window.UNIT_OF;
  const NS = 'http://www.w3.org/2000/svg';

  const REGION = {
    bac:   { label: 'Miền Bắc',    base: '#8AD7BC', hot: '#2FB58C' },
    trung: { label: 'Miền Trung',  base: '#FFD79B', hot: '#F2A13A' },
    nam:   { label: 'Miền Nam',    base: '#FFB7A2', hot: '#F0704D' }
  };

  /* Mô tả thêm cho phần "Khám phá theo miền" + nhạc nền riêng từng miền */
  const REGION_INFO = {
    bac: {
      ico: '🏔', music: 'Nhạc miền Bắc',
      tag: 'Núi rừng Tây Bắc · Đông Bắc · đồng bằng sông Hồng',
      blurb: 'Từ cao nguyên đá Hà Giang, ruộng bậc thang Mù Cang Chải tới vịnh Hạ Long và phố cổ Hà Nội — miền Bắc là nơi bốn mùa rõ nhất, mùa đông se lạnh, mùa thu vàng nắng.',
      foods: ['Phở', 'Bún chả', 'Bánh cuốn', 'Chả mực Hạ Long', 'Cơm lam', 'Thắng cố']
    },
    trung: {
      ico: '🌊', music: 'Nhạc miền Trung',
      tag: 'Bắc Trung Bộ · duyên hải Nam Trung Bộ · Tây Nguyên',
      blurb: 'Dải đất dài và hẹp nhất nước: một bên là Trường Sơn, một bên là Biển Đông. Cố đô Huế, phố cổ Hội An, thánh địa Mỹ Sơn nằm cạnh những bãi biển xanh và cao nguyên cà phê.',
      foods: ['Bún bò Huế', 'Cao lầu', 'Mì Quảng', 'Bánh xèo', 'Nem nướng Nha Trang', 'Cà phê Đà Lạt']
    },
    nam: {
      ico: '🌴', music: 'Nhạc miền Nam',
      tag: 'Đông Nam Bộ · đồng bằng sông Cửu Long',
      blurb: 'Sông nước, vườn trái cây và những đô thị không ngủ. Sài Gòn ồn ào, Cần Thơ mộng mơ với chợ nổi bình minh, Cà Mau là điểm cuối của Tổ quốc.',
      foods: ['Cơm tấm', 'Bánh mì Sài Gòn', 'Hủ tiếu', 'Lẩu mắm', 'Bánh xèo miền Tây', 'Cà phê sữa đá']
    }
  };

  /* Bộ ảnh thắng cảnh (sinh bởi tools/fetch-photos.py → js/photos.js) */
  const PHOTOS = window.Photos || {
    LANDMARKS: [], byslug: {}, byUnit: () => [], region: () => [],
    photoFor: () => null, cat: () => ({ ico: '✦', tint: '#2FB58C', label: 'Điểm đến' })
  };
  const catOf = (k) => PHOTOS.cat(k);

  /* Ảnh đại diện để lấp vào hình tỉnh trên bản đồ (không dùng màu phẳng). */
  const FALLBACK_PHOTO = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#0B3A38"/><stop offset=".55" stop-color="#1E6B58"/><stop offset="1" stop-color="#C5A15B"/>' +
    '</linearGradient></defs><rect width="640" height="420" fill="url(#g)"/>' +
    '<path d="M0 320c90-56 152 22 236-12s130-72 214-42 128 34 190 8v146H0Z" fill="#04171C" opacity=".42"/>' +
    '<circle cx="520" cy="96" r="46" fill="#F6D9A6" opacity=".32"/>' +
    '<text x="32" y="386" fill="#FFFDF6" font-family="Georgia,serif" font-size="28" letter-spacing="4">My VIETNAM</text></svg>'
  );
  function unitPhoto(key) {
    const up = window.UnitPhotos && window.UnitPhotos[key];
    if (up) return up.thumb || up.img;
    const list = (PHOTOS.byUnit && PHOTOS.byUnit[key]) || [];
    if (list.length) return list[0].thumb || list[0].img;
    return FALLBACK_PHOTO;
  }
  /* đổi đường dẫn ảnh thành URL tuyệt đối — biến CSS --cover nằm trong css/style.css
     nên đường dẫn tương đối sẽ bị tính sai thư mục */
  const cssUrl = (p) => {
    try { return `url('${new URL(p, document.baseURI).href}')`; } catch (e) { return `url('${p}')`; }
  };


  const CATS = {
    'di-san':      { label: 'Di sản & Lịch sử',          color: '#E8A93C' },
    'thien-nhien': { label: 'Thiên nhiên & Chữa lành',   color: '#2FB58C' },
    'chua-lanh':   { label: 'Thiên nhiên & Chữa lành',   color: '#2FB58C' },
    'checkin':     { label: 'Góc check-in & Nghệ thuật', color: '#F0704D' },
    'am-thuc':     { label: 'Thiên đường ẩm thực',       color: '#E2543B' },
    'bien-dao':    { label: 'Biển đảo',                  color: '#3E9BD1' }
  };
  const CAT_ORDER = ['di-san', 'thien-nhien', 'checkin', 'am-thuc', 'bien-dao'];
  const REGION_LABEL = { bac: 'Miền Bắc', trung: 'Miền Trung', nam: 'Miền Nam' };

  const FILTERS = {
    'di-san':    { label: 'Di sản',     match: ['di sản'] },
    'chua-lanh': { label: 'Chữa lành',  match: ['chữa lành', 'rừng', 'hồ', 'sông nước'] },
    'san-may':   { label: 'Săn mây',    match: ['săn mây', 'núi', 'đèo'] },
    'am-thuc':   { label: 'Ẩm thực',    match: ['ẩm thực'] },
    'bien-dao':  { label: 'Biển đảo',   match: ['biển'] },
    'checkin':   { label: 'Check-in',   match: ['check-in'] }
  };

  /* ------------------------------------------------------------------ store */
  const K = 'myvietnam.v2.';
  const store = {
    get(k, f) { try { const v = localStorage.getItem(K + k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
    set(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} }
  };

  const state = {
    unit: null,
    region: null,
    filter: 'all',
    layer: '',
    stamps: store.get('stamps', []),
    viewed: store.get('viewed', {}),
    bingo: store.get('bingo', {}),
    trips: store.get('trips', []),
    soundOn: false
  };

  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) if (attrs[k] !== undefined) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* Nhãn độ tin cậy cho giá vé / giờ mở cửa — xem js/data-confidence.js */
  const DC = window.DataConfidence || null;
  const confValue = (record, kind, fallback) => {
    const d = DC ? DC.describe(record, kind) : null;
    if (d && d.state !== 'missing') return d.value;
    return fallback == null || fallback === '' ? 'chưa có dữ liệu' : fallback;
  };
  const confLabel = (record, kind) => (DC ? DC.label(record, kind) : 'ước tính · chưa xác minh');
  const confFoot = () => (DC ? DC.NOTE : 'Giá vé và giờ mở cửa có thể thay đổi; cần kiểm tra lại trước khi đi.');

  function toast(msg, accent) {
    const box = $('#toasts');
    const t = document.createElement('div');
    t.className = 'toast' + (accent ? ' gold' : '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 340); }, 3200);
  }

  /* ---------------------------------------------------------------- dữ liệu */
  const unitData = (key) => UNITS[key] || null;
  const provGeo = (id) => MAP.provinces.find((p) => p.id === id);
  const unitOfPath = (id) => UNIT_OF[id] || null;
  const allUnitKeys = () => Object.keys(UNITS).sort((a, b) => UNITS[a].no - UNITS[b].no);

  function unitBBox(key) {
    const u = unitData(key);
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    (u.paths || []).forEach((pid) => {
      const g = provGeo(pid);
      if (!g) return;
      x0 = Math.min(x0, g.bbox[0]); y0 = Math.min(y0, g.bbox[1]);
      x1 = Math.max(x1, g.bbox[2]); y1 = Math.max(y1, g.bbox[3]);
    });
    if (!isFinite(x0)) return [0, 0, 10, 10];
    return [x0, y0, x1, y1];
  }

  /* Khung bao của đơn vị quy về toạ độ địa lý (nghịch đảo phép chiếu của bản đồ).
     Dùng cho GPS: "bạn có đang ở trong đơn vị này không?". */
  function unitGeo(key) {
    const box = unitBBox(key);
    const merc = (d) => Math.log(Math.tan(Math.PI / 4 + (d * Math.PI) / 360));
    const top = merc(GEO.top), bot = merc(GEO.bottom);
    const toLon = (x) => GEO.left + (x - B[0]) / KX;
    const toLat = (y) => {
      const v = top - ((y - B[1]) / (B[3] - B[1])) * (top - bot);
      return (2 * Math.atan(Math.exp(v)) - Math.PI / 2) * 180 / Math.PI;
    };
    const lons = [toLon(box[0]), toLon(box[2])];
    const lats = [toLat(box[1]), toLat(box[3])];
    const minLon = Math.min.apply(null, lons), maxLon = Math.max.apply(null, lons);
    const minLat = Math.min.apply(null, lats), maxLat = Math.max.apply(null, lats);
    return { minLon, maxLon, minLat, maxLat, lon: (minLon + maxLon) / 2, lat: (minLat + maxLat) / 2 };
  }

  // Gộp địa danh chi tiết của các tỉnh cũ trong đơn vị (tối đa 9 ghim)
  function unitDestinations(key) {
    const u = unitData(key);
    const rich = [];
    const basic = [];
    (u.paths || []).forEach((pid) => {
      const d = DATA[pid];
      if (!d) return;
      const bucket = d.destinations.length > 5 ? rich : basic;
      d.destinations.forEach((x, i) => bucket.push({ path: pid, idx: i, dest: x, prov: d.name }));
    });
    const pool = rich.concat(basic);
    if (pool.length <= 9) return pool;
    const per = Math.max(2, Math.floor(9 / (u.paths || []).length));
    const out = [];
    (u.paths || []).forEach((pid) => {
      out.push(...pool.filter((x) => x.path === pid).slice(0, per));
    });
    return out.slice(0, 9);
  }

  function unitBingo(key) {
    const u = unitData(key);
    const items = (u.checkins || []).slice(0, 5);
    (u.foods || []).slice(0, 4).forEach((f) => items.push('Thử ' + f));
    while (items.length < 9) items.push('Dạo một vòng ' + u.name);
    return items.slice(0, 9);
  }

  function unitTemp(key) {
    const u = unitData(key);
    const temps = (u.paths || []).map((p) => (DATA[p] || {}).temp).filter((t) => typeof t === 'number');
    if (!temps.length) return null;
    return Math.round(temps.reduce((a, b) => a + b, 0) / temps.length);
  }

  /* ---------------------------------------------------------------- hình học */
  const B = MAP.meta.bbox;
  const GEO = MAP.meta.geo;
  const KX = (B[2] - B[0]) / (GEO.right - GEO.left);
  const lonToX = (lon) => B[0] + (lon - GEO.left) * KX;
  function latToY(lat) {
    const merc = (d) => Math.log(Math.tan(Math.PI / 4 + (d * Math.PI) / 360));
    const t = merc(GEO.top), b = merc(GEO.bottom), v = merc(lat);
    return B[1] + ((t - v) / (t - b)) * (B[3] - B[1]);
  }

  const ISLANDS = [
    { lo: 110.8, la: 16.45, label: 'QĐ. HOÀNG SA', sub: 'Việt Nam · vị trí ước lược', dots: 6, rx: 18, ry: 12 },
    { lo: 112.2, la: 10.7,  label: 'QĐ. TRƯỜNG SA', sub: 'Việt Nam · vị trí ước lược', dots: 8, rx: 27, ry: 16 }
  ];

  const FULL = { x: B[0] - 10, y: B[1] - 10, w: (B[2] - B[0]) + 190, h: (B[3] - B[1]) + 20 };

  /* ------------------------------------------------------------------- build */
  const svg = $('#vnMap');
let provEls = {};
let pinLayer, routeLayer, poiLayer, photoLayer;
  const mapWrap = $('#mapWrap');

  function fitMap() {
    const cs = getComputedStyle(mapWrap);
    const availW = mapWrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const availH = mapWrap.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (availW < 20 || availH < 20) return;
    const ratio = FULL.w / FULL.h;
    const w = Math.min(availW, availH * ratio);
    svg.style.width = w + 'px';
    svg.style.height = (w / ratio) + 'px';
  }

  function buildMap() {
    svg.setAttribute('viewBox', `${FULL.x} ${FULL.y} ${FULL.w} ${FULL.h}`);
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');

    const defs = el('defs', {}, svg);
    const grad = el('linearGradient', { id: 'seaGrad', x1: '0', y1: '0', x2: '0', y2: '1' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#ECF8F9' }, grad);
    el('stop', { offset: '100%', 'stop-color': '#DDF0F5' }, grad);
    // vùng biển để trong suốt — ảnh nền vịnh Hạ Long hiện qua phía sau bản đồ

    const sea = el('g', { class: 'sea' }, svg);
    for (let lat = 9; lat <= 23; lat += 2) {
      const y = latToY(lat);
      el('path', { class: 'sea-grid', d: `M${FULL.x + 6} ${y}H${FULL.x + FULL.w - 6}` }, sea);
      el('text', { x: FULL.x + FULL.w - 8, y: y - 3, 'text-anchor': 'end', class: 'map-caption' }, sea).textContent = lat + '°N';
    }
    for (let lon = 103; lon <= 114; lon += 2) {
      const x = lonToX(lon);
      el('path', { class: 'sea-grid', d: `M${x} ${FULL.y + 6}V${FULL.y + FULL.h - 6}` }, sea);
    }
    el('text', { x: lonToX(109.5), y: latToY(20.3), class: 'map-caption', 'font-size': '8', 'letter-spacing': '3' }, sea).textContent = 'BIỂN ĐÔNG';
    el('text', { x: lonToX(109.5), y: latToY(19.4), class: 'map-caption', 'font-size': '5', 'letter-spacing': '.6' }, sea).textContent = 'quần đảo vẽ ở vị trí ước lược';

    const fillDefs = el('defs', {}, svg);
    Object.keys(UNITS).forEach((k) => {
      const pat = el('pattern', {
        id: 'pfill-' + k, patternUnits: 'objectBoundingBox', patternContentUnits: 'objectBoundingBox',
        width: 1, height: 1
      }, fillDefs);
      const region = REGION[UNITS[k].region] || REGION.bac;
      el('rect', { width: 1, height: 1, fill: region.base }, pat);
      const img = el('image', { href: unitPhoto(k), width: 1, height: 1, preserveAspectRatio: 'xMidYMid slice', opacity: 0.68 }, pat);
      img.setAttributeNS('http://www.w3.org/1999/xlink', 'href', unitPhoto(k));
      el('rect', { width: 1, height: 1, fill: region.base, opacity: 0.20 }, pat);
      el('rect', { width: 1, height: 1, fill: '#071E22', opacity: 0.10 }, pat);
    });
    const land = el('g', { class: 'land-mass' }, svg);
    MAP.provinces.forEach((p) => {
      const u = UNITS[UNIT_OF[p.id]] || {};
      const region = REGION[u.region] || REGION.bac;
      const path = el('path', {
        id: 'p-' + p.id, class: 'province', d: p.d,
        style: `--c:${region.base};--c-hot:${region.hot};fill:url(#pfill-${UNIT_OF[p.id]})`
      }, land);
      path.dataset.id = p.id;
      provEls[p.id] = path;
    });

    const isl = el('g', { class: 'islands' }, svg);
    ISLANDS.forEach((is) => {
      const cx = lonToX(is.lo), cy = latToY(is.la);
      const g = el('g', { class: 'archipelago' }, isl);
      el('title', {}, g).textContent = is.label + ' — ' + is.sub;
      el('ellipse', { class: 'island-area', cx, cy, rx: is.rx, ry: is.ry }, g);
      for (let i = 0; i < is.dots; i++) {
        const a = (i / is.dots) * Math.PI * 2;
        const rr = 7 + (i % 4) * 5;
        el('ellipse', { class: 'island', cx: cx + Math.cos(a) * rr, cy: cy + Math.sin(a) * rr * 0.65, rx: 2.2 + (i % 2), ry: 1.5 + (i % 2) * 0.5 }, g);
      }
      el('path', { class: 'island', d: `M${cx - 3.5} ${cy - 3.5}h7M${cx} ${cy - 7}v7` }, g);
      const labelY = is.la < 12 ? cy - is.ry - 22 : cy + is.ry + 11;
      el('text', { class: 'island-label', x: cx, y: labelY }, g).textContent = is.label;
      el('text', { class: 'island-label island-sub', x: cx, y: labelY + 8 }, g).textContent = is.sub;
    });

    const cmp = el('g', { transform: `translate(${lonToX(113.4)},${latToY(20.4)})`, opacity: '.6' }, svg);
    el('circle', { r: 13, fill: '#fff', stroke: '#9BC9D3', 'stroke-width': '.8' }, cmp);
    el('path', { d: 'M0 -11 L3.6 0 L0 -2.8 L-3.6 0Z', fill: '#F2684A' }, cmp);
    el('text', { y: '-16', 'text-anchor': 'middle', fill: '#7FA6AE', 'font-size': '6.5', 'letter-spacing': '1.2' }, cmp).textContent = 'B';

    poiLayer = el('g', { class: 'poi-layer' }, svg);
    routeLayer = el('g', { class: 'route-layer' }, svg);
    pinLayer = el('g', { class: 'pin-layer' }, svg);
    photoLayer = el('g', { class: 'photo-layer' }, svg);
  }

  /* ------------------------------------------------- thắng cảnh nổi bật (POI) */
  function renderPois(region) {
    if (!poiLayer) return;
    poiLayer.innerHTML = '';
    let list = region ? PHOTOS.region(region) : decluster(PHOTOS.LANDMARKS, 0.8);
    if (state.layer) list = list.filter((l) => l.cat === state.layer);
    list.forEach((l) => {
      const c = catOf(l.cat);
      const g = el('g', { class: 'poi', style: `--tint:${c.tint};--glow:${l.color || c.tint}` }, poiLayer);
      g.dataset.x = lonToX(l.lon);
      g.dataset.y = latToY(l.lat);
      g.dataset.slug = l.slug;
      el('circle', { class: 'poi-pulse', r: 11 }, g);
      el('circle', { class: 'poi-ring', r: 7.6 }, g);
      el('circle', { class: 'poi-core', r: 5.4 }, g);
      el('text', { class: 'poi-ico', y: 1.9 }, g).textContent = c.ico;
      el('text', { class: 'poi-name', x: 10, y: 2.4 }, g).textContent = l.name;
      g.addEventListener('mouseenter', (ev) => showPoiCard(l, ev));
      g.addEventListener('mousemove', movePoiCard);
      g.addEventListener('mouseleave', hidePoiCard);
      g.addEventListener('click', (ev) => { ev.stopPropagation(); hidePoiCard(); openLandmark(l.slug); });
    });
    scalePins();
  }

  /* Ở mức toàn quốc các ghim dễ chồng nhau — bỏ ghim nào quá sát ghim trước đó
     (bấm vào một miền sẽ thấy đủ toàn bộ ghim của miền đó) */
  function decluster(list, minDeg) {
    const out = [];
    list.forEach((l) => {
      const near = out.some((o) => Math.abs(o.lon - l.lon) < minDeg && Math.abs(o.lat - l.lat) < minDeg);
      if (!near) out.push(l);
    });
    return out;
  }

  function setPoiVisible(v) {
    if (poiLayer) poiLayer.classList.toggle('is-hidden', !v);
  }

  function setPhotoVisible(v) {
    if (photoLayer) photoLayer.classList.toggle('is-hidden', !v);
  }

  /* thẻ ảnh khi rê chuột lên ghim */
  let poiCard = null;
  function ensurePoiCard() {
    if (poiCard) return poiCard;
    poiCard = document.createElement('div');
    poiCard.className = 'poi-card';
    poiCard.hidden = true;
    document.body.appendChild(poiCard);
    return poiCard;
  }

  function showPoiCard(l, ev) {
    if (state.unit) return;
    const card = ensurePoiCard();
    const c = catOf(l.cat);
    const u = unitData(l.unit) || {};
    card.innerHTML = `
      <div class="pc-photo" style="--tint:${c.tint};background:${l.color}22">
        <img src="${esc(l.thumb)}" alt="${esc(l.name)}" loading="lazy">
        <span class="pc-cat" style="background:${c.tint}">${c.ico} ${esc(c.label)}</span>
      </div>
      <div class="pc-body">
        <strong>${esc(l.name)}</strong>
        <small>${esc(u.name || '')}${u.region ? ' · ' + esc(REGION_LABEL[u.region]) : ''}</small>
        <p>${esc(l.blurb)}</p>
        <em>Bấm để mở hồ sơ địa danh →</em>
      </div>`;
    card.hidden = false;
    movePoiCard(ev);
  }

  function movePoiCard(ev) {
    const card = poiCard;
    if (!card || card.hidden) return;
    const w = card.offsetWidth || 260, h = card.offsetHeight || 250;
    let x = ev.clientX + 20, y = ev.clientY - h / 2;
    if (x + w > window.innerWidth - 12) x = ev.clientX - w - 18;
    if (y + h > window.innerHeight - 12) y = window.innerHeight - h - 12;
    if (y < 12) y = 12;
    card.style.left = Math.max(12, x) + 'px';
    card.style.top = y + 'px';
  }

  function hidePoiCard() { if (poiCard) poiCard.hidden = true; }

  /* ------------------------- thẻ ảnh bay quanh bản đồ ở màn hình đầu ---- */
  const HERO_CARDS = [
    { slug: 'vinh-ha-long', lon: 107.05, lat: 20.90, dx: 138, dy: -74 },
    { slug: 'dai-noi-hue', lon: 107.55, lat: 16.47, dx: -186, dy: -30 },
    { slug: 'phu-quoc', lon: 103.95, lat: 10.20, dx: -176, dy: -90 }
  ];
  const heroBox = $('#mapHero');
  const heroCardEls = [];
  let heroCardsBuilt = false;

  function buildHeroCards() {
    if (heroCardsBuilt || !heroBox) return;
    const list = HERO_CARDS.map((c) => ({ c, l: PHOTOS.byslug[c.slug] })).filter((x) => x.l);
    if (!list.length) return;
    list.forEach(({ c, l }) => {
      const tint = catOf(l.cat).tint;
      const line = document.createElement('span');
      line.className = 'hc-line';
      line.style.setProperty('--tint', tint);
      const dot = document.createElement('span');
      dot.className = 'hc-dot';
      dot.style.setProperty('--tint', tint);
      const b = document.createElement('article');
      b.className = 'hero-card';
      b.tabIndex = 0;
      b.setAttribute('role', 'button');
      b.setAttribute('aria-label', 'Mở hồ sơ ' + l.name);
      b.style.setProperty('--tint', tint);
      b.dataset.photo = l.slug;
      b.innerHTML = `<button class="hc-close" type="button" aria-label="Ẩn thẻ">✕</button>
        <img src="${esc(l.thumb)}" alt="${esc(l.name)}" loading="lazy">
        <span class="hc-cap"><strong>${esc(l.name)}</strong><small>${esc((unitData(c.unit) || {}).name || '')}</small></span>
        <span class="hc-link">Xem chi tiết <span aria-hidden="true">›</span></span>`;
      b.addEventListener('click', () => openLandmark(l.slug));
      b.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLandmark(l.slug); }
      });
      const close = b.querySelector('.hc-close');
      if (close) close.addEventListener('click', (e) => {
        e.preventDefault(); e.stopPropagation();
        b.classList.add('is-hidden');
        dot.style.display = 'none';
        line.style.display = 'none';
      });
      heroBox.append(line, dot, b);
      heroCardEls.push({ c, el: b, dot, line });
    });
    heroCardsBuilt = true;
    layoutHeroCards();
  }

  function layoutHeroCards() {
    if (!heroBox || !heroCardsBuilt) return;
    const wr = mapWrap.getBoundingClientRect();
    const sr = svg.getBoundingClientRect();
    if (wr.width < 560 || !sr.width) { heroBox.classList.add('is-off'); return; }
    const toPx = (lon, lat) => ({
      x: (lonToX(lon) - FULL.x) / FULL.w * sr.width + (sr.left - wr.left),
      y: (latToY(lat) - FULL.y) / FULL.h * sr.height + (sr.top - wr.top)
    });
    heroCardEls.forEach(({ c, el, dot, line }) => {
      const a = toPx(c.lon, c.lat);
      const w = el.offsetWidth || 150, h = el.offsetHeight || 104;
      let x = a.x + c.dx - w / 2;
      let y = a.y + c.dy - h / 2;
      x = Math.max(8, Math.min(wr.width - w - 8, x));
      y = Math.max(8, Math.min(wr.height - h - 8, y));
      el.style.left = x.toFixed(1) + 'px';
      el.style.top = y.toFixed(1) + 'px';
      dot.style.left = (a.x - 4.5).toFixed(1) + 'px';
      dot.style.top = (a.y - 4.5).toFixed(1) + 'px';
      const cx = x + w / 2, cy = y + h / 2;
      const dist = Math.max(14, Math.hypot(a.x - cx, a.y - cy) - Math.min(w, h) / 2);
      const ang = Math.atan2(a.y - cy, a.x - cx);
      line.style.width = dist.toFixed(1) + 'px';
      line.style.left = cx.toFixed(1) + 'px';
      line.style.top = cy.toFixed(1) + 'px';
      line.style.transform = `rotate(${ang}rad)`;
    });
    heroBox.classList.add('is-placed');
  }

  function setHeroCardsVisible(v) {
    if (!heroBox) return;
    heroBox.classList.toggle('is-off', !v);
    if (v) layoutHeroCards();
  }


  /* -------------------------------------------------------------------- zoom */
  let anim = null;
  let currentVB = { ...FULL };

  function setViewBox(vb) {
    currentVB = vb;
    svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`);
    scalePins();
    if (heroBox) heroBox.classList.toggle('is-zoomed', vb.w < FULL.w * 0.94);
  }

  function scalePins() {
    if (!pinLayer) return;
    const pxW = svg.getBoundingClientRect().width || 1;
    const s = currentVB.w / pxW;
    pinLayer.querySelectorAll('.pin').forEach((g) => {
      g.setAttribute('transform', `translate(${g.dataset.x},${g.dataset.y}) scale(${s.toFixed(4)})`);
    });
    if (poiLayer) poiLayer.querySelectorAll('.poi').forEach((g) => {
      g.setAttribute('transform', `translate(${g.dataset.x},${g.dataset.y}) scale(${s.toFixed(4)})`);
    });
    if (photoLayer) photoLayer.querySelectorAll('.photo-spot').forEach((g) => {
      g.setAttribute('transform', `translate(${g.dataset.x},${g.dataset.y}) scale(${s.toFixed(4)})`);
    });
  }

  function flyTo(target, ms) {
    cancelAnimationFrame(anim);
    const from = { ...currentVB };
    const dur = ms || 820;
    const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 3);
    (function step(now) {
      const t = Math.min(1, (now - t0) / dur);
      const e = ease(t);
      setViewBox({
        x: from.x + (target.x - from.x) * e,
        y: from.y + (target.y - from.y) * e,
        w: from.w + (target.w - from.w) * e,
        h: from.h + (target.h - from.h) * e
      });
      if (t < 1) anim = requestAnimationFrame(step);
    })(t0);
  }

  function unitVB(key) {
    const [x0, y0, x1, y1] = unitBBox(key);
    const box = svg.getBoundingClientRect();
    const ratio = box.height > 20 ? box.width / box.height : FULL.w / FULL.h;
    let w = Math.max((x1 - x0) * 1.45, 60);
    let h = w / ratio;
    if (h < (y1 - y0) * 1.45) { h = Math.max((y1 - y0) * 1.45, 60); w = h * ratio; }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }

  /* ------------------------------------------------------------------ tooltip */
  const tt = $('#tooltip');
  function showTip(pathId, ev) {
    if ($('#hub').classList.contains('open')) return;
    const key = unitOfPath(pathId);
    const u = unitData(key);
    if (!u) return;
    $('#ttName').textContent = u.name;
    $('#ttNick').textContent = u.type;
    const t = unitTemp(key);
    $('#ttTemp').textContent = t == null ? '—' : t;
    $('#ttIcons').innerHTML = ['Từ: ' + u.formedFrom.join(' + '), ...(u.tags || []).slice(0, 2)]
      .map((k) => `<span>${esc(k)}</span>`).join('');
    const photoBox = $('#ttPhoto');
    const photoImg = $('#ttImg');
    if (photoBox && photoImg) {
      const unitPhotos = typeof PHOTOS.byUnit === 'function' ? PHOTOS.byUnit(key) : ((PHOTOS.byUnit && PHOTOS.byUnit[key]) || []);
      const photo = unitPhotos[0] || (window.UnitPhotos && window.UnitPhotos[key]) || (PHOTOS.photoFor && PHOTOS.photoFor(u.name)) || { img: FALLBACK_PHOTO };
      if (photo) {
        photoImg.src = photo.thumb || photo.img || photo.url;
        photoImg.alt = u.name;
        photoBox.hidden = false;
      } else {
        photoImg.removeAttribute('src');
        photoBox.hidden = true;
      }
    }
    tt.hidden = false;
    moveTip(ev);
  }
  function moveTip(ev) {
    if (tt.hidden) return;
    const w = tt.offsetWidth || 260, h = tt.offsetHeight || 130;
    let x = ev.clientX + 18, y = ev.clientY + 18;
    if (x + w > window.innerWidth - 10) x = ev.clientX - w - 14;
    if (y + h > window.innerHeight - 10) y = ev.clientY - h - 14;
    tt.style.left = Math.max(10, x) + 'px';
    tt.style.top = Math.max(10, y) + 'px';
  }
  const hideTip = () => { tt.hidden = true; };

  /* ------------------------------------------------------------------ filters */
  function unitHasFilter(key, f) {
    if (f === 'all') return true;
    const u = unitData(key);
    const tags = (u.tags || []).map((t) => t.toLowerCase());
    return (FILTERS[f].match || []).some((m) => tags.some((t) => t.includes(m)));
  }

  function applyFilter(f) {
    state.filter = f;
    $$('#chipRow .chip').forEach((c) => c.classList.toggle('is-active', c.dataset.filter === f));
    MAP.provinces.forEach((p) => {
      const ok = unitHasFilter(unitOfPath(p.id), f);
      provEls[p.id].classList.toggle('is-dim', !ok && unitOfPath(p.id) !== state.unit);
    });
    if (f !== 'all') {
      const n = allUnitKeys().filter((k) => unitHasFilter(k, f)).length;
      toast(`${n} đơn vị phù hợp với “${FILTERS[f].label}”`);
    }
  }

  /* -------------------------------------------------------------------- pins */
  function pinPos(pathId, dest) {
    const g = provGeo(pathId);
    const [x0, y0, x1, y1] = g.bbox;
    return { x: x0 + dest.rx * (x1 - x0), y: y0 + dest.ry * (y1 - y0) };
  }

  function renderPins(key) {
    pinLayer.innerHTML = '';
    routeLayer.innerHTML = '';
    let items = unitDestinations(key);
    if (state.layer) items = items.filter((it) => it.dest.cat === state.layer);
    const g = el('g', { class: 'pin-g show' }, pinLayer);
    items.forEach((it, i) => {
      const p = pinPos(it.path, it.dest);
      const color = (CATS[it.dest.cat] || CATS['di-san']).color;
      const pg = el('g', { class: 'pin', style: `--pin:${color}` }, g);
      pg.dataset.x = p.x; pg.dataset.y = p.y; pg.dataset.idx = i;
      el('circle', { class: 'pin-halo', r: 10 }, pg);
      el('circle', { class: 'pin-dot', r: 6.4 }, pg);
      el('text', { class: 'pin-num', y: 2.4 }, pg).textContent = i + 1;
      el('title', {}, pg).textContent = it.dest.name;
      const label = el('text', { class: 'pin-label', x: 11, y: 3.4 }, pg);
      label.textContent = it.dest.name;
      pg.addEventListener('click', (ev) => { ev.stopPropagation(); openDest(key, i); });
    });
    scalePins();
  }

  function drawRoute(key, names) {
    routeLayer.innerHTML = '';
    const items = unitDestinations(key);
    const pts = names.map((n) => {
      const i = items.findIndex((x) => x.dest.name === n);
      return i >= 0 ? pinPos(items[i].path, items[i].dest) : null;
    }).filter(Boolean);
    if (pts.length < 2) return;
    el('path', {
      class: 'route-line',
      d: pts.map((p, i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1)).join(' ')
    }, routeLayer);
  }

  /* ------------------------------------------------------------------- miền */
  const regionUnits = (region) => allUnitKeys().filter((k) => UNITS[k].region === region);

  function regionVB(region) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    MAP.provinces.forEach((p) => {
      const u = UNITS[UNIT_OF[p.id]];
      if (!u || u.region !== region) return;
      x0 = Math.min(x0, p.bbox[0]); y0 = Math.min(y0, p.bbox[1]);
      x1 = Math.max(x1, p.bbox[2]); y1 = Math.max(y1, p.bbox[3]);
    });
    if (!isFinite(x0)) return { ...FULL };
    const box = svg.getBoundingClientRect();
    const ratio = box.height > 20 ? box.width / box.height : FULL.w / FULL.h;
    let w = Math.max((x1 - x0) * 1.14, 60);
    let h = w / ratio;
    if (h < (y1 - y0) * 1.14) { h = Math.max((y1 - y0) * 1.14, 60); w = h * ratio; }
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return { x: cx - w / 2, y: cy - h / 2, w, h };
  }

  function setRegionDim(region) {
    MAP.provinces.forEach((p) => {
      const r = (UNITS[UNIT_OF[p.id]] || {}).region;
      provEls[p.id].classList.toggle('is-dim', !!region && r !== region);
    });
  }

  /* Tô sáng những đơn vị đã được xác nhận "đã đến" (Hộ chiếu 2.0). */
  function paintMap(on) {
    const arr = (window.Passport2 && window.Passport2.visitedKeys) ? window.Passport2.visitedKeys() : [];
    const set = {};
    arr.forEach((k) => { set[k] = 1; });
    MAP.provinces.forEach((p) => {
      provEls[p.id].classList.toggle('is-visited', !!on && !!set[unitOfPath(p.id)]);
    });
  }

  function clearRegion(keepCamera) {
    state.region = null;
    document.body.classList.remove('unit-focus');
    if (window.Music && window.Music.clearUnit) window.Music.clearUnit();
    setRegionDim(null);
    renderPois(null);
    setPoiVisible(true);
    setPhotoVisible(true);
    $$('#regionBar .rb-btn').forEach((b) => b.classList.remove('is-active'));
    if (!keepCamera) flyTo({ ...FULL });
  }

  function shotCard(l, extraClass) {
    const c = catOf(l.cat);
    const u = unitData(l.unit) || {};
    return `<button class="shot-card ${extraClass || ''}" data-photo="${l.slug}" style="--tint:${c.tint}">
      <img src="${esc(l.thumb)}" alt="${esc(l.name)}" loading="lazy">
      <span class="sc-tag" style="background:${c.tint}">${c.ico}</span>
      <span class="sc-text">
        <strong>${esc(l.name)}</strong>
        <small>${esc(u.name || '')}</small>
      </span>
    </button>`;
  }

  function openRegion(region) {
    document.body.classList.remove('unit-focus');
    hideSpotlight();
    const info = REGION_INFO[region];
    if (!info) return;
    const shots = PHOTOS.region(region);
    const banner = (PHOTOS.hero && PHOTOS.hero(region)) || shots[0];
    const units = regionUnits(region);

    // thoát khỏi đơn vị đang mở (nếu có) nhưng giữ camera theo miền
    state.unit = null;
    document.body.classList.remove('unit-focus');
    MAP.provinces.forEach((p) => provEls[p.id].classList.remove('is-active'));
    if (pinLayer) pinLayer.innerHTML = '';
    if (routeLayer) routeLayer.innerHTML = '';
    syncSound(false);
    hidePoiCard();
    setHeroCardsVisible(false);

    state.region = region;
    setRegionDim(region);
    renderPois(region);
    setPoiVisible(true);
    setPhotoVisible(true);
    $$('#regionBar .rb-btn').forEach((b) => b.classList.toggle('is-active', b.dataset.region === region));
    if (window.Music) window.Music.setRegion(region);

    hubScroll.innerHTML = `
      <div class="hub-hero hub-hero--region ${banner ? 'has-photo' : ''}"
           ${banner ? `style="--cover:${cssUrl(banner.img)}"` : ''}>
        <div class="hub-top">
          <span class="hub-region">Khám phá · ${units.length} đơn vị hành chính</span>
          <button class="hub-close" data-close-hub aria-label="Đóng">✕</button>
        </div>
        <h2><span class="hub-emoji">${info.ico}</span>${esc(REGION_LABEL[region])}</h2>
        <p class="hub-nick">${esc(info.tag)}</p>
        <p class="hub-slogan">${esc(info.blurb)}</p>
        <div class="hub-tags">
          <span>${shots.length} thắng cảnh có ảnh</span>
          <span>${units.length} đơn vị</span>
        </div>
        <button class="hub-sound hub-sound--music playing" data-region-music="${region}">
          <span class="snd">♪</span> Nhạc nền: ${esc(info.music)}
        </button>
      </div>
      <div class="hub-body">
        <p class="block-label">Thắng cảnh nổi bật ${shots.length ? '· ' + shots.length + ' điểm' : ''}</p>
        <div class="shot-grid">${shots.map((l) => shotCard(l)).join('')}</div>

        <p class="block-label" style="margin-top:26px">Ẩm thực đặc trưng</p>
        <div class="chip-cloud">${info.foods.map((f) => `<span class="mini-chip food">${esc(f)}</span>`).join('')}</div>

        <p class="block-label" style="margin-top:26px">Các đơn vị trong ${esc(REGION_LABEL[region])}</p>
        <div class="unit-list">
          ${units.map((k) => {
            const u = UNITS[k];
            const has = state.stamps.includes(k);
            return `<button class="unit-row ${has ? 'is-stamped' : ''}" data-unit="${k}">
              <span class="ur-no">${u.no}</span>
              <span class="ur-main"><strong>${esc(u.name)}</strong><small>${esc(u.type === 'Tỉnh' ? 'Tỉnh' : 'Thành phố TW')} · ${(u.tags || []).slice(0, 2).join(' · ')}</small></span>
              <span class="arrow">›</span>
            </button>`;
          }).join('')}
        </div>

        <div class="hub-cta"><button class="btn btn--gold" data-region-plan="${region}">Nhờ AI lập lịch trình ${esc(REGION_LABEL[region])}</button></div>
        <div class="hub-cta" style="margin-top:0"><button class="btn btn--ghost" data-region-exit>← Về toàn quốc</button></div>
      </div>`;

    showHub();
    flyTo(regionVB(region), 900);
    bindRegionEvents(region);
  }

  function bindRegionEvents(region) {
    hubScroll.querySelectorAll('[data-close-hub]').forEach((b) => b.addEventListener('click', () => closeHub()));
    hubScroll.querySelectorAll('[data-photo]').forEach((b) => b.addEventListener('click', () => openLandmark(b.dataset.photo)));
    hubScroll.querySelectorAll('[data-unit]').forEach((b) => b.addEventListener('click', () => openUnit(b.dataset.unit)));
    const mb = hubScroll.querySelector('[data-region-music]');
    if (mb) mb.addEventListener('click', () => {
      window.Music && window.Music.setRegion(region);
      mb.classList.add('playing');
      toast('Đang phát ' + REGION_INFO[region].music, true);
    });
    const plan = hubScroll.querySelector('[data-region-plan]');
    if (plan) plan.addEventListener('click', () => {
      window.Chat && window.Chat.open(`Lập lịch trình 4 ngày 3 đêm khám phá ${REGION_LABEL[region]} cho 2 người, ngân sách 6 triệu, thích di sản và ẩm thực`);
    });
    const ex = hubScroll.querySelector('[data-region-exit]');
    if (ex) ex.addEventListener('click', () => { closeHub(false); clearRegion(false); });
  }

  /* ------------------------------------------------------- thắng cảnh: mở */
  function findDestIdx(key, l) {
    const items = unitDestinations(key);
    const target = PHOTOS.normalize ? PHOTOS.normalize(l.name) : l.name.toLowerCase();
    let best = -1, bestScore = 0;
    items.forEach((x, i) => {
      const n = PHOTOS.normalize ? PHOTOS.normalize(x.dest.name) : x.dest.name.toLowerCase();
      let s = 0;
      if (n === target) s = 1;
      else if (target.length > 7 && n.indexOf(target) >= 0) s = 0.9;
      else if (n.length > 7 && target.indexOf(n) >= 0) s = 0.85;
      if (s > bestScore) { bestScore = s; best = i; }
    });
    return bestScore >= 0.85 ? best : -1;
  }

  function openLandmark(slug) {
    const l = PHOTOS.byslug[slug];
    if (!l) return;
    const idx = findDestIdx(l.unit, l);
    if (idx >= 0) {
      const same = state.unit === l.unit;
      openUnit(l.unit);
      setTimeout(() => openDest(l.unit, idx), same ? 120 : 760);
      return;
    }
    openSpotlight(l);
  }

  function openSpotlight(l) {
    const u = unitData(l.unit) || {};
    const c = catOf(l.cat);
    const others = PHOTOS.region(l.region).filter((x) => x.slug !== l.slug).slice(0, 6);

    sheet.innerHTML = `
      <button class="sheet-close" data-close-modal aria-label="Đóng">✕</button>
      <div class="sheet-photo">
        <img src="${esc(l.img)}" alt="${esc(l.name)}">
        <div class="sp-shade"></div>
        <div class="sp-cap">
          <span class="sp-cat" style="background:${c.tint}">${c.ico} ${esc(c.label)}</span>
          <h2 id="modalTitle">${esc(l.name)}</h2>
          <p>${esc(l.blurb)}</p>
        </div>
        <span class="sp-credit">Ảnh: ${esc(l.credit || 'Wikimedia Commons')}</span>
      </div>
      <div class="sheet-body">
        <section class="sec">
          <div class="sec-head"><span class="sec-ico">01</span><h3>Thắng cảnh này ở đâu?</h3></div>
          <div class="info-table">
            <dl class="info-cell"><dt>Đơn vị hành chính</dt><dd>${esc(u.name || '—')} · ${u.no || '—'}/34</dd></dl>
            <dl class="info-cell"><dt>Vùng miền</dt><dd>${esc(REGION_LABEL[l.region] || '')}</dd></dl>
            <dl class="info-cell"><dt>Hình thành từ</dt><dd>${esc((u.formedFrom || []).join(' + '))}</dd></dl>
            <dl class="info-cell"><dt>Toạ độ</dt><dd>${l.lon.toFixed(2)}°B, ${l.lat.toFixed(2)}°Đ</dd></dl>
          </div>
          <div class="notice"><b>Thời điểm nên đi</b><span>${esc(u.bestTime || '')}</span></div>
        </section>
        <section class="sec">
          <div class="sec-head"><span class="sec-ico">02</span><h3>Tổng quan ${esc(REGION_LABEL[l.region] || '')}</h3></div>
          <p>${esc(u.intro || '')}</p>
        </section>
        ${others.length ? `
        <section class="sec">
          <div class="sec-head"><span class="sec-ico">03</span><h3>Thắng cảnh khác cùng miền</h3></div>
          <div class="shot-grid">${others.map((x) => shotCard(x)).join('')}</div>
        </section>` : ''}
        <div class="sheet-actions">
          <button class="btn btn--gold" data-open-unit="${esc(l.unit)}">Mở hồ sơ ${esc(u.name || '')}</button>
          <button class="btn btn--ghost" data-ask-landmark="${esc(l.name)}">Hỏi AI đường đi</button>
        </div>
      </div>`;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('panel-open');
    sheet.scrollTop = 0;
    sheet.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', closeModal));
    sheet.querySelectorAll('[data-photo]').forEach((b) => b.addEventListener('click', () => { closeModal(); setTimeout(() => openLandmark(b.dataset.photo), 220); }));
    const ou = sheet.querySelector('[data-open-unit]');
    if (ou) ou.addEventListener('click', () => { closeModal(); setTimeout(() => openUnit(l.unit), 200); });
    const ask = sheet.querySelector('[data-ask-landmark]');
    if (ask) ask.addEventListener('click', () => {
      closeModal();
      window.Chat && window.Chat.open(`Hỏi My VIETNAM đường đi tới ${l.name} ở ${u.name || ''}, đi mùa nào đẹp và ăn gì quanh đó?`);
    });
  }

  /* ------------------------------------------------- thư viện ảnh thắng cảnh */
  function renderGallery(regionFilter) {
    const list = regionFilter ? PHOTOS.region(regionFilter) : PHOTOS.LANDMARKS;
    $('#galleryBody').innerHTML = `
      <p class="gal-intro">Bộ <b>${PHOTOS.LANDMARKS.length}</b> thắng cảnh tiêu biểu của cả nước — bấm một tấm ảnh để mở hồ sơ địa danh,
        hoặc chuyển sang bản đồ để xem vị trí. Ảnh: Wikimedia Commons / Wikipedia (chi tiết trong <code>img/CREDITS.md</code>).</p>
      <div class="chips" id="galChips">
        <button class="chip ${!regionFilter ? 'is-active' : ''}" data-gal="all">Tất cả</button>
        <button class="chip ${regionFilter === 'bac' ? 'is-active' : ''}" data-gal="bac">Miền Bắc</button>
        <button class="chip ${regionFilter === 'trung' ? 'is-active' : ''}" data-gal="trung">Miền Trung</button>
        <button class="chip ${regionFilter === 'nam' ? 'is-active' : ''}" data-gal="nam">Miền Nam</button>
      </div>
      <div class="shot-grid shot-grid--wide" style="margin-top:16px">
        ${list.map((l) => shotCard(l)).join('')}
      </div>`;
    $$('#galChips .chip').forEach((b) => b.addEventListener('click', () => renderGallery(b.dataset.gal === 'all' ? null : b.dataset.gal)));
    $$('#galleryBody [data-photo]').forEach((b) => b.addEventListener('click', () => {
      closeDrawers();
      setTimeout(() => openLandmark(b.dataset.photo), 260);
    }));
  }

  const hub = $('#hub');
  const hubScroll = $('#hubScroll');
  const stage = $('#stage');

  function showHub() {
    hubScroll.scrollTop = 0;
    hub.classList.add('open');
    document.body.classList.add('panel-open');
    hub.setAttribute('aria-hidden', 'false');
    stage.classList.add('hub-open');
    $('#hero').classList.add('is-hidden');
  }

  /* Bật/tắt âm thanh vùng đất (WebAudio) — tự hạ nhỏ nhạc nền khi bật */
  function syncSound(on) {
    state.soundOn = !!on;
    syncSoundBtn();
    if (window.Music) window.Music.duck(!!on);
  }

  /* ---------------------------------------------------------- province maps */
  const PM_PALETTE = ['#F6D99F', '#BFE3D2', '#F1B7A5', '#C9C3E8', '#F0E2A6', '#B7DCEB', '#E5C6A8', '#CDE8C2', '#F3C9D8', '#C7D8F2'];
  const pmCache = {};
  const pmWait = {};

  function loadProvinceMap(key, cb) {
    if (window.ProvinceMaps && window.ProvinceMaps[key]) return cb(window.ProvinceMaps[key]);
    if (pmCache[key]) return cb(pmCache[key]);
    if (pmWait[key]) { pmWait[key].push(cb); return; }
    pmWait[key] = [cb];
    const s = document.createElement('script');
    s.src = 'js/province-maps/' + encodeURIComponent(key) + '.js?v=2';
    s.onload = function () {
      const map = (window.ProvinceMaps && window.ProvinceMaps[key]) || null;
      if (map) pmCache[key] = map;
      (pmWait[key] || []).forEach((fn) => { try { fn(map); } catch (e) {} });
      delete pmWait[key];
    };
    s.onerror = function () {
      (pmWait[key] || []).forEach((fn) => { try { fn(null); } catch (e) {} });
      delete pmWait[key];
    };
    document.head.appendChild(s);
  }

  function provinceMapSvg(map, large) {
    if (!map || !map.districts || !map.districts.length) return '';
    const total = map.districts.reduce((a, d) => a + (d.area || 0), 0) || 1;
    const threshold = large ? 0.006 : 0.055;
    const labels = map.districts.filter((d) => d.area / total >= threshold).slice(0, large ? 18 : 5);
    const fs = large ? 9.5 : 5.6;
    const paths = map.districts.map((d, i) => `<path class="pm-district" d="${d.d}" fill="${PM_PALETTE[i % PM_PALETTE.length]}" stroke="#fff" stroke-width="${large ? 0.9 : 0.7}"><title>${esc(d.name)}</title></path>`).join('');
    const texts = labels.map((d) => `<text class="pm-label" x="${d.cx}" y="${d.cy}" font-size="${fs}">${esc(d.name)}</text>`).join('');
    const inset = large ? `
      <g class="pm-inset" transform="translate(${Math.max(8, map.width - 158)},18)">
        <rect width="142" height="88" rx="6" fill="#FFFDF7" stroke="#8FB6BE" stroke-width=".8" opacity=".97"/>
        <text x="71" y="14" class="pm-inset-title">QĐ. HOÀNG SA · TRƯỜNG SA</text>
        <ellipse cx="38" cy="43" rx="22" ry="12" fill="rgba(231,193,132,.12)" stroke="#C9974F" stroke-width=".8" stroke-dasharray="3 2"/>
        <ellipse cx="101" cy="61" rx="28" ry="14" fill="rgba(231,193,132,.12)" stroke="#C9974F" stroke-width=".8" stroke-dasharray="3 2"/>
        <circle cx="31" cy="41" r="1.8" fill="#C9974F"/><circle cx="45" cy="46" r="1.5" fill="#C9974F"/>
        <circle cx="94" cy="59" r="1.7" fill="#C9974F"/><circle cx="109" cy="65" r="1.6" fill="#C9974F"/>
        <text x="71" y="79" class="pm-inset-sub">Việt Nam · vị trí ước lược</text>
      </g>` : `
      <g class="pm-inset is-mini" transform="translate(${Math.max(6, map.width - 84)},10)">
        <rect width="78" height="46" rx="4" fill="#FFFDF7" stroke="#8FB6BE" stroke-width=".6" opacity=".96"/>
        <text x="39" y="9" class="pm-inset-title" font-size="4.2">HOÀNG SA · TRƯỜNG SA</text>
        <ellipse cx="22" cy="25" rx="12" ry="7" fill="rgba(231,193,132,.12)" stroke="#C9974F" stroke-width=".6" stroke-dasharray="2 1.5"/>
        <ellipse cx="56" cy="34" rx="16" ry="8" fill="rgba(231,193,132,.12)" stroke="#C9974F" stroke-width=".6" stroke-dasharray="2 1.5"/>
        <circle cx="18" cy="24" r="1.1" fill="#C9974F"/><circle cx="53" cy="33" r="1.1" fill="#C9974F"/>
      </g>`;
    return `<svg class="pm-svg${large ? ' is-large' : ''}" viewBox="${map.viewBox}" role="img" aria-label="Bản đồ hành chính ${esc(map.name)}" preserveAspectRatio="xMidYMid meet">
      <rect width="${map.width}" height="${map.height}" fill="#EAF5F7"/>
      <g class="pm-shape">${paths}</g>
      <g class="pm-labels">${texts}</g>
      ${inset}
    </svg>`;
  }

  let pmOverlay = null;
  function buildProvinceMapModal() {
    if (pmOverlay) return;
    pmOverlay = document.createElement('div');
    pmOverlay.className = 'pm-overlay';
    pmOverlay.id = 'provinceMapModal';
    pmOverlay.hidden = true;
    pmOverlay.innerHTML = `<div class="pm-backdrop" data-pm-close></div>
      <section class="pm-panel" role="dialog" aria-modal="true" aria-labelledby="pmTitle">
        <header class="pm-head"><div><p class="pm-kicker">Bản đồ hành chính</p><h2 id="pmTitle">Đơn vị</h2></div><button class="pm-close" type="button" data-pm-close aria-label="Đóng">✕</button></header>
        <div class="pm-canvas" id="pmCanvas"><p class="pm-loading">Đang tải bản đồ…</p></div>
        <p class="pm-credit">Ranh giới quận/huyện: geoBoundaries VNM ADM2 (2020) · CC BY 3.0 IGO · OCHA ROAP / Chính phủ Việt Nam. QĐ. Hoàng Sa và QĐ. Trường Sa hiển thị ở vị trí ước lược.</p>
      </section>`;
    document.body.appendChild(pmOverlay);
    pmOverlay.addEventListener('click', (e) => { if (e.target.closest('[data-pm-close]')) closeProvinceMap(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && pmOverlay && !pmOverlay.hidden) closeProvinceMap(); });
  }
  function openProvinceMap(key) {
    const u = unitData(key);
    if (!u) return;
    buildProvinceMapModal();
    pmOverlay.hidden = false;
    document.body.classList.add('pm-open');
    $('#pmTitle', pmOverlay).textContent = u.name;
    const host = $('#pmCanvas', pmOverlay);
    host.innerHTML = '<p class="pm-loading">Đang tải bản đồ…</p>';
    loadProvinceMap(key, (map) => {
      host.innerHTML = map ? provinceMapSvg(map, true) : '<p class="pm-loading">Chưa có dữ liệu bản đồ hành chính cho đơn vị này.</p>';
    });
  }
  function closeProvinceMap() {
    if (!pmOverlay) return;
    pmOverlay.hidden = true;
    document.body.classList.remove('pm-open');
  }

  function showSpotlight(key) {
    const u = unitData(key);
    if (!u) return;
    let el = $('#unitSpotlight');
    if (!el) {
      el = document.createElement('aside');
      el.id = 'unitSpotlight';
      el.className = 'unit-spotlight';
      document.body.appendChild(el);
    }
    const shots = PHOTOS.unitPhotos(key);
    el.innerHTML = `<div class="us-map" id="unitMapHost"><div class="us-map-loading">Đang tải bản đồ hành chính…</div>
        <button class="us-map-open" type="button" data-province-map="${esc(key)}">Mở bản đồ lớn ↗</button>
        <div class="us-cap"><small>${esc(REGION_LABEL[u.region] || 'Việt Nam')}</small><h2>${esc(u.name)}</h2></div></div>
      <p class="us-quote">${esc(u.intro || '')}</p>
      <div class="us-stats"><span><b>${unitDestinations(key).length}</b>điểm đến</span><span><b>${shots.length}</b>ảnh</span><span><b>${(u.foods || []).length}</b>đặc sản</span></div>
      <p class="us-note">Bản đồ hành chính · <span id="usMapCount">đang tải</span></p>`;
    el.hidden = false;
    loadProvinceMap(key, (map) => {
      const host = $('#unitMapHost');
      if (!host) return;
      if (!map) { host.querySelector('.us-map-loading').textContent = 'Chưa có dữ liệu bản đồ cho đơn vị này.'; return; }
      const old = host.querySelector('.pm-svg, .us-map-loading');
      if (old) old.remove();
      host.insertAdjacentHTML('afterbegin', provinceMapSvg(map, false));
      const count = $('#usMapCount');
      if (count) count.textContent = map.districts.length + ' quận/huyện · vị trí ước lược';
    });
  }
  function hideSpotlight() { const el = $('#unitSpotlight'); if (el) el.hidden = true; }

  function openUnit(key) {
    const u = unitData(key);
    if (!u) return;
    // đơn vị khác miền đang khám phá → bỏ chế độ miền, nhưng giữ camera
    if (state.region && state.region !== u.region) clearRegion(true);
    state.unit = key;
    document.body.classList.add('unit-focus');
    hideTip();
    hidePoiCard();
    setPoiVisible(false);
    setPhotoVisible(false);
    setHeroCardsVisible(false);
    if (window.Music) window.Music.setRegion(u.region);
    if (window.Music && window.Music.setUnit) window.Music.setUnit(key);

    MAP.provinces.forEach((p) => {
      provEls[p.id].classList.toggle('is-active', unitOfPath(p.id) === key);
    });

    const items = unitDestinations(key);
    const groups = CAT_ORDER.map((c) => ({
      key: c, label: CATS[c].label, color: CATS[c].color,
      items: items.map((x, i) => ({ ...x, i })).filter((x) => x.dest.cat === c || (c === 'thien-nhien' && x.dest.cat === 'chua-lanh'))
    })).filter((g) => g.items.length);

    const viewed = (state.viewed[key] || []).length;
    const hasStamp = state.stamps.includes(key);
    const visit = (window.Passport2 && window.Passport2.entry) ? window.Passport2.entry(key) : null;
    const bingo = unitBingo(key);
    const shots = PHOTOS.unitPhotos(key);

    hubScroll.innerHTML = `
      <div class="hub-hero ${shots.length ? 'has-photo' : ''}" ${shots.length ? `style="--cover:${cssUrl(shots[0].img)}"` : ''}>
        <div class="hub-top">
          <span class="hub-region">${esc(REGION_LABEL[u.region] || 'Việt Nam')} · ${u.type === 'Tỉnh' ? 'Tỉnh' : 'Thành phố'}</span>
          <span class="hub-top-actions">
            ${state.region ? `<button class="hub-back" data-back-region="${state.region}" title="Về tổng quan ${esc(REGION_LABEL[state.region])}">← ${esc(REGION_LABEL[state.region])}</button>` : ''}
            <button class="hub-close" data-close-hub aria-label="Đóng">✕</button>
          </span>
        </div>
        <h2>${esc(u.name)}</h2>
        <p class="hub-nick">Hình thành từ: ${u.formedFrom.map((x) => `<span class="pill-soft">${esc(x)}</span>`).join(' ')}</p>
        <p class="hub-slogan">${esc(u.intro)}</p>
        <div class="hub-tags">${(u.tags || []).map((k) => `<span>${esc(k)}</span>`).join('')}</div>
        <button class="hub-sound" data-sound="${esc((DATA[(u.paths || [])[0]] || {}).sound || 'wave')}">
          <span class="snd">${state.soundOn ? '❚❚' : '▶'}</span> Nghe âm thanh vùng đất
        </button>
      </div>
      <div class="hub-body">
        <p class="block-label">Thời điểm & lưu ý</p>
        <div class="facts">
          <div class="fact"><dt>Thời điểm nên đi</dt><dd>${esc(u.bestTime)}</dd></div>
          <div class="fact"><dt>Đơn vị hành chính</dt><dd>${esc(u.type)} · ${u.no}/34</dd></div>
        </div>
        <div class="notice"><b>Lưu ý thực tế</b><span>${esc(u.tips)}</span></div>

        ${window.STORY && window.STORY[key] ? '<div class="hub-story-cta"><button class="btn btn--story" data-story="' + esc(key) + '"><span class="bs-ico">▶</span><span class="bs-text"><strong>Bắt đầu hành trình khám phá</strong><small>' + window.STORY[key].chapters.length + ' chương kể chuyện · có thuyết minh tiếng Việt</small></span></button></div>' : ''}

        ${window.RichGuideManifest && window.RichGuideManifest[key] ? `<div class="hub-story-cta"><button class="btn btn--rich" data-rich-guide="${esc(key)}"><span class="bs-ico">📖</span><span class="bs-text"><strong>Mở cẩm nang đầy đủ</strong><small>${window.RichGuideManifest[key].records} mục · nội dung gốc + ảnh có ghi nguồn</small></span></button></div>` : ''}

        <div class="hub-map-cta"><button class="btn btn--ghost" data-province-map="${esc(key)}">🗺 Bản đồ hành chính ${esc(u.name)}</button></div>

        <div class="hub-visit-cta">
          ${visit
            ? `<div class="visit-done"><span class="vd-ico">✓</span><span><strong>Đã xác nhận đến ${esc(u.name)}</strong><small>${esc(visit.date)} · ${visit.method === 'gps' ? 'xác thực bằng GPS' : 'tự khai có ghi chú/ảnh'}</small></span></div>`
            : `<button class="btn btn--visit" data-visit="${esc(key)}">📍 Tôi đã đến đây</button>`}
        </div>

        <p class="block-label" style="margin-top:24px">Khu vực & điểm nổi tiếng</p>
        <ul class="hl-list">
          ${u.highlights.map((h) => `<li><b>${esc(h[0])}</b><span>${esc(h[1])}</span></li>`).join('')}
        </ul>

        <p class="block-label" style="margin-top:22px">Gợi ý check-in</p>
        <div class="chip-cloud">${(u.checkins || []).map((c) => `<span class="mini-chip">${esc(c)}</span>`).join('')}</div>

        <p class="block-label" style="margin-top:22px">Ẩm thực & đặc sản</p>
        <div class="chip-cloud">${(u.foods || []).map((f) => `<span class="mini-chip food">${esc(f)}</span>`).join('')}</div>

        <p class="block-label" style="margin-top:26px">Hồ sơ địa danh chi tiết · ${items.length} ghim</p>
        ${groups.map((g) => `
          <div class="dest-group">
            <div class="cat-head" style="--pin:${g.color}"><i></i>${esc(g.label)}</div>
            ${g.items.map((x) => `
              <button class="dest-item" data-dest="${x.i}" style="--pin:${g.color}">
                <span class="dest-idx">${x.i + 1}</span>
                <span>
                  <strong>${esc(x.dest.name)}</strong>
                  <small>${esc(x.prov)} · ${esc(x.dest.duration || '')}</small>
                </span>
                <span class="arrow">›</span>
              </button>`).join('')}
          </div>`).join('')}

        <p class="block-label" style="margin-top:24px">Thử thách bản địa</p>
        <div class="bingo-grid">
          ${bingo.map((b, i) => `<button class="bingo-cell ${(state.bingo[key] || []).includes(i) ? 'on' : ''}" data-bingo-cell="${i}">${esc(b)}</button>`).join('')}
        </div>

        <div class="hub-cta">
          <button class="btn btn--gold" data-plan="${key}">Lập lịch trình với AI</button>
        </div>
        <div class="hub-cta" style="margin-top:0">
          <button class="btn btn--ghost" data-trip-add="${key}">＋ Lưu đơn vị này vào lịch trình</button>
        </div>
        <p class="block-label" style="margin-top:18px">Con dấu hộ chiếu</p>
        <p style="margin:0;font-size:11.5px;color:var(--muted);line-height:1.7">
          ${hasStamp
            ? `Bạn đã mở khoá con dấu <b style="color:var(--coral)">${esc(u.stamp)}</b>.`
            : `Mở hồ sơ 3 địa danh (đang xem ${Math.min(viewed, 3)}/3) để nhận con dấu “${esc(u.stamp)}”.`}
        </p>

        <p class="block-label" style="margin-top:26px">Đánh giá & bình luận</p>
        <div class="hub-reviews" data-reviews="${esc(key)}"><p class="rv-empty">Đang tải đánh giá…</p></div>
      </div>`;

    showHub();
    showSpotlight(key);

    renderPins(key);
    flyTo(unitVB(key));
    bindHubEvents(key, bingo);
  }

  function closeHub(restore) {
    hideSpotlight();
    hub.classList.remove('open');
    document.body.classList.remove('panel-open');
    hub.setAttribute('aria-hidden', 'true');
    stage.classList.remove('hub-open');
    $('#hero').classList.remove('is-hidden');
    state.unit = null;
    document.body.classList.remove('unit-focus');
    MAP.provinces.forEach((p) => provEls[p.id].classList.remove('is-active'));
    if (pinLayer) pinLayer.innerHTML = '';
    if (routeLayer) routeLayer.innerHTML = '';
    window.AmbientSound && window.AmbientSound.stop();
    syncSound(false);
    if (!state.region && window.Music && window.Music.clearUnit) window.Music.clearUnit();

    if (state.region) {
      // vẫn đang khám phá một miền → giữ tô sáng miền + ghim thắng cảnh, nghe nhạc miền
      setPoiVisible(true);
      setPhotoVisible(true);
      if (restore !== false) flyTo(regionVB(state.region), 700);
      if (window.Music) window.Music.setRegion(state.region);
      return;
    }
    setPoiVisible(true);
    setHeroCardsVisible(true);
    if (restore !== false) flyTo({ ...FULL });
    /* Về sảnh chờ KHÔNG cắt nhạc miền đang phát; chỉ phát nhạc mở màn khi chưa có bài nào. */
    if (window.Music && !window.Music.current) window.Music.play('hello');
  }

  function bindHubEvents(key, bingo) {
    const u = unitData(key);
    hubScroll.querySelectorAll('[data-close-hub]').forEach((b) => b.addEventListener('click', () => closeHub()));
    hubScroll.querySelectorAll('[data-dest]').forEach((b) => b.addEventListener('click', () => openDest(key, +b.dataset.dest)));
    hubScroll.querySelectorAll('[data-photo]').forEach((b) => b.addEventListener('click', () => openLandmark(b.dataset.photo)));
    const back = hubScroll.querySelector('[data-back-region]');
    if (back) back.addEventListener('click', () => openRegion(back.dataset.backRegion));
    const sBtn = hubScroll.querySelector('[data-sound]');
    if (sBtn) sBtn.addEventListener('click', () => {
      const on = window.AmbientSound.toggle(sBtn.dataset.sound);
      syncSound(on);
      sBtn.classList.toggle('playing', on);
      sBtn.innerHTML = `<span class="snd">${on ? '❚❚' : '▶'}</span> ${on ? 'Đang phát' : 'Nghe'} âm thanh vùng đất`;
    });
    const rgBtn = hubScroll.querySelector('[data-rich-guide]');
    if (rgBtn && window.RichGuide) rgBtn.addEventListener('click', () => window.RichGuide.open(rgBtn.dataset.richGuide));
    const rv = hubScroll.querySelector('[data-reviews]');
    if (rv && window.Reviews) window.Reviews.render(rv, key);
    hubScroll.querySelectorAll('[data-bingo-cell]').forEach((c) => {
      c.addEventListener('click', () => toggleBingo(key, +c.dataset.bingoCell, c, bingo));
    });
    const plan = hubScroll.querySelector('[data-plan]');
    if (plan) plan.addEventListener('click', () => {
      window.Chat && window.Chat.open(`Lập lịch trình 2 ngày 1 đêm ở ${u.name} cho 2 người, ngân sách 2 triệu`);
    });
    const trip = hubScroll.querySelector('[data-trip-add]');
    if (trip) trip.addEventListener('click', () => {
      addTrip(key, { title: `${u.name} — gợi ý 2 ngày`, items: (u.checkins || []).slice(0, 4) });
    });
  }

  /* ------------------------------------------------------------------- modal */
  const modal = $('#modal');
  const sheet = $('#modalSheet');

  function openDest(key, i) {
    const items = unitDestinations(key);
    const item = items[i];
    if (!item) return;
    const d = DATA[item.path];
    const x = item.dest;
    const u = unitData(key);
    const cat = CATS[x.cat] || CATS['di-san'];
    const next = (i + 1) % items.length;
    const ph = PHOTOS.photoFor ? PHOTOS.photoFor(x.name) : null;
    const unitPhotos = PHOTOS.unitPhotos(key);
    const cover = ph || unitPhotos[0] || (window.UnitPhotos && window.UnitPhotos[key]) || null;

    sheet.innerHTML = `
      <button class="sheet-close" data-close-modal aria-label="Đóng">✕</button>
      <div class="sheet-cover ${cover ? 'has-photo' : ''}" ${cover ? `style="--cover:${cssUrl(cover.img || cover.thumb || cover)}"` : ''}>
        <div class="crumb">${[u.name, d.name, cat.label]
          .filter((v, i, arr) => v && arr.indexOf(v) === i)
          .map(esc).join(' <span style="opacity:.45">/</span> ')}</div>
        <h2 id="modalTitle">${esc(x.name)}</h2>
        <p>${esc(x.story)}</p>
        <div class="cover-chips">
          <span>${esc(cat.label)}</span>
          <span>Thời lượng: ${esc(x.duration)}</span>
          <span>Vé: ${esc(confValue(x, 'ticket', x.ticket))}</span>
        </div>
        ${cover ? `<span class="cover-credit">Ảnh minh hoạ: ${esc(cover.name || u.name)} · ${esc(cover.credit || 'Wikimedia Commons')}</span>` : ''}
      </div>
      <div class="sheet-body">
        <section class="sec">
          <div class="sec-head"><span class="sec-ico">01</span><h3>Câu chuyện & Giá trị</h3></div>
          <p>${esc(x.story)}</p>
        </section>

        <section class="sec">
          <div class="sec-head"><span class="sec-ico">02</span><h3>Thông tin thực tế</h3></div>
          <div class="info-table">
            <dl class="info-cell"><dt>Giờ mở cửa</dt><dd>${esc(confValue(x, 'open', x.open))}<small class="conf-note">${esc(confLabel(x, 'open'))}</small></dd></dl>
            <dl class="info-cell"><dt>Giá vé</dt><dd>${esc(confValue(x, 'ticket', x.ticket))}<small class="conf-note">${esc(confLabel(x, 'ticket'))}</small></dd></dl>
            <dl class="info-cell"><dt>Thời lượng lý tưởng</dt><dd>${esc(x.duration)}</dd></dl>
            <dl class="info-cell"><dt>Trang phục</dt><dd>${esc(x.dress)}</dd></dl>
          </div>
          <p class="conf-foot">${esc(confFoot())}</p>
        </section>

        <section class="sec">
          <div class="sec-head"><span class="sec-ico">03</span><h3>Bí kíp check-in sống ảo</h3></div>
          ${(x.spots || []).map((s) => `
            <div class="tip-card">
              <b><span class="tip-time">${esc(s.time)}</span>${esc(s.place)}</b>
              <span>${esc(s.note)}</span>
            </div>`).join('')}
          <div class="tip-card"><b>Gợi ý trang phục & concept</b><span>${esc(x.outfit)}</span></div>
          <div class="tip-card"><b>Mẹo tránh đông người</b><span>${esc(x.quiet)}</span></div>
        </section>

        <section class="sec">
          <div class="sec-head"><span class="sec-ico">04</span><h3>Ăn gì quanh đây?</h3></div>
          <div class="food-list">
            ${(x.foods || []).map((f) => `
              <div class="food">
                <div><strong>${esc(f.name)}</strong><small>${esc(f.taste)} · ${esc(f.where)}</small></div>
                <span class="price">${esc(f.price)}<small class="conf-inline">tham khảo</small></span>
              </div>`).join('')}
          </div>
        </section>

        <div class="sheet-actions">
          <button class="btn btn--gold" data-add-dest="${esc(x.name)}">＋ Thêm vào lịch trình của tôi</button>
          <button class="btn btn--ghost" data-ask-dest="${esc(x.name)}">Hỏi AI đường đi</button>
          <button class="btn" data-next-dest="${next}">Địa danh tiếp theo ›</button>
          ${window.RichGuideManifest && window.RichGuideManifest[key] ? `<button class="btn btn--rich" data-rich-guide="${esc(key)}">📖 Mở cẩm nang đầy đủ</button>` : ''}
        </div>
      </div>`;

    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    document.body.classList.add('panel-open');
    sheet.scrollTop = 0;

    sheet.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', closeModal));
    sheet.querySelectorAll('[data-photo]').forEach((b) => b.addEventListener('click', () => {
      closeModal();
      setTimeout(() => openLandmark(b.dataset.photo), 220);
    }));
    sheet.querySelector('[data-add-dest]').addEventListener('click', () => {
      addTrip(key, { title: `${u.name} — điểm đã chọn`, items: [x.name] });
      toast('Đã thêm vào lịch trình: ' + x.name, true);
    });
    sheet.querySelector('[data-ask-dest]').addEventListener('click', () => {
      closeModal();
      window.Chat && window.Chat.open(`Hỏi My VIETNAM cách đi tới ${x.name} ở ${u.name}, và nên ăn gì quanh đó?`);
    });
    sheet.querySelector('[data-next-dest]').addEventListener('click', () => openDest(key, next));
    const rgBtn = sheet.querySelector('[data-rich-guide]');
    if (rgBtn && window.RichGuide) rgBtn.addEventListener('click', () => { closeModal(); window.RichGuide.open(rgBtn.dataset.richGuide); });

    markViewed(key, x.name);
    App.emit('dest-open', { unit: key, idx: i, name: x.name });
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = '';
    document.body.classList.remove('panel-open');
  }

  /* --------------------------------------------------------------- passport */
  /* "Đã tìm hiểu" (mở hồ sơ) KHÔNG cấp con dấu. Con dấu xác thực chỉ được cấp
     khi người dùng xác nhận đã thực sự đến — xem js/passport2.js. */
  function markViewed(key, name) {
    const arr = state.viewed[key] || [];
    if (!arr.includes(name)) {
      arr.push(name);
      state.viewed[key] = arr;
      store.set('viewed', state.viewed);
    }
  }

  function unlockStamp(key) {
    if (state.stamps.includes(key)) return;
    state.stamps.push(key);
    store.set('stamps', state.stamps);
    const u = unitData(key) || {};
    toast(`Mở khoá con dấu: ${u.stamp || u.name || key}`, true);
    updateStampCount();
    if ($('#passport').classList.contains('open')) renderPassport();
  }

  function updateStampCount() {
    const n = (window.Passport2 && window.Passport2.count) ? window.Passport2.count() : state.stamps.length;
    const pill = $('#stampCount');
    if (pill) pill.textContent = n;
    const jc = $('#journeyCount');
    if (jc) jc.textContent = n;
    const jn = $('#journeyNote');
    if (jn) jn.textContent = n ? `Đã ghi lại ${n} điểm đến · xem bản đồ & nhật ký` : 'Chưa có điểm đến nào';
    const hj = $('.hero-journey');
    if (hj) hj.classList.toggle('has-visits', n > 0);
    const dc = $('#dockJourneyCount');
    if (dc) { dc.textContent = n; dc.hidden = !n; }
  }

  function renderPassport() {
    if (window.Passport2 && window.Passport2.render) return window.Passport2.render();
    const keys = allUnitKeys();
    const total = keys.length;
    const pct = Math.round((state.stamps.length / total) * 100);
    $('#passportBody').innerHTML = `
      <div class="passport-progress">
        <div class="pp-top"><strong>${state.stamps.length}/${total}</strong><span>con dấu di sản · ${pct}%</span></div>
        <div class="pp-bar"><i style="width:${pct}%"></i></div>
      </div>
      <p class="block-label">Bộ sưu tập con dấu 34 đơn vị</p>
      <div class="stamp-grid">
        ${keys.map((k) => {
          const u = UNITS[k];
          const on = state.stamps.includes(k);
          return `<div class="stamp ${on ? 'on' : ''}" title="${esc(u.name)} · ${esc(u.stamp)}">
            <span class="s-ico">${on ? u.no : '—'}</span>
            <span class="s-name">${esc(u.name)}</span>
          </div>`;
        }).join('')}
      </div>
      <p class="block-label" style="margin-top:26px">Lịch trình đã lưu</p>
      <div id="tripList">${renderTrips()}</div>`;
    bindTripList();
  }

  function renderTrips() {
    if (!state.trips.length) {
      return `<p style="font-size:12px;color:var(--muted);line-height:1.7">Chưa có lịch trình nào. Hãy mở một đơn vị và bấm “Lưu đơn vị này” hoặc nhờ trợ lý AI lập lịch trình.</p>`;
    }
    return state.trips.map((t) => `
      <div class="trip-card" data-trip="${t.id}">
        <header>
          <div><strong>${esc(t.title)}</strong><br><small>${esc(t.date)} · ${t.items.length} điểm đến</small></div>
          <button data-del-trip="${t.id}" title="Xoá">✕</button>
        </header>
        <ol>${t.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ol>
      </div>`).join('');
  }

  function bindTripList() {
    $$('#tripList [data-del-trip]').forEach((b) => b.addEventListener('click', () => {
      state.trips = state.trips.filter((t) => String(t.id) !== b.dataset.delTrip);
      store.set('trips', state.trips);
      renderPassport();
    }));
  }

  function addTrip(key, opts) {
    const u = unitData(key) || {};
    state.trips.unshift({
      id: Date.now(), unit: key, title: opts.title || u.name || 'Lịch trình',
      items: opts.items || [], date: new Date().toLocaleDateString('vi-VN')
    });
    store.set('trips', state.trips);
    toast('Đã lưu lịch trình vào Hộ chiếu', true);
    if ($('#passport').classList.contains('open')) renderPassport();
  }

  function removeTrip(id) {
    state.trips = state.trips.filter((t) => String(t.id) !== String(id));
    store.set('trips', state.trips);
    if ($('#passport').classList.contains('open')) renderPassport();
  }

  /* ------------------------------------------------------------------- bingo */
  function toggleBingo(key, i, cellEl, items) {
    const arr = state.bingo[key] || [];
    const at = arr.indexOf(i);
    if (at >= 0) arr.splice(at, 1); else arr.push(i);
    state.bingo[key] = arr;
    store.set('bingo', state.bingo);
    if (cellEl) cellEl.classList.toggle('on');
    if (arr.length === 9) toast('Hoàn thành Local Bingo ' + unitData(key).name + '!', true);
  }

  let bingoUnit = 'hue';
  function renderBingoDrawer() {
    const keys = allUnitKeys();
    const u = UNITS[bingoUnit];
    const items = unitBingo(bingoUnit);
    $('#bingoBody').innerHTML = `
      <p style="font-size:12px;line-height:1.7;color:var(--muted);margin-top:0">
        9 trải nghiệm “phải thử một lần trong đời” ở mỗi đơn vị. Tích những việc bạn đã làm và chia sẻ lên mạng xã hội.
      </p>
      <select id="bingoUnit" class="select">
        ${keys.map((k) => `<option value="${k}" ${k === bingoUnit ? 'selected' : ''}>${esc(UNITS[k].name)}</option>`).join('')}
      </select>
      <div class="bingo-grid" id="bingoGrid">
        ${items.map((b, i) => `<button class="bingo-cell ${(state.bingo[bingoUnit] || []).includes(i) ? 'on' : ''}" data-bc="${i}">${esc(b)}</button>`).join('')}
      </div>
      <div class="hub-cta" style="margin-top:20px">
        <button class="btn btn--gold" id="bingoShare">Chia sẻ thành tích</button>
      </div>`;
    $('#bingoUnit').addEventListener('change', (e) => { bingoUnit = e.target.value; renderBingoDrawer(); });
    $$('#bingoGrid .bingo-cell').forEach((c) => c.addEventListener('click', () => {
      toggleBingo(bingoUnit, +c.dataset.bc, c, items);
    }));
    $('#bingoShare').addEventListener('click', () => {
      const done = (state.bingo[bingoUnit] || []).length;
      const text = `Tôi đã hoàn thành ${done}/9 thử thách bản địa tại ${u.name} trên My VIETNAM — ${(state.bingo[bingoUnit] || []).map((i) => items[i]).join(' · ')}`;
      copyText(text);
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => toast('Đã copy thành tích, dán lên mạng xã hội nhé!', true));
    } else toast('Trình duyệt không cho copy — bạn chọn tay giúp nhé');
  }

  /* ------------------------------------------------------------------ search */
  const searchInput = $('#searchInput');
  const searchResults = $('#searchResults');

  function doSearch(q) {
    q = q.trim().toLowerCase();
    if (!q) { searchResults.hidden = true; return; }
    const out = [];
    // thắng cảnh có ảnh
    PHOTOS.LANDMARKS.forEach((l) => {
      const hay = (l.name + ' ' + (l.aliases || []).join(' ')).toLowerCase();
      if (hay.includes(q)) out.push({ type: 'Thắng cảnh', label: l.name, landmark: l.slug });
    });
    allUnitKeys().forEach((k) => {
      const u = UNITS[k];
      if (u.name.toLowerCase().includes(q) || u.formedFrom.join(' ').toLowerCase().includes(q)) {
        out.push({ type: 'Đơn vị', label: u.name, unit: k });
      }
      (u.highlights || []).forEach((h) => {
        if (h[0].toLowerCase().includes(q)) out.push({ type: 'Điểm nổi tiếng', label: h[0], unit: k });
      });
      (u.checkins || []).forEach((c) => {
        if (c.toLowerCase().includes(q)) out.push({ type: 'Check-in', label: c, unit: k });
      });
      (u.foods || []).forEach((f) => {
        if (f.toLowerCase().includes(q)) out.push({ type: 'Ẩm thực', label: f, unit: k });
      });
      (u.paths || []).forEach((pid) => {
        const d = DATA[pid];
        if (!d) return;
        d.destinations.forEach((x) => {
          if (x.name.toLowerCase().includes(q)) out.push({ type: 'Địa danh', label: x.name, unit: k, destName: x.name });
          (x.foods || []).forEach((f) => {
            if (f.name.toLowerCase().includes(q)) out.push({ type: 'Món ăn', label: f.name, unit: k, destName: x.name });
          });
        });
      });
    });
    const seen = new Set(), uniq = [];
    out.forEach((o) => { const k = o.type + o.label; if (!seen.has(k)) { seen.add(k); uniq.push(o); } });

    if (!uniq.length) {
      searchResults.innerHTML = `<button disabled style="color:var(--muted)">Không tìm thấy kết quả cho “${esc(q)}”</button>`;
    } else {
      searchResults.innerHTML = uniq.slice(0, 12).map((o, i) => `
        <button data-si="${i}"><span>${esc(o.label)}</span><span class="sr-type">${esc(o.type)}</span></button>`).join('');
      $$('#searchResults button').forEach((b) => b.addEventListener('click', () => {
        const o = uniq[+b.dataset.si];
        searchResults.hidden = true;
        searchInput.value = '';
        if (o.landmark) { openLandmark(o.landmark); return; }
        openUnit(o.unit);
        if (o.destName) {
          setTimeout(() => {
            const items = unitDestinations(o.unit);
            const i = items.findIndex((x) => x.dest.name === o.destName);
            if (i >= 0) openDest(o.unit, i);
          }, 800);
        }
      }));
    }
    searchResults.hidden = false;
  }

  /* --------------------------------------------------------------- drawers */
  function openDrawer(id) {
    const dr = $(id);
    document.body.classList.add('panel-open');
    dr.classList.add('open');
    dr.setAttribute('aria-hidden', 'false');
    $('#scrim').hidden = false;
  }
  function closeDrawers() {
    $$('.drawer.open').forEach((d) => { d.classList.remove('open'); d.setAttribute('aria-hidden', 'true'); });
    $('#scrim').hidden = true;
    document.body.classList.remove('panel-open');
  }

  function syncSoundBtn() {
    const b = $('#soundToggle');
    b.classList.toggle('is-off', !state.soundOn);
    b.classList.toggle('is-on', state.soundOn);
  }

  /* ------------------------------------------------------------------ events */
  function wire() {
    MAP.provinces.forEach((p) => {
      const node = provEls[p.id];
      node.addEventListener('mouseenter', (e) => showTip(p.id, e));
      node.addEventListener('mousemove', moveTip);
      node.addEventListener('mouseleave', hideTip);
      node.addEventListener('click', () => {
        const key = unitOfPath(p.id);
        if (key) openUnit(key);
      });
    });

    $('#chipRow').addEventListener('click', (e) => {
      const b = e.target.closest('.chip');
      if (b) applyFilter(b.dataset.filter);
    });

    $('#zoomIn').addEventListener('click', () => flyTo({ x: currentVB.x + currentVB.w * 0.18, y: currentVB.y + currentVB.h * 0.18, w: currentVB.w * 0.64, h: currentVB.h * 0.64 }, 420));
    $('#zoomOut').addEventListener('click', () => flyTo({ x: currentVB.x - currentVB.w * 0.28, y: currentVB.y - currentVB.h * 0.28, w: currentVB.w * 1.56, h: currentVB.h * 1.56 }, 420));
    $('#zoomReset').addEventListener('click', () => { closeHub(false); flyTo({ ...FULL }); });
    let wheelAt = 0;
    mapWrap.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) < 2) return;
      e.preventDefault();
      const now = Date.now();
      if (now - wheelAt < 180) return;
      wheelAt = now;
      const btn = e.deltaY < 0 ? $('#zoomIn') : $('#zoomOut');
      if (btn) btn.click();
    }, { passive: false });
    mapWrap.addEventListener('dblclick', () => { const b = $('#zoomReset'); if (b) b.click(); });

    $('#soundToggle').addEventListener('click', () => {
      const profile = state.unit ? ((DATA[(unitData(state.unit).paths || [])[0]] || {}).sound || 'wave') : 'wave';
      syncSound(window.AmbientSound.toggle(profile || 'wave'));
    });

    // Khám phá theo miền → đổi nhạc nền theo miền
    const rbar = $('#regionBar');
    if (rbar) rbar.addEventListener('click', (e) => {
      const b = e.target.closest('.rb-btn');
      if (!b) return;
      const r = b.dataset.region;
      if (state.region === r) {
        closeHub(false);
        clearRegion(false);
        toast('Đã về toàn quốc · nhạc miền vẫn tiếp tục');
        return;
      }
      openRegion(r);
    });

    searchInput.addEventListener('input', (e) => doSearch(e.target.value));
    searchInput.addEventListener('blur', () => setTimeout(() => { searchResults.hidden = true; }, 180));
    document.addEventListener('click', (e) => { if (!e.target.closest('.search-wrap')) searchResults.hidden = true; });
    document.addEventListener('click', (e) => {
      const pm = e.target.closest('[data-province-map]');
      if (!pm) return;
      e.preventDefault();
      openProvinceMap(pm.dataset.provinceMap);
    });

    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-action]');
      if (!b) return;
      if (b.dataset.action === 'open-passport' || b.dataset.action === 'open-journey') { renderPassport(); openDrawer('#passport'); }
      if (b.dataset.action === 'open-bingo') { renderBingoDrawer(); openDrawer('#bingoDrawer'); }
      if (b.dataset.action === 'open-gallery') { renderGallery(null); openDrawer('#gallery'); }
      if (b.dataset.action === 'open-chat') window.Chat && window.Chat.open();
    });
    $$('[data-close-drawer]').forEach((b) => b.addEventListener('click', closeDrawers));
    $('#scrim').addEventListener('click', closeDrawers);
    $$('.modal-backdrop').forEach((b) => b.addEventListener('click', closeModal));
    $('#brandHome').addEventListener('click', (e) => { e.preventDefault(); closeHub(); });

    /* Menu "Thêm": đóng sau khi chọn mục, khi bấm ra ngoài hoặc nhấn Esc */
    const navMore = $('.nav-more');
    if (navMore) {
      navMore.querySelectorAll('.nav-more-menu .nav-btn').forEach((b) => {
        b.addEventListener('click', () => { navMore.open = false; });
      });
      document.addEventListener('click', (e) => {
        if (navMore.open && !navMore.contains(e.target)) navMore.open = false;
      });
    }

    const syncRegionLang = () => {
      const en = window.I18N && window.I18N.lang === 'en';
      REGION_LABEL.bac = en ? 'Northern Vietnam' : 'Miền Bắc';
      REGION_LABEL.trung = en ? 'Central Vietnam' : 'Miền Trung';
      REGION_LABEL.nam = en ? 'Southern Vietnam' : 'Miền Nam';
      $$('#regionBar .rb-btn').forEach((b) => {
        const small = b.querySelector('small');
        if (small) small.textContent = regionUnits(b.dataset.region).length + (en ? ' units' : ' đơn vị');
      });
    };
    syncRegionLang();
    window.addEventListener('i18n:change', syncRegionLang);

    const layerRow = $('#layerRow');
    if (layerRow) layerRow.addEventListener('click', (e) => {
      const b = e.target.closest('[data-layer]');
      if (!b) return;
      state.layer = b.dataset.layer || '';
      $$('#layerRow .layer-chip').forEach((x) => x.classList.toggle('is-active', x === b));
      if (state.unit) renderPins(state.unit);
      renderPois(state.region);
      setHeroCardsVisible(!state.layer);
      toast(state.layer ? 'Đang lọc lớp: ' + b.textContent : 'Hiện tất cả lớp bản đồ');
    });

    $('#chatFab').addEventListener('click', () => window.Chat && window.Chat.open());
    $('#chatClose').addEventListener('click', () => window.Chat && window.Chat.close());

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if ($('.nav-more[open]')) return ($('.nav-more').open = false);
      if (!modal.hidden) return closeModal();
      if ($('.drawer.open')) return closeDrawers();
      if (hub.classList.contains('open')) return closeHub();
    });
  }

  /* --------------------------------------------------- đếm đơn vị mỗi miền */
  function initExtras() {
    // số đơn vị mỗi miền trên thanh "Khám phá theo miền"
    $$('#regionBar .rb-btn').forEach((b) => {
      const n = regionUnits(b.dataset.region).length;
      const small = b.querySelector('small');
      if (small) small.textContent = n + ' đơn vị';
    });
  }

  /* -------------------------------------------------------------------- init */
  const listeners = {};
  const App = {
    on(ev, fn) { (listeners[ev] = listeners[ev] || []).push(fn); },
    emit(ev, payload) { (listeners[ev] || []).forEach((f) => f(payload)); },
    state, CATS, REGION_LABEL, UNITS, filters: FILTERS, PHOTOS,
    toast, addTrip, copyText, openUnit, openDest, closeHub, drawRoute, flyTo,
    unitData, unitOfPath, unitDestinations, unitBingo, unitBBox, unitTemp,
    provGeo, pinPos, unitVB, allUnitKeys, unitGeo,
    openRegion, clearRegion, openLandmark, renderGallery, regionUnits, regionVB,
    openStory: (key) => (window.Story && window.Story.open ? window.Story.open(key) : null),
    openProvinceMap,
    openPhotoSpot: (slug) => (window.PhotoSpot && window.PhotoSpot.open ? window.PhotoSpot.open(slug) : null),
    markVisited: (key, payload) => (window.Passport2 && window.Passport2.visit ? window.Passport2.visit(key, payload) : null),
    visitedUnits: () => (window.Passport2 && window.Passport2.visitedKeys ? window.Passport2.visitedKeys() : []),
    paintMap, renderTrips, removeTrip, refreshStampCount: updateStampCount,
    photoLayer: () => photoLayer,
    scalePins,
    fullViewBox: () => ({ ...FULL }),
    home() {
      closeHub(false);
      clearRegion(false);
      applyFilter('all');
      const si = $('#searchInput');
      if (si) si.value = '';
      hideSpotlight();
      flyTo({ ...FULL });
    },
    setRoute(unitKey, names) {
      if (state.unit !== unitKey) openUnit(unitKey);
      setTimeout(() => { renderPins(unitKey); drawRoute(unitKey, names); flyTo(unitVB(unitKey), 800); }, 150);
    }
  };
  window.App = App;

  buildMap();
  fitMap();
  renderPois(null);
  buildHeroCards();
  initExtras();
  window.addEventListener('resize', () => { fitMap(); layoutHeroCards(); });
  if (window.ResizeObserver) new ResizeObserver(() => { fitMap(); layoutHeroCards(); }).observe(mapWrap);
  wire();
  updateStampCount();
  syncSoundBtn();
  /* Gợi ý thao tác đã có sẵn trong câu chú thích trên bản đồ — không bật toast
     để tránh che tiêu đề/hàng nút trên màn hình nhỏ. */
})();
