(function () {
  'use strict';
  // SmartBudget (I2) — dự toán chi phí có thể điều chỉnh.
  // Nguyên tắc: KHÔNG bịa giá như giá thật. Mọi con số mặc định là ƯỚC TÍNH
  // (nguồn: "ước tính mặc định") và người dùng có thể sửa; kết quả là KHOẢNG.
  // Không gọi là báo giá chính thức.
  const DEFAULTS = {
    transportPerDay: { low: 80000, base: 150000, high: 300000 },
    lodgingPerNight: { low: 250000, base: 500000, high: 1200000 },
    foodPerDay: { low: 100000, base: 200000, high: 400000 },
    ticketPerDay: { low: 30000, base: 80000, high: 200000 },
    experiencePerDay: { low: 0, base: 100000, high: 300000 },
    miscPct: { low: 0.05, base: 0.08, high: 0.12 }
  };
  const LABELS = { transportPerDay: 'Di chuyển', lodgingPerNight: 'Lưu trú', foodPerDay: 'Ăn uống', ticketPerDay: 'Vé tham quan', experiencePerDay: 'Trải nghiệm', miscPct: 'Phát sinh' };
  function num(v, def) { const n = Number(v); return Number.isFinite(n) && n >= 0 ? n : def; }
  function tier(key, qty, rate) {
    const base = DEFAULTS[key]; const ov = (rate && rate.overrides && rate.overrides[key]) || null;
    const lo = (ov && ov.low != null) ? num(ov.low, base.low) : base.low;
    const ba = (ov && ov.base != null) ? num(ov.base, base.base) : base.base;
    const hi = (ov && ov.high != null) ? num(ov.high, base.high) : base.high;
    const rl = rate.rateLow || 1, rb = rate.rateBase || 1, rh = rate.rateHigh || 1;
    return { low: lo * qty * rl, base: ba * qty * rb, high: hi * qty * rh, source: ov ? 'user' : 'estimate' };
  }
  function compute(input) {
    input = input || {};
    const people = Math.max(1, num(input.people, 1));
    const days = Math.max(1, num(input.days, 2));
    const nights = input.nights != null ? Math.max(0, num(input.nights, days - 1)) : Math.max(0, days - 1);
    const rate = input.rate || {};
    var items = [];
    items.push(Object.assign({ key: 'transportPerDay', label: LABELS.transportPerDay }, tier('transportPerDay', days * people, rate)));
    items.push(Object.assign({ key: 'lodgingPerNight', label: LABELS.lodgingPerNight }, tier('lodgingPerNight', nights * Math.ceil(people / 2), rate)));
    items.push(Object.assign({ key: 'foodPerDay', label: LABELS.foodPerDay }, tier('foodPerDay', days * people, rate)));
    items.push(Object.assign({ key: 'ticketPerDay', label: LABELS.ticketPerDay }, tier('ticketPerDay', days * people, rate)));
    items.push(Object.assign({ key: 'experiencePerDay', label: LABELS.experiencePerDay }, tier('experiencePerDay', days * people, rate)));
    var subtotal = { low: 0, base: 0, high: 0 };
    items.forEach(function (it) { subtotal.low += it.low; subtotal.base += it.base; subtotal.high += it.high; });
    var misc = {};
    Object.keys(DEFAULTS.miscPct).forEach(function (k) { misc[k] = subtotal[k] * DEFAULTS.miscPct[k]; });
    items.push({ key: 'miscPct', label: LABELS.miscPct, low: misc.low, base: misc.base, high: misc.high, source: 'estimate' });
    var total = { low: 0, base: 0, high: 0 };
    items.forEach(function (it) { total.low += it.low; total.base += it.base; total.high += it.high; });
    return {
      people: people, days: days, nights: nights,
      items: items,
      total: total,
      perPerson: { low: total.low / people, base: total.base / people, high: total.high / people },
      note: 'Đây là KHOẢNG ƯỚC TÍNH để lập kế hoạch, KHÔNG phải báo giá chính thức. Giá thực tế thay đổi theo mùa và nơi cung cấp.',
      assumptions: ['Lưu trú tính theo phòng đôi (2 người/phòng).', 'Di chuyển, ăn uống, vé tính theo người/ngày.', 'Phát sinh = % tổng các khoản.'],
      sourceType: input.sourceType || 'estimate',
      updatedAt: new Date().toISOString().slice(0, 10)
    };
  }
  function fmt(v) { return Math.round(v).toLocaleString('vi-VN') + ' đ'; }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function toHtml(result) {
    var rows = result.items.map(function (it) {
      return '<tr><td>' + esc(it.label) + (it.source === 'estimate' ? ' <small style="color:#d9a441">ước tính</small>' : ' <small style="color:#7fd1a8">người dùng</small>') + '</td><td style="text-align:right">' + fmt(it.low) + '</td><td style="text-align:right">' + fmt(it.base) + '</td><td style="text-align:right">' + fmt(it.high) + '</td></tr>';
    }).join('');
    return '<div class="sb-wrap"><table class="sb-table"><thead><tr><th>Khoản</th><th style="text-align:right">Thấp</th><th style="text-align:right">Cơ sở</th><th style="text-align:right">Cao</th></tr></thead><tbody>' + rows +
      '<tr class="sb-total"><td>Tổng cộng (' + result.people + ' người, ' + result.days + ' ngày)</td><td style="text-align:right">' + fmt(result.total.low) + '</td><td style="text-align:right">' + fmt(result.total.base) + '</td><td style="text-align:right">' + fmt(result.total.high) + '</td></tr>' +
      '<tr><td>Bình quân/người</td><td style="text-align:right">' + fmt(result.perPerson.low) + '</td><td style="text-align:right">' + fmt(result.perPerson.base) + '</td><td style="text-align:right">' + fmt(result.perPerson.high) + '</td></tr>' +
      '</tbody></table><p class="sb-note">' + esc(result.note) + '</p><p class="sb-assumptions"><b>Giả định:</b> ' + result.assumptions.join(' · ') + '</p></div>';
  }
  const SmartBudget = { version: '1.0.0', compute: compute, fmt: fmt, toHtml: toHtml, DEFAULTS: DEFAULTS, LABELS: LABELS };
  if (typeof window !== 'undefined' && window) { window.SmartBudget = SmartBudget; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = SmartBudget; }
})();
(function () {
  'use strict';
  var SB = window.SmartBudget;
  if (!SB) return;
  function ensureOverlay() {
    if (document.getElementById('sb-overlay')) return;
    var ov = document.createElement('div');
    ov.id = 'sb-overlay'; ov.className = 'sb-overlay';
    ov.innerHTML =
      '<div class="sb-backdrop" onclick="window.SmartBudget.close()"></div>' +
      '<div class="sb-sheet" role="dialog" aria-modal="true" aria-label="Smart Budget">' +
      '  <button class="sb-close" onclick="window.SmartBudget.close()">Đóng</button>' +
      '  <div class="sb-header"><h2>Smart Budget — Dự toán</h2><p class="sb-sub">Khoảng chi phí ước tính để lập kế hoạch. Không phải báo giá chính thức; mọi con số đều có thể điều chỉnh.</p></div>' +
      '  <div class="sb-body">' +
      '    <div class="sb-row"><label>Số người <input id="sb-people" type="number" min="1" value="2"></label><label>Số ngày <input id="sb-days" type="number" min="1" value="3"></label><label>Mức chi tiêu <select id="sb-rate"><option value="0.7">Tiết kiệm</option><option value="1" selected>Cơ sở</option><option value="1.5">Thoải mái</option></select></label></div>' +
      '    <div class="sb-row"><button id="sb-calc" class="sb-btn primary">Tính dự toán</button><button id="sb-print" class="sb-btn">Xuất (in/PDF)</button></div>' +
      '    <div id="sb-result"></div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(ov);
    var st = document.createElement('style');
    st.textContent = '.sb-overlay{position:fixed;inset:0;z-index:9999;background:rgba(15,28,25,.92);display:flex;align-items:center;justify-content:center;padding:24px}.sb-backdrop{position:absolute;inset:0}.sb-sheet{position:relative;background:#16241f;border:1px solid #2a3a33;border-radius:16px;width:min(840px,96vw);max-height:90vh;overflow:auto}.sb-close{position:absolute;top:12px;right:14px;background:#246b50;border:none;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer}.sb-header{padding:20px 24px;border-bottom:1px solid #2a3a33}.sb-header h2{margin:0 0 6px;color:#c5a15b;font-size:20px}.sb-sub{margin:0;color:#b6c4ba;font-size:13px}.sb-body{padding:20px 24px}.sb-row{display:flex;gap:12px;align-items:flex-end;margin-bottom:12px;flex-wrap:wrap}.sb-row label{display:flex;flex-direction:column;gap:4px;color:#b6c4ba;font-size:13px}.sb-row input,.sb-row select{background:#1d2e27;color:#e8efe9;border:1px solid #2a3a33;border-radius:6px;padding:8px 10px}.sb-btn{background:#123c32;color:#fff;border:1px solid #2a3a33;padding:9px 14px;border-radius:6px;cursor:pointer}.sb-btn.primary{background:#246b50;border-color:#246b50}.sb-table{width:100%;border-collapse:collapse;color:#e8efe9;font-size:13px}.sb-table th,.sb-table td{padding:8px;border-bottom:1px solid #2a3a33}.sb-total{font-weight:700;color:#c5a15b}.sb-note{color:#d9a441;font-size:12px;margin-top:10px}.sb-assumptions{color:#7d8e82;font-size:12px}.sb-wrap{margin-top:12px}';
    document.head.appendChild(st);
  }
  SB.open = function () {
    ensureOverlay();
    document.getElementById('sb-result').innerHTML = '';
    document.getElementById('sb-overlay').style.display = 'flex';
    document.body.style.overflow = 'hidden';
    document.getElementById('sb-calc').onclick = function () {
      var people = parseInt(document.getElementById('sb-people').value, 10) || 2;
      var days = parseInt(document.getElementById('sb-days').value, 10) || 3;
      var rateVal = parseFloat(document.getElementById('sb-rate').value) || 1;
      var r = SB.compute({ people: people, days: days, rate: { rateBase: rateVal, rateLow: rateVal * 0.8, rateHigh: rateVal * 1.25 } });
      document.getElementById('sb-result').innerHTML = SB.toHtml(r);
    };
    document.getElementById('sb-print').onclick = function () { window.print(); };
  };
  SB.close = function () { var ov = document.getElementById('sb-overlay'); if (ov) { ov.style.display = 'none'; document.body.style.overflow = ''; } };
})();
