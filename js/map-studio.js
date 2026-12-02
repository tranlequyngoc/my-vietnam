(function () {
  'use strict';
  // MyMapStudio (D2) — tự tạo hành trình: thêm/bỏ điểm, sắp thứ tự, lưu, xuất.
  // Khoảng cách hiển thị là ĐƯỜNG CHIM BAY (haversine) khi có tọa độ; KHÔNG hiển thị
  // thời gian di chuyển giả định như số đo thực tế.
  const STORE_KEY = 'myvietnam.v2.mapStudio';
  const demo = window.DemoData || { destinations: [] };
  const dests = demo.destinations || [];
  let order = []; // [{id,name,lat,lng}]

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function haversineKm(a, b) {
    if (!a || !b || typeof a.lat !== 'number' || typeof b.lat !== 'number') return null;
    var R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
    var s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  function save() {
    var name = document.getElementById('ms-name') ? document.getElementById('ms-name').value : 'Hành trình';
    var note = document.getElementById('ms-note') ? document.getElementById('ms-note').value : '';
    var payload = { name: name, note: note, points: order, savedAt: new Date().toISOString().slice(0, 10) };
    localStorage.setItem(STORE_KEY, JSON.stringify(payload));
    return payload;
  }
  function load() {
    try { var d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); if (d) { order = d.points || []; if (document.getElementById('ms-name')) document.getElementById('ms-name').value = d.name || ''; if (document.getElementById('ms-note')) document.getElementById('ms-note').value = d.note || ''; } } catch (e) {}
  }

  function ensureOverlay() {
    if (document.getElementById('ms-overlay')) return;
    var ov = document.createElement('div');
    ov.id = 'ms-overlay';
    ov.className = 'ms-overlay';
    ov.innerHTML =
      '<div class="ms-backdrop" onclick="window.MyMapStudio.close()"></div>' +
      '<div class="ms-sheet" role="dialog" aria-modal="true" aria-label="My Map Studio">' +
      '  <button class="ms-close" onclick="window.MyMapStudio.close()">Đóng</button>' +
      '  <div class="ms-header"><h2>My Map Studio</h2><p class="ms-sub">Tự tạo hành trình, sắp thứ tự và lưu lại. Khoảng cách là đường chim bay khi có tọa độ.</p></div>' +
      '  <div class="ms-body">' +
      '    <div class="ms-row"><select id="ms-select"></select><button id="ms-add" class="ms-btn">Thêm điểm</button></div>' +
      '    <div class="ms-meta"><label>Tên hành trình <input id="ms-name" placeholder="VD: Huế 2 ngày"></label><label>Ghi chú <input id="ms-note" placeholder="Ghi chú ngắn..."></label></div>' +
      '    <ol id="ms-list" class="ms-list"></ol>' +
      '    <div id="ms-distance" class="ms-distance"></div>' +
      '    <div id="ms-feas" class="ms-feas"></div>' +
      '    <div class="ms-actions"><button id="ms-check" class="ms-btn primary">Kiểm tra khả thi</button><button id="ms-save" class="ms-btn">Lưu</button><button id="ms-export" class="ms-btn">Xuất (in/PDF)</button><button id="ms-clear" class="ms-btn danger">Xóa hành trình</button></div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(ov);
    var st = document.createElement('style');
    st.textContent = '.ms-overlay{position:fixed;inset:0;z-index:9999;background:rgba(15,28,25,.92);display:flex;align-items:center;justify-content:center;padding:24px}.ms-backdrop{position:absolute;inset:0}.ms-sheet{position:relative;background:#16241f;border:1px solid #2a3a33;border-radius:16px;width:min(820px,96vw);max-height:90vh;overflow:auto}.ms-close{position:absolute;top:12px;right:14px;background:#246b50;border:none;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer}.ms-header{padding:20px 24px;border-bottom:1px solid #2a3a33}.ms-header h2{margin:0 0 6px;color:#c5a15b;font-size:20px}.ms-sub{margin:0;color:#b6c4ba;font-size:13px}.ms-body{padding:20px 24px}.ms-row{display:flex;gap:10px;margin-bottom:12px}.ms-row select{flex:1;background:#1d2e27;color:#e8efe9;border:1px solid #2a3a33;border-radius:6px;padding:8px 10px}.ms-meta{display:flex;gap:10px;margin-bottom:12px}.ms-meta label{display:flex;flex-direction:column;gap:4px;flex:1;color:#b6c4ba;font-size:13px}.ms-meta input{background:#1d2e27;color:#e8efe9;border:1px solid #2a3a33;border-radius:6px;padding:8px 10px}.ms-list{padding-left:20px;color:#e8efe9;font-size:14px;line-height:1.7}.ms-list li{margin-bottom:6px}.ms-list button{background:#1d2e27;color:#e8efe9;border:1px solid #2a3a33;border-radius:4px;padding:2px 8px;margin-left:4px;cursor:pointer;font-size:12px}.ms-distance{margin:12px 0;color:#7d8e82;font-size:12px}.ms-actions{display:flex;gap:8px}.ms-btn{background:#123c32;color:#fff;border:1px solid #2a3a33;padding:9px 14px;border-radius:6px;cursor:pointer}.ms-btn.primary{background:#246b50;border-color:#246b50}.ms-btn.danger{background:#c85a5a;border-color:#c85a5a}';
    document.head.appendChild(st);
  }

  function render() {
    var listEl = document.getElementById('ms-list');
    if (!order.length) { listEl.innerHTML = '<li style="color:#7d8e82;list-style:none;margin-left:-20px;">Chưa có điểm nào. Chọn và bấm "Thêm điểm".</li>'; }
    else {
      listEl.innerHTML = order.map(function (p, i) {
        return '<li>' + esc(p.name) + ' <button onclick="window.MyMapStudio.move(' + i + ',-1)">↑</button><button onclick="window.MyMapStudio.move(' + i + ',1)">↓</button><button onclick="window.MyMapStudio.remove(' + i + ')">✕</button></li>';
      }).join('');
    }
    var total = 0, any = false;
    for (var i = 1; i < order.length; i++) {
      var d = haversineKm(order[i - 1], order[i]);
      if (d != null) { total += d; any = true; }
    }
    var el = document.getElementById('ms-distance');
    el.textContent = any ? ('Tổng khoảng cách đường chim bay: ~' + total.toFixed(1) + ' km (' + order.length + ' điểm). Không phải khoảng cách đường bộ.') : 'Chưa đủ tọa độ để tính khoảng cách.';
  }

  function populateSelect() {
    var sel = document.getElementById('ms-select');
    sel.innerHTML = dests.map(function (d) { return '<option value="' + esc(d.id) + '">' + esc(d.name) + '</option>'; }).join('');
  }

  window.MyMapStudio = {
    version: '1.0.0',
    open: function () {
      ensureOverlay();
      load();
      populateSelect();
      render();
      document.getElementById('ms-overlay').style.display = 'flex';
      document.body.style.overflow = 'hidden';
      document.getElementById('ms-add').onclick = function () {
        var id = document.getElementById('ms-select').value;
        var d = dests.find(function (x) { return x.id === id; });
        if (!d) return;
        var c = d.coordinates || {};
        order.push({ id: d.id, name: d.name, lat: (typeof c.lat === 'number' ? c.lat : null), lng: (typeof c.lng === 'number' ? c.lng : null) });
        render();
      };
      document.getElementById('ms-save').onclick = function () { save(); alert('Đã lưu hành trình vào máy (localStorage).'); };
      document.getElementById('ms-export').onclick = function () {
        var p = save();
        var lines = ['# ' + (p.name || 'Hành trình'), p.note || '', ''];
        p.points.forEach(function (pt, i) { lines.push((i + 1) + '. ' + pt.name); });
        var text = lines.join('\n');
        var blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'hanh-trinh.txt'; a.click();
      };
      document.getElementById('ms-check').onclick = function () {
        var items = order.map(function (p) { return { name: p.name, coordinates: { lat: p.lat, lng: p.lng } }; });
        document.getElementById('ms-feas').innerHTML = window.Feasibility ? window.Feasibility.toHtml(window.Feasibility.check(items)) : 'Thiếu module Feasibility.';
      };
      document.getElementById('ms-clear').onclick = function () { if (confirm('Xóa hành trình?')) { order = []; render(); } };
    },
    close: function () { var ov = document.getElementById('ms-overlay'); if (ov) { ov.style.display = 'none'; document.body.style.overflow = ''; } },
    move: function (i, dir) { var j = i + dir; if (j < 0 || j >= order.length) return; var t = order[i]; order[i] = order[j]; order[j] = t; render(); },
    remove: function (i) { order.splice(i, 1); render(); }
  };
})();
