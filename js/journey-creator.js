(function () {
  'use strict';
  // JourneyCreator (I1) — lập hành trình có dữ liệu, lý do, giả định, nguồn.
  // Tận dụng window.Chat.buildItinerary (thuật toán nội bộ + dữ liệu web).
  // KHÔNG tuyên bố là AI thời gian thực; phân biệt gợi ý thuật toán vs mô hình ngôn ngữ.
  const UNITS = window.App ? window.App.UNITS : {};
  let activeUnit = 'thua-thien-hue';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }

  function ensureOverlay() {
    if (document.getElementById('jc-overlay')) return;
    var ov = document.createElement('div');
    ov.id = 'jc-overlay';
    ov.className = 'jc-overlay';
    ov.innerHTML =
      '<div class="jc-backdrop" onclick="window.JourneyCreator.close()"></div>' +
      '<div class="jc-sheet" role="dialog" aria-modal="true" aria-label="AI Journey Creator">' +
      '  <button class="jc-close" onclick="window.JourneyCreator.close()">Đóng</button>' +
      '  <div class="jc-header"><h2>AI Journey Creator</h2><p class="jc-sub">Lập lịch trình có dữ liệu, lý do, giả định và nguồn. Gợi ý dựa trên thuật toán nội bộ + dữ liệu web, không phải mô hình ngôn ngữ thời gian thực.</p></div>' +
      '  <div class="jc-body">' +
      '    <div class="jc-form">' +
      '      <label>Đơn vị <select id="jc-unit"></select></label>' +
      '      <label>Số ngày <input id="jc-days" type="number" min="1" max="7" value="3"></label>' +
      '      <label>Số người <input id="jc-people" type="number" min="1" max="20" value="2"></label>' +
      '      <label>Ngân sách (VND/người) <input id="jc-budget" type="number" min="0" step="100000" placeholder="VD: 2000000"></label>' +
      '      <label>Đi cùng <select id="jc-who"><option value="nhóm bạn">Nhóm bạn</option><option value="gia đình có trẻ nhỏ">Gia đình có trẻ nhỏ</option><option value="người lớn tuổi">Người lớn tuổi</option></select></label>' +
      '      <label>Sở thích <select id="jc-likes"><option value="di sản">Di sản</option><option value="thiên nhiên">Thiên nhiên</option><option value="ẩm thực">Ẩm thực</option><option value="biển đảo">Biển đảo</option></select></label>' +
      '      <label>Thời điểm (tháng) <input id="jc-month" type="number" min="1" max="12" placeholder="VD: 7"></label>' +
      '      <button id="jc-build" class="jc-btn primary">Tạo lịch trình</button>' +
      '    </div>' +
      '    <div class="jc-result" id="jc-result"></div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(ov);
    var st = document.createElement('style');
    st.textContent = '.jc-overlay{position:fixed;inset:0;z-index:9999;background:rgba(15,28,25,.92);display:flex;align-items:center;justify-content:center;padding:24px}.jc-backdrop{position:absolute;inset:0}.jc-sheet{position:relative;background:#16241f;border:1px solid #2a3a33;border-radius:16px;width:min(900px,96vw);max-height:90vh;overflow:auto}.jc-close{position:absolute;top:12px;right:14px;background:#246b50;border:none;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer}.jc-header{padding:20px 24px;border-bottom:1px solid #2a3a33}.jc-header h2{margin:0 0 6px;color:#c5a15b;font-size:20px}.jc-sub{margin:0;color:#b6c4ba;font-size:13px}.jc-body{padding:20px 24px}.jc-form{display:grid;grid-template-columns:1fr 1fr;gap:12px}.jc-form label{display:flex;flex-direction:column;gap:4px;color:#b6c4ba;font-size:13px}.jc-form input,.jc-form select{background:#1d2e27;color:#e8efe9;border:1px solid #2a3a33;border-radius:6px;padding:8px 10px;font-size:14px}.jc-btn{background:#246b50;color:#fff;border:none;padding:10px 16px;border-radius:6px;cursor:pointer;font-size:14px;grid-column:1/-1}.jc-result{margin-top:18px;color:#e8efe9;font-size:14px;line-height:1.6}.jc-result h3{color:#c5a15b;margin:14px 0 6px}.jc-result .jc-note{color:#7d8e82;font-size:12px;margin-top:10px}.jc-tag{display:inline-block;background:#123c32;color:#dce8df;border:1px solid #2a3a33;border-radius:10px;padding:2px 8px;font-size:11px;margin:2px}.jc-error{color:#c85a5a}';
    document.head.appendChild(st);
  }

  function buildPlan() {
    var unit = document.getElementById('jc-unit').value || activeUnit;
    var days = parseInt(document.getElementById('jc-days').value, 10) || 3;
    var people = parseInt(document.getElementById('jc-people').value, 10) || 2;
    var budget = parseInt(document.getElementById('jc-budget').value, 10) || 0;
    var who = document.getElementById('jc-who').value;
    var likes = [document.getElementById('jc-likes').value];
    var monthRaw = document.getElementById('jc-month').value;
    var month = monthRaw ? parseInt(monthRaw, 10) : undefined;
    var out = document.getElementById('jc-result');
    if (!window.Chat || !window.Chat.buildItinerary) { out.innerHTML = '<p class="jc-error">Trợ lý Chat chưa sẵn sàng (js/chat.js chưa nạp).</p>'; return; }
    try {
      var res = window.Chat.buildItinerary(unit, { days: days, who: who, budget: budget, month: month, likes: likes });
      var html = (res && res.html) ? res.html : String(res);
      out.innerHTML = '<h3>Kết quả gợi ý</h3><div>' + html + '</div>' +
        '<div><span class="jc-tag">Lý do: thuật toán sắp xếp theo vị trí + sở thích + mùa</span>' +
        '<span class="jc-tag">Giả định: giá vé/di chuyển là ước tính</span>' +
        '<span class="jc-tag">Nguồn: dữ liệu web + cẩm nang</span>' +
        '<span class="jc-tag">Không phải AI thời gian thực</span></div>' +
        '<p class="jc-note">Đây là gợi ý dựa trên thuật toán nội bộ và dữ liệu web. Bạn có thể đổi điểm, giảm ngân sách hoặc chọn phương án mưa/nghỉ ngơi. Nếu tích hợp mô hình ngôn ngữ, sẽ gọi qua backend và kiểm tra đầu ra với dữ liệu thật.</p>';
    } catch (e) {
      out.innerHTML = '<p class="jc-error">Lỗi khi tạo lịch trình: ' + esc(e.message) + '</p>';
    }
  }

  window.JourneyCreator = {
    version: '1.0.0',
    open: function (unitKey) {
      if (window.Auth && !window.Auth.require('ai')) return;
      ensureOverlay();
      activeUnit = unitKey || activeUnit;
      var sel = document.getElementById('jc-unit');
      sel.innerHTML = Object.keys(UNITS).map(function (k) { return '<option value="' + k + '"' + (k === activeUnit ? ' selected' : '') + '>' + esc(UNITS[k].name) + '</option>'; }).join('');
      document.getElementById('jc-result').innerHTML = '';
      document.getElementById('jc-overlay').style.display = 'flex';
      document.body.style.overflow = 'hidden';
      document.getElementById('jc-build').onclick = buildPlan;
    },
    close: function () {
      var ov = document.getElementById('jc-overlay');
      if (ov) { ov.style.display = 'none'; document.body.style.overflow = ''; }
    }
  };
})();
