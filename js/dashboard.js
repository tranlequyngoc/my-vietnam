(function () {
  'use strict';
  // DataQualityDashboard (M1) — kiểm soát độ đầy đủ, nguồn, ảnh, trạng thái xác minh.
  // Điểm completeness KHÔNG phải accuracy.
  const DEMO = window.DemoData || { units: [], destinations: [], foods: [], photoSpots: [] };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function has(v) { return v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0); }
  function hasSource(r) { return Array.isArray(r.sources) && r.sources.length > 0; }
  function hasImageCredit(r) { if (!Array.isArray(r.images) || !r.images.length) return false; return r.images.every(function (im) { return has(im.url) ? (has(im.creator) && has(im.license)) : true; }); }

  function compute() {
    var units = DEMO.units || [];
    var dests = DEMO.destinations || [];
    var foods = DEMO.foods || [];
    var spots = DEMO.photoSpots || [];
    var perUnit = {};
    units.forEach(function (u) { perUnit[u.id] = { name: u.name, dests: 0, foods: 0, spots: 0, missingCoord: 0, missingSource: 0, missingVerified: 0, missingCredit: 0, statuses: {} }; });
    dests.forEach(function (d) {
      var p = perUnit[d.unitId]; if (!p) { p = perUnit[d.unitId] = { name: d.unitId, dests: 0, foods: 0, spots: 0, missingCoord: 0, missingSource: 0, missingVerified: 0, missingCredit: 0, statuses: {} }; }
      p.dests++;
      if (!d.coordinates || (d.coordinates.lat == null && d.coordinates.lng == null)) p.missingCoord++;
      if (!hasSource(d)) p.missingSource++;
      if (!has(d.lastVerified)) p.missingVerified++;
      if (!hasImageCredit(d)) p.missingCredit++;
      var st = d.verificationStatus || 'unknown'; p.statuses[st] = (p.statuses[st] || 0) + 1;
    });
    foods.forEach(function (f) { var p = perUnit[f.unitId]; if (p) p.foods++; });
    spots.forEach(function (s) { var p = perUnit[s.unit]; if (p) p.spots++; });
    var totals = { dests: dests.length, foods: foods.length, spots: spots.length, missingSource: 0, missingCoord: 0, missingVerified: 0, missingCredit: 0 };
    Object.keys(perUnit).forEach(function (k) { var p = perUnit[k]; totals.missingSource += p.missingSource; totals.missingCoord += p.missingCoord; totals.missingVerified += p.missingVerified; totals.missingCredit += p.missingCredit; });
    // trùng ID
    var seen = {}, dup = [];
    dests.forEach(function (d) { if (d.id) { if (seen[d.id]) dup.push(d.id); seen[d.id] = 1; } });
    return { perUnit: perUnit, totals: totals, duplicates: dup };
  }

  function ensureOverlay() {
    if (document.getElementById('dash-overlay')) return;
    var ov = document.createElement('div');
    ov.id = 'dash-overlay'; ov.className = 'dash-overlay';
    ov.innerHTML =
      '<div class="dash-backdrop" onclick="window.Dashboard.close()"></div>' +
      '<div class="dash-sheet" role="dialog" aria-modal="true" aria-label="Data Quality Dashboard">' +
      '  <button class="dash-close" onclick="window.Dashboard.close()">Đóng</button>' +
      '  <div class="dash-header"><h2>Data Quality Dashboard</h2><p class="dash-sub">Số liệu khớp dữ liệu thực. Điểm đầy đủ ≠ độ chính xác. Dữ liệu thiếu được hiển thị minh bạch.</p></div>' +
      '  <div class="dash-body"><div class="dash-actions"><button id="dash-refresh" class="dash-btn">Làm mới</button><button id="dash-export-json" class="dash-btn">Xuất JSON</button><button id="dash-export-csv" class="dash-btn">Xuất CSV</button></div><div id="dash-content"></div></div>' +
      '</div>';
    document.body.appendChild(ov);
    var st = document.createElement('style');
    st.textContent = '.dash-overlay{position:fixed;inset:0;z-index:9999;background:rgba(15,28,25,.92);display:flex;align-items:center;justify-content:center;padding:24px}.dash-backdrop{position:absolute;inset:0}.dash-sheet{position:relative;background:#16241f;border:1px solid #2a3a33;border-radius:16px;width:min(980px,97vw);max-height:90vh;overflow:auto}.dash-close{position:absolute;top:12px;right:14px;background:#246b50;border:none;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer}.dash-header{padding:20px 24px;border-bottom:1px solid #2a3a33}.dash-header h2{margin:0 0 6px;color:#c5a15b;font-size:20px}.dash-sub{margin:0;color:#b6c4ba;font-size:13px}.dash-body{padding:20px 24px}.dash-actions{display:flex;gap:8px;margin-bottom:14px;flex-wrap:wrap}.dash-btn{background:#123c32;color:#fff;border:1px solid #2a3a33;padding:9px 14px;border-radius:6px;cursor:pointer}.dash-table{width:100%;border-collapse:collapse;color:#e8efe9;font-size:13px}.dash-table th,.dash-table td{padding:8px;border-bottom:1px solid #2a3a33;text-align:left}.dash-table thead th{color:#c5a15b}.dash-totals{color:#dce8df;font-size:13px;margin-bottom:12px;line-height:1.7}.dash-warn{color:#d9a441}.dash-ok{color:#4aa879}';
    document.head.appendChild(st);
  }
  function render() {
    var d = compute();
    var t = d.totals;
    var html = '<div class="dash-totals"><b>Tổng:</b> ' + t.dests + ' địa danh · ' + t.foods + ' món · ' + t.spots + ' photo spot<br>' +
      'Thiếu nguồn: <span class="dash-warn">' + t.missingSource + '</span> · Thiếu tọa độ: <span class="dash-warn">' + t.missingCoord + '</span> · Thiếu ngày xác minh: <span class="dash-warn">' + t.missingVerified + '</span> · Thiếu credit ảnh: <span class="dash-warn">' + t.missingCredit + '</span>' +
      (d.duplicates.length ? '<br>Trùng ID: <span class="dash-warn">' + d.duplicates.join(', ') + '</span>' : '<br>Trùng ID: <span class="dash-ok">không</span>') + '</div>';
    var rows = Object.keys(d.perUnit).map(function (k) {
      var p = d.perUnit[k];
      var st = Object.keys(p.statuses).map(function (s) { return s + ':' + p.statuses[s]; }).join(', ') || '—';
      return '<tr><td>' + esc(p.name) + '</td><td>' + p.dests + '</td><td>' + p.foods + '</td><td>' + p.spots + '</td><td>' + p.missingCoord + '</td><td>' + p.missingSource + '</td><td>' + p.missingVerified + '</td><td>' + p.missingCredit + '</td><td>' + esc(st) + '</td></tr>';
    }).join('');
    html += '<table class="dash-table"><thead><tr><th>Đơn vị</th><th>Địa danh</th><th>Món</th><th>Photo</th><th>Thiếu tọa độ</th><th>Thiếu nguồn</th><th>Thiếu xác minh</th><th>Thiếu credit</th><th>Trạng thái</th></tr></thead><tbody>' + rows + '</tbody></table>';
    document.getElementById('dash-content').innerHTML = html;
    return d;
  }
  /* ---------- 3.0: chất lượng dữ liệu cẩm nang chi tiết ---------- */
  function loadScript(src) {
    return new Promise(function (resolve) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = function () { resolve(true); };
      s.onerror = function () { resolve(false); };
      document.body.appendChild(s);
    });
  }
  async function loadGuides() {
    var M = window.RichGuideManifest || {};
    var keys = Object.keys(M);
    for (var i = 0; i < keys.length; i++) {
      if (!window.RichGuides || !window.RichGuides[keys[i]]) await loadScript(M[keys[i]].script);
    }
  }
  function computeRich() {
    var G = window.RichGuides || {};
    var rows = [], totals = { records: 0, dests: 0, missingCoord: 0, missingImage: 0, missingSource: 0, duplicates: 0 }, issues = [];
    var seen = {};
    Object.keys(G).forEach(function (unit) {
      var g = G[unit];
      var all = [].concat(g.destinations || [], g.restaurants || [], g.accommodations || [], g.shops || [], g.markets || [], g.itineraries || []);
      var r = { unit: unit, name: g.unitName, records: all.length, dests: (g.destinations || []).length, missingCoord: 0, missingImage: 0, missingSource: 0, dup: 0, statuses: {} };
      all.forEach(function (x) {
        if (x.id) { var key = unit + ':' + x.id; if (seen[key]) { r.dup++; totals.duplicates++; } seen[key] = 1; }
        if (!x.source || !x.source.title) r.missingSource++;
        if (x.kind === 'destination') {
          if (!x.coordinates || x.coordinates.lat == null) { r.missingCoord++; issues.push({ unit: unit, id: x.id, name: x.name, issue: 'thiếu tọa độ' }); }
          if (!(x.images && x.images.length) && !(x.docxImages && x.docxImages.length)) { r.missingImage++; issues.push({ unit: unit, id: x.id, name: x.name, issue: 'thiếu ảnh' }); }
        }
        var st = x.verificationStatus || 'needs-review'; r.statuses[st] = (r.statuses[st] || 0) + 1;
      });
      totals.records += r.records; totals.dests += r.dests;
      totals.missingCoord += r.missingCoord; totals.missingImage += r.missingImage; totals.missingSource += r.missingSource;
      rows.push(r);
    });
    return { rows: rows, totals: totals, issues: issues.slice(0, 14) };
  }
  function renderRich() {
    var host = document.getElementById('dash-content');
    if (!host) return;
    var d = computeRich();
    if (!d.rows.length) return;
    var old = document.getElementById('dash-rich'); if (old) old.remove();
    var html = '<div id="dash-rich" style="margin-top:22px;border-top:1px solid #2a3a33;padding-top:16px">' +
      '<h3 style="color:#c5a15b;margin:0 0 6px;font-size:16px">Cẩm nang chi tiết 3.0 (DOCX + Wikipedia)</h3>' +
      '<p class="dash-totals">' + d.totals.records + ' hồ sơ · ' + d.totals.dests + ' điểm đến · thiếu tọa độ: <span class="dash-warn">' + d.totals.missingCoord + '</span> · thiếu ảnh: <span class="dash-warn">' + d.totals.missingImage + '</span> · thiếu nguồn: <span class="dash-warn">' + d.totals.missingSource + '</span> · trùng ID: <span class="dash-warn">' + d.totals.duplicates + '</span></p>' +
      '<table class="dash-table"><thead><tr><th>Địa phương</th><th>Hồ sơ</th><th>Điểm đến</th><th>Thiếu tọa độ</th><th>Thiếu ảnh</th><th>Thiếu nguồn</th><th>Trạng thái</th><th></th></tr></thead><tbody>' +
      d.rows.map(function (r) {
        var st = Object.keys(r.statuses).map(function (k) { return k + ':' + r.statuses[k]; }).join(', ');
        return '<tr><td>' + esc(r.name) + '</td><td>' + r.records + '</td><td>' + r.dests + '</td><td>' + r.missingCoord + '</td><td>' + r.missingImage + '</td><td>' + r.missingSource + '</td><td>' + esc(st || '—') + '</td><td><button class="dash-btn" data-unit="' + r.unit + '" onclick="window.RichGuide && window.RichGuide.open(this.dataset.unit)">Mở cẩm nang</button></td></tr>';
      }).join('') + '</tbody></table>' +
      (d.issues.length ? '<h4 style="color:#d9a441;margin:14px 0 6px;font-size:13px">Bản ghi cần bổ sung</h4><div style="display:flex;gap:6px;flex-wrap:wrap">' + d.issues.map(function (x) { return '<button class="dash-btn" data-unit="' + x.unit + '" data-rec="' + x.id + '" onclick="window.RichGuide && window.RichGuide.openRecord(this.dataset.unit,this.dataset.rec)">' + esc(x.name) + ' · ' + esc(x.issue) + '</button>'; }).join('') + '</div>' : '') + '</div>';
    host.insertAdjacentHTML('beforeend', html);
  }

  window.Dashboard = {
    version: '1.0.0',
    open: function () {
      ensureOverlay();
      render();
      loadGuides().then(renderRich);
      document.getElementById('dash-refresh').onclick = function () { render(); loadGuides().then(renderRich); };
      document.getElementById('dash-export-json').onclick = function () { var d = compute(); download('data-quality.json', JSON.stringify(d, null, 2), 'application/json'); };
      document.getElementById('dash-export-csv').onclick = function () {
        var d = compute(); var lines = ['unit,destinations,foods,spots,missingCoord,missingSource,missingVerified,missingCredit'];
        Object.keys(d.perUnit).forEach(function (k) { var p = d.perUnit[k]; lines.push([p.name, p.dests, p.foods, p.spots, p.missingCoord, p.missingSource, p.missingVerified, p.missingCredit].join(',')); });
        download('data-quality.csv', lines.join('\n'), 'text/csv');
      };
      document.getElementById('dash-overlay').style.display = 'flex';
      document.body.style.overflow = 'hidden';
    },
    close: function () { var ov = document.getElementById('dash-overlay'); if (ov) { ov.style.display = 'none'; document.body.style.overflow = ''; } }
  };
  function download(name, content, type) {
    var blob = new Blob([content], { type: type + ';charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  }
})();
