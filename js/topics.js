(function () {
  'use strict';
  // Topics (L2): Culture, Food, Safety, Accessibility.
  // Nội dung có nguồn từ dữ liệu web; thiếu thì hiển thị "chưa có dữ liệu", không tự gắn nhãn.
  const UNITS = window.App ? window.App.UNITS : {};
  const DESTS = (window.DemoData && window.DemoData.destinations) || [];
  const UNIT_DESTS = {};
  (DESTS || []).forEach(function (d) { var u = d.unitId; (UNIT_DESTS[u] = UNIT_DESTS[u] || []).push(d); });

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function bullet(items) { if (!items || !items.length) return '<span style="color:#7d8e82">chưa có dữ liệu</span>'; return '<ul class="t-list">' + items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul>'; }
  function block(title, html) { return '<div class="t-block"><div class="t-label">' + esc(title) + '</div><div class="t-content">' + html + '</div></div>'; }

  function ensureOverlay() {
    if (document.getElementById('topics-overlay')) return;
    var ov = document.createElement('div');
    ov.id = 'topics-overlay'; ov.className = 'topics-overlay';
    ov.innerHTML =
      '<div class="topics-backdrop" onclick="window.Topics.close()"></div>' +
      '<div class="topics-sheet" role="dialog" aria-modal="true" aria-label="Văn hóa / Ẩm thực / An toàn / Tiếp cận">' +
      '  <button class="topics-close" onclick="window.Topics.close()">Đóng</button>' +
      '  <div class="topics-header"><h2 id="t-top-title">Văn hóa · Ẩm thực · An toàn · Tiếp cận</h2><p class="topics-sub" id="t-top-sub"></p></div>' +
      '  <div class="topics-body"><div id="t-content"></div></div>' +
      '</div>';
    document.body.appendChild(ov);
    var st = document.createElement('style');
    st.textContent = '.topics-overlay{position:fixed;inset:0;z-index:9999;background:rgba(15,28,25,.92);display:flex;align-items:center;justify-content:center;padding:24px}.topics-backdrop{position:absolute;inset:0}.topics-sheet{position:relative;background:#16241f;border:1px solid #2a3a33;border-radius:16px;width:min(860px,96vw);max-height:90vh;overflow:auto}.topics-close{position:absolute;top:12px;right:14px;background:#246b50;border:none;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer}.topics-header{padding:20px 24px;border-bottom:1px solid #2a3a33}.topics-header h2{margin:0 0 6px;color:#c5a15b;font-size:20px}.topics-sub{margin:0;color:#b6c4ba;font-size:13px}.topics-body{padding:20px 24px}.t-block{margin-bottom:18px;border:1px solid #2a3a33;border-radius:10px;padding:14px 16px;background:#0f1c19}.t-label{font-weight:700;color:#dce8df;font-size:14px;text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px}.t-content{color:#e8efe9;font-size:14px;line-height:1.7}.t-list{margin:0;padding-left:18px}.t-list li{margin-bottom:5px}.t-meta{color:#7d8e82;font-size:12px;margin-top:8px}.t-tag{display:inline-block;background:#123c32;color:#dce8df;border:1px solid #2a3a33;border-radius:10px;padding:2px 8px;font-size:11px;margin:2px}';
    document.head.appendChild(st);
  }
  function build(unitKey) {
    var u = UNITS[unitKey] || {};
    var name = u.name || unitKey;
    var dests = UNIT_DESTS[unitKey] || [];
    var ds = dests.filter(function (d) { return d.category === 'di-san'; });
    var fs = dests.filter(function (d) { return d.category === 'am-thuc'; });
    var notes = [];
    // Culture
    var culture = [];
    (u.highlights || []).forEach(function (h) { if (h[0] || h[1]) culture.push((h[0] || '') + ' — ' + (h[1] || '')); });
    var cultureHtml = block('Văn hóa', bullet(culture.length ? culture : (u.intro ? [u.intro] : null)));
    // Food
    var foodItems = [];
    (u.foods || []).forEach(function (f) { foodItems.push(f); });
    fs.forEach(function (d) { foodItems.push(d.name + ' (' + esc(d.category || 'ẩm thực') + ')'); });
    foodItems = foodItems.filter(Boolean);
    var foodHtml = block('Ẩm thực / đặc sản', bullet(foodItems.length ? foodItems : null));
    // Safety: từ tips + bestTime; số điện thoại khẩn cấp (không có nguồn → ghi chưa có)
    var safetyItems = [];
    if (u.tips) safetyItems.push(u.tips);
    if (u.bestTime) safetyItems.push('Thời điểm nên đi: ' + u.bestTime);
    var safetyHtml = block('An toàn & lưu ý', safetyItems.length ? bullet(safetyItems) : '<span style="color:#7d8e82">chưa có dữ liệu an toàn từ nguồn chính thức. Không tự khuyến nghị khu vực nguy hiểm.</span>');
    notes.push('Số điện thoại khẩn cấp chưa có trong dữ liệu hiện tại.');
    // Accessibility: từ tags/structure; không tự gắn nhãn
    var accItems = [];
    var accLabels = (u.tags || []).filter(function (t) { return /văn hóa|thiên nhiên|kiên định|tiếp cận|bệnh viện|ve sinh/i.test(t); });
    if (accLabels.length) accItems.push('Phong cách liên quan: ' + accLabels.join(', '));
    var accHtml = block('Tiếp cận', accItems.length ? bullet(accItems) : '<span style="color:#7d8e82">chưa xác minh khả năng tiếp cận (bậc thang, dốc, nhà vệ sinh, phương tiện). Không tự gắn nhãn phù hợp nếu chưa kiểm tra.</span>');
    notes.push('Khả năng tiếp cận: dữ liệu chưa xác minh — không khẳng định.');
    return { name: name, html: [cultureHtml, foodHtml, safetyHtml, accHtml].join('') + '<p class="t-meta">' + notes.join(' · ') + '</p>' };
  }
  window.Topics = {
    version: '1.0.0',
    open: function (unitKey) {
      ensureOverlay();
      var units = (window.App && window.App.UNITS) || {};
      var d = build(unitKey || 'thua-thien-hue');
      document.getElementById('t-top-title').textContent = esc(d.name) + ' — Văn hóa · Ẩm thực · An toàn · Tiếp cận';
      document.getElementById('t-top-sub').textContent = 'Thông tin cụ thể và có nguồn; thiếu dữ liệu hiển thị minh bạch.';
      document.getElementById('t-content').innerHTML = d.html;
      document.getElementById('topics-overlay').style.display = 'flex';
      document.body.style.overflow = 'hidden';
    },
    close: function () { var ov = document.getElementById('topics-overlay'); if (ov) { ov.style.display = 'none'; document.body.style.overflow = ''; } }
  };
})();
