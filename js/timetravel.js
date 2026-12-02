(function () {
  'use strict';

  // window.TimeTravel — Time Travel (F2): dòng thời gian lịch sử theo đơn vị.
  // Hiển thị toàn màn hình (overlay), mỗi mốc có tiêu đề, tóm tắt, nguồn,
  // liên kết địa danh và cảnh báo khi số liệu khác nhau giữa các nguồn.
  const TIMELINES = window.TIMELINES || {};
  const STORY = window.STORY || {};
  const UNITS = window.App ? window.App.UNITS : {};
  let activeUnit = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }

  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  // Tạo overlay DOM nếu chưa có.
  function ensureOverlay() {
    if (document.getElementById('timetravel-overlay')) return;
    var ov = el('div', 'timetravel-overlay');
    ov.id = 'timetravel-overlay';
    ov.innerHTML =
      '<div class="timetravel-backdrop" onclick="window.TimeTravel.close()"></div>' +
      '<div class="timetravel-sheet" role="dialog" aria-modal="true" aria-label="Dòng thời gian lịch sử">' +
      '  <button class="timetravel-close" onclick="window.TimeTravel.close()">Đóng</button>' +
      '  <div class="timetravel-header"><h2 id="tt-title">Dòng thời gian</h2><p id="tt-sub" class="timetravel-sub"></p></div>' +
      '  <div class="timetravel-list" id="tt-list"></div>' +
      '  <div class="timetravel-note" id="tt-note"></div>' +
      '</div>';
    document.body.appendChild(ov);
    // CSS inline (không phụ thuộc file CSS khác)
    var style = document.createElement('style');
    style.textContent = '.timetravel-overlay{position:fixed;inset:0;z-index:9999;background:rgba(15,28,25,.92);display:flex;align-items:center;justify-content:center;padding:24px}.timetravel-backdrop{position:absolute;inset:0}.timetravel-sheet{position:relative;background:#16241f;border:1px solid #2a3a33;border-radius:16px;width:min(760px,95vw);max-height:88vh;overflow:auto;box-shadow:0 20px 60px rgba(0,0,0,.6)}.timetravel-close{position:absolute;top:12px;right:14px;background:#246b50;border:none;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer;font-size:13px}.timetravel-header{padding:20px 24px;border-bottom:1px solid #2a3a33}.timetravel-header h2{margin:0 0 6px;font-size:20px;color:#c5a15b}.timetravel-sub{margin:0;font-size:13px;color:#b6c4ba}.timetravel-list{padding:0 24px 20px}.timetravel-item{display:flex;gap:12px;padding:14px 0;border-bottom:1px solid #2a3a33}.timetravel-item:last-child{border-bottom:none}.timetravel-y{min-width:78px;font-weight:700;color:#c5a15b;font-size:16px;text-align:right}.timetravel-t{flex:1;color:#e8efe9;font-size:14px;line-height:1.5}.timetravel-source{font-size:11px;color:#7d8e82;margin-top:4px;display:block}.timetravel-warning{color:#d9a441;font-size:11px;margin-top:4px;display:block}.timetravel-note{padding:16px 24px;font-size:12px;color:#7d8e82;border-top:1px solid #2a3a33}.timetravel-btns{margin-top:8px;text-align:right}.timetravel-btn{background:#123c32;color:#fff;border:1px solid #2a3a33;padding:6px 12px;border-radius:6px;cursor:pointer;font-size:12px;margin-left:6px}.timetravel-btn.primary{background:#246b50;border-color:#246b50}.timetravel-empty{padding:24px;color:#b6c4ba;text-align:center;}';
    document.head.appendChild(style);
  }

  function getTimelinesFor(unitKey) {
    // Ưu tiên TIMELINES (có nguồn); nếu không có thì lấy từ STORY (các chương có timeline).
    if (TIMELINES[unitKey]) return TIMELINES[unitKey];
    var merged = [];
    var story = STORY[unitKey];
    if (story && Array.isArray(story.chapters)) {
      story.chapters.forEach(function (ch) {
        if (Array.isArray(ch.timeline)) ch.timeline.forEach(function (t) { merged.push({ y: t.y, t: t.t, source: 'Nội dung web', warning: '' }); });
      });
    }
    return merged;
  }

  window.TimeTravel = {
    version: '1.0.0',
      pick: function () {
      ensureOverlay();
      var opts = Object.keys(UNITS).map(function (k) { return '<option value="' + esc(k) + '">' + esc(UNITS[k].name || k) + '</option>'; }).join('');
      document.getElementById('tt-title').textContent = 'Chọn đơn vị — Dòng thời gian';
      document.getElementById('tt-sub').textContent = '';
      var wrap = document.getElementById('tt-list');
      wrap.innerHTML = '<div style="padding:20px;"><select id="tt-unit-select" style="background:#1d2e27;color:#e8efe9;border:1px solid #2a3a33;border-radius:6px;padding:8px 12px;font-size:14px;min-width:200px;">' + opts + '</select> <button class="timetravel-btn primary" id="tt-open-btn" style="margin-top:8px;">Mở dòng thời gian</button></div>';
      document.getElementById('tt-note').textContent = '';
      document.getElementById('timetravel-overlay').style.display = 'flex';
      document.body.style.overflow = 'hidden';
      document.getElementById('tt-open-btn').addEventListener('click', function () {
        window.TimeTravel.open(document.getElementById('tt-unit-select').value);
      });
    },
open: function (unitKey) {
      ensureOverlay();
      activeUnit = unitKey;
      var list = getTimelinesFor(unitKey);
      var unit = UNITS[unitKey] || {};
      var name = unit.name || unitKey;
      var sub = (unit.region ? '' : '') + ' — ' + list.length + ' mốc';
      document.getElementById('tt-title').textContent = 'Dòng thời gian: ' + esc(name);
      document.getElementById('tt-sub').textContent = sub;
      var wrap = document.getElementById('tt-list');
      if (!list.length) { wrap.innerHTML = '<div class="timetravel-empty">Chưa có mốc lịch sử cho đơn vị này.</div>'; }
      else {
        wrap.innerHTML = list.map(function (m) {
          return '<div class="timetravel-item">' +
            '<div class="timetravel-y">' + esc(m.y || '') + '</div>' +
            '<div class="timetravel-t"><span>' + esc(m.t || '') + '</span>' +
            (m.source ? '<span class="timetravel-source">Nguồn: ' + esc(m.source) + '</span>' : '') +
            (m.warning ? '<span class="timetravel-warning">Cảnh báo: ' + esc(m.warning) + '</span>' : '') +
            '</div></div>';
        }).join('');
      }
      document.getElementById('tt-note').textContent = 'Dữ liệu lịch sử được đối chiếu nguồn; năm/giai đoạn có thể khác nhau giữa các nguồn. Không dùng ảnh hiện đại làm tư liệu nếu không ghi rõ.';
      document.getElementById('timetravel-overlay').style.display = 'flex';
      document.body.style.overflow = 'hidden';
    },
    close: function () {
      var ov = document.getElementById('timetravel-overlay');
      if (ov) { ov.style.display = 'none'; document.body.style.overflow = ''; }
      activeUnit = null;
    },
    isOpen: function () { return !!document.getElementById('timetravel-overlay') && document.getElementById('timetravel-overlay').style.display === 'flex'; }
  };

  if (typeof window !== 'undefined' && window) { window.TimeTravel = window.TimeTravel; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = window.TimeTravel; }
})();
