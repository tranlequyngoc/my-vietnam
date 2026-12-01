(function () {
  'use strict';
  // DestinationCompare (L1) — so sánh 2–3 địa phương theo cùng tiêu chí.
  // Chỉ so sánh khi trường có cùng định nghĩa; thiếu dữ liệu thì hiển thị "chưa có dữ liệu".
  const UNITS = window.App ? window.App.UNITS : {};
  let selected = []; // tối đa 3 id

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function row(label, values) {
    var tds = values.map(function (v) { return '<td>' + (v === null || v === undefined || v === '' ? '<span style="color:#7d8e82">chưa có dữ liệu</span>' : esc(v)) + '</td>'; }).join('');
    return '<tr><td><b>' + esc(label) + '</b></td>' + tds + '</tr>';
  }
  function ensureOverlay() {
    if (document.getElementById('cmp-overlay')) return;
    var ov = document.createElement('div');
    ov.id = 'cmp-overlay'; ov.className = 'cmp-overlay';
    ov.innerHTML =
      '<div class="cmp-backdrop" onclick="window.Compare.close()"></div>' +
      '<div class="cmp-sheet" role="dialog" aria-modal="true" aria-label="So sánh địa phương">' +
      '  <button class="cmp-close" onclick="window.Compare.close()">Đóng</button>' +
      '  <div class="cmp-header"><h2>So sánh địa phương</h2><p class="cmp-sub">Chọn 2–3 đơn vị để so sánh theo cùng tiêu chí. Thiếu dữ liệu sẽ hiển thị "chưa có dữ liệu".</p></div>' +
      '  <div class="cmp-body">' +
      '    <div class="cmp-selects"><select id="cmp-a"></select><select id="cmp-b"></select><select id="cmp-c"></select></div>' +
      '    <div class="cmp-actions"><button id="cmp-compare" class="cmp-btn primary">So sánh</button><button id="cmp-reset" class="cmp-btn">Đặt lại</button></div>' +
      '    <div id="cmp-result"></div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(ov);
    var st = document.createElement('style');
    st.textContent = '.cmp-overlay{position:fixed;inset:0;z-index:9999;background:rgba(15,28,25,.92);display:flex;align-items:center;justify-content:center;padding:24px}.cmp-backdrop{position:absolute;inset:0}.cmp-sheet{position:relative;background:#16241f;border:1px solid #2a3a33;border-radius:16px;width:min(960px,97vw);max-height:90vh;overflow:auto}.cmp-close{position:absolute;top:12px;right:14px;background:#246b50;border:none;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer}.cmp-header{padding:20px 24px;border-bottom:1px solid #2a3a33}.cmp-header h2{margin:0 0 6px;color:#c5a15b;font-size:20px}.cmp-sub{margin:0;color:#b6c4ba;font-size:13px}.cmp-body{padding:20px 24px}.cmp-selects{display:flex;gap:10px;margin-bottom:12px;flex-wrap:wrap}.cmp-selects select{flex:1;min-width:150px;background:#1d2e27;color:#e8efe9;border:1px solid #2a3a33;border-radius:6px;padding:8px 10px}.cmp-actions{display:flex;gap:8px;margin-bottom:14px}.cmp-btn{background:#123c32;color:#fff;border:1px solid #2a3a33;padding:9px 14px;border-radius:6px;cursor:pointer}.cmp-btn.primary{background:#246b50;border-color:#246b50}.cmp-table{width:100%;border-collapse:collapse;color:#e8efe9;font-size:13px}.cmp-table th,.cmp-table td{padding:9px;border-bottom:1px solid #2a3a33;text-align:left}.cmp-table thead th{color:#c5a15b}.cmp-note{color:#7d8e82;font-size:12px;margin-top:12px}';
    document.head.appendChild(st);
  }
  function fillSelects() {
    var opts = Object.keys(UNITS).map(function (k) { return '<option value="' + k + '">' + esc(UNITS[k].name) + '</option>'; }).join('');
    ['cmp-a', 'cmp-b', 'cmp-c'].forEach(function (id) { var el = document.getElementById(id); el.innerHTML = '<option value="">—</option>' + opts; });
    var ua = document.getElementById('cmp-a'); if (ua.options.length > 1) ua.selectedIndex = 1;
    var ub = document.getElementById('cmp-b'); if (ub.options.length > 2) ub.selectedIndex = 2;
  }
  function compare() {
    var ids = ['cmp-a', 'cmp-b', 'cmp-c'].map(function (id) { return document.getElementById(id).value; }).filter(Boolean);
    var units = ids.map(function (k) { return UNITS[k] || {}; });
    var out = document.getElementById('cmp-result');
    if (units.length < 2) { out.innerHTML = '<p style="color:#d9a441">Chọn ít nhất 2 đơn vị để so sánh.</p>'; return; }
    var head = '<thead><tr><th>Tiêu chí</th>' + units.map(function (u) { return '<th>' + esc(u.name || '') + '</th>'; }).join('') + '</tr></thead>';
    var body = '<tbody>' +
      row('Loại hình', units.map(function (u) { return u.type || null; })) +
      row('Miền', units.map(function (u) { return u.region === 'bac' ? 'Bắc' : u.region === 'trung' ? 'Trung' : u.region === 'nam' ? 'Nam' : null; })) +
      row('Chủ đề (tags)', units.map(function (u) { return (u.tags || []).length ? (u.tags || []).join(', ') : null; })) +
      row('Thời điểm nên đi', units.map(function (u) { return u.bestTime || null; })) +
      row('Đặc sản tiêu biểu', units.map(function (u) { return (u.foods || []).length ? (u.foods || []).slice(0, 4).join(', ') : null; })) +
      row('Điểm nổi bật', units.map(function (u) { return (u.highlights || []).length ? (u.highlights || []).slice(0, 3).map(function (h) { return h[0]; }).join(', ') : null; })) +
      row('Lưu ý thực tế', units.map(function (u) { return u.tips || null; })) +
      '</tbody>';
    out.innerHTML = '<table class="cmp-table">' + head + body + '</table>' +
      '<p class="cmp-note">Không xếp hạng tuyệt đối nếu dữ liệu không đủ hoặc tiêu chí mang tính chủ quan. Thiếu dữ liệu được hiển thị minh bạch.</p>';
  }
  window.Compare = {
    version: '1.0.0',
    open: function () {
      ensureOverlay();
      fillSelects();
      document.getElementById('cmp-compare').onclick = compare;
      document.getElementById('cmp-reset').onclick = function () { ['cmp-a','cmp-b','cmp-c'].forEach(function(id){document.getElementById(id).selectedIndex=0;}); document.getElementById('cmp-result').innerHTML=''; };
      document.getElementById('cmp-overlay').style.display = 'flex';
      document.body.style.overflow = 'hidden';
    },
    close: function () { var ov = document.getElementById('cmp-overlay'); if (ov) { ov.style.display = 'none'; document.body.style.overflow = ''; } }
  };
})();
