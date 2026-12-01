(function () {
  'use strict';
  // LocalVoice (J1) — thuyết minh bằng Web Speech API (TTS), nội dung đã biên tập.
  // Không tự động phát khi mở; luôn có văn bản thay thế nếu thiết bị không hỗ trợ.
  const UNITS = window.App ? window.App.UNITS : {};
  let currentText = '';
  let currentUtter = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function supported() { return typeof window.speechSynthesis !== 'undefined' && typeof window.SpeechSynthesisUtterance !== 'undefined'; }

  // Kịch bản ngắn 30–60 giây (dựa trên intro + highlights của đơn vị).
  function shortScript(unit) {
    var u = UNITS[unit] || {};
    var parts = [];
    parts.push('Chào mừng bạn đến với ' + (u.name || unit) + '.');
    if (u.intro) parts.push(u.intro);
    if (u.highlights && u.highlights.length) {
      parts.push('Những điểm đáng chú ý: ' + u.highlights.slice(0, 3).map(function (h) { return h[0]; }).join(', ') + '.');
    }
    if (u.bestTime) parts.push('Thời điểm nên đi: ' + u.bestTime);
    return parts.join(' ');
  }
  // Kịch bản chuyên sâu 2–3 phút (5 chương).
  function longScript(unit) {
    var story = window.STORY && window.STORY[unit];
    if (!story) return shortScript(unit);
    return story.chapters.map(function (ch) { return ch.title + '. ' + (ch.lead || '') + ' ' + ((ch.body || []).join(' ')); }).join(' ');
  }

  function ensureOverlay() {
    if (document.getElementById('lv-overlay')) return;
    var ov = document.createElement('div');
    ov.id = 'lv-overlay';
    ov.className = 'lv-overlay';
    ov.innerHTML =
      '<div class="lv-backdrop" onclick="window.LocalVoice.close()"></div>' +
      '<div class="lv-sheet" role="dialog" aria-modal="true" aria-label="Local Voice">' +
      '  <button class="lv-close" onclick="window.LocalVoice.close()">Đóng</button>' +
      '  <div class="lv-header"><h2>Local Voice — Thuyết minh</h2><p class="lv-sub">Nghe thuyết minh địa phương. Bạn chủ động bật âm thanh; nếu thiết bị không hỗ trợ, đọc bản văn bên dưới.</p></div>' +
      '  <div class="lv-body">' +
      '    <div class="lv-row"><label>Đơn vị <select id="lv-unit"></select></label><label>Bản <select id="lv-mode"><option value="short">Ngắn 30–60 giây</option><option value="long">Chuyên sâu 2–3 phút</option></select></label></div>' +
      '    <div class="lv-controls"><button id="lv-play" class="lv-btn primary">▶ Phát</button><button id="lv-pause" class="lv-btn">⏸ Tạm dừng</button><button id="lv-stop" class="lv-btn">⏹ Dừng</button></div>' +
      '    <div class="lv-row"><label>Tốc độ <input id="lv-rate" type="range" min="0.5" max="1.5" step="0.1" value="1"></label><label>Âm lượng <input id="lv-vol" type="range" min="0" max="1" step="0.1" value="1"></label></div>' +
      '    <div id="lv-status" class="lv-status"></div>' +
      '    <div class="lv-textlabel">Văn bản thuyết minh</div><div id="lv-text" class="lv-text"></div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(ov);
    var st = document.createElement('style');
    st.textContent = '.lv-overlay{position:fixed;inset:0;z-index:9999;background:rgba(15,28,25,.92);display:flex;align-items:center;justify-content:center;padding:24px}.lv-backdrop{position:absolute;inset:0}.lv-sheet{position:relative;background:#16241f;border:1px solid #2a3a33;border-radius:16px;width:min(820px,96vw);max-height:90vh;overflow:auto}.lv-close{position:absolute;top:12px;right:14px;background:#246b50;border:none;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer}.lv-header{padding:20px 24px;border-bottom:1px solid #2a3a33}.lv-header h2{margin:0 0 6px;color:#c5a15b;font-size:20px}.lv-sub{margin:0;color:#b6c4ba;font-size:13px}.lv-body{padding:20px 24px}.lv-row{display:flex;gap:12px;margin-bottom:12px}.lv-row label{display:flex;flex-direction:column;gap:4px;flex:1;color:#b6c4ba;font-size:13px}.lv-row select,.lv-row input[type=range]{background:#1d2e27;color:#e8efe9;border:1px solid #2a3a33;border-radius:6px;padding:6px}.lv-controls{display:flex;gap:8px;margin-bottom:12px}.lv-btn{background:#123c32;color:#fff;border:1px solid #2a3a33;padding:9px 14px;border-radius:6px;cursor:pointer}.lv-btn.primary{background:#246b50;border-color:#246b50}.lv-status{color:#d9a441;font-size:13px;margin-bottom:12px}.lv-textlabel{color:#b6c4ba;font-size:13px;margin:14px 0 6px}.lv-text{background:#1d2e27;border:1px solid #2a3a33;border-radius:8px;padding:12px;color:#e8efe9;font-size:14px;line-height:1.7;white-space:pre-wrap;max-height:260px;overflow:auto}';
    document.head.appendChild(st);
  }

  function currentScript() {
    var unit = document.getElementById('lv-unit').value;
    var mode = document.getElementById('lv-mode').value;
    return mode === 'long' ? longScript(unit) : shortScript(unit);
  }
  function refreshText() {
    currentText = currentScript();
    document.getElementById('lv-text').textContent = currentText;
  }

  window.LocalVoice = {
    version: '1.0.0',
    open: function (unitKey) {
      ensureOverlay();
      var sel = document.getElementById('lv-unit');
      var keys = Object.keys(UNITS);
      sel.innerHTML = keys.map(function (k) { return '<option value="' + k + '"' + (k === unitKey ? ' selected' : '') + '>' + esc(UNITS[k].name) + '</option>'; }).join('');
      document.getElementById('lv-status').textContent = supported() ? '' : 'Thiết bị không hỗ trợ TTS. Bạn vẫn đọc được văn bản bên dưới.';
      refreshText();
      document.getElementById('lv-overlay').style.display = 'flex';
      document.body.style.overflow = 'hidden';
      document.getElementById('lv-unit').onchange = refreshText;
      document.getElementById('lv-mode').onchange = refreshText;
      document.getElementById('lv-play').onclick = function () {
        if (!supported()) { document.getElementById('lv-status').textContent = 'Không hỗ trợ TTS — vui lòng đọc văn bản.'; return; }
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(currentText);
        u.lang = 'vi-VN';
        u.rate = parseFloat(document.getElementById('lv-rate').value) || 1;
        u.volume = parseFloat(document.getElementById('lv-vol').value) || 1;
        u.onend = function () { document.getElementById('lv-status').textContent = 'Đã phát xong.'; };
        currentUtter = u;
        window.speechSynthesis.speak(u);
        document.getElementById('lv-status').textContent = 'Đang phát...';
      };
      document.getElementById('lv-pause').onclick = function () {
        if (!supported()) return;
        if (window.speechSynthesis.paused) { window.speechSynthesis.resume(); document.getElementById('lv-status').textContent = 'Đang phát...'; }
        else { window.speechSynthesis.pause(); document.getElementById('lv-status').textContent = 'Đã tạm dừng.'; }
      };
      document.getElementById('lv-stop').onclick = function () { if (supported()) { window.speechSynthesis.cancel(); document.getElementById('lv-status').textContent = 'Đã dừng.'; } };
    },
    close: function () {
      if (supported()) window.speechSynthesis.cancel();
      var ov = document.getElementById('lv-overlay'); if (ov) { ov.style.display = 'none'; document.body.style.overflow = ''; }
    }
  };
})();
