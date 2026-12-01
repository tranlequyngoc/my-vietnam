/* ==========================================================================
   My VIETNAM — Home 2026 interactions
   - Tiến độ khám phá thật (đơn vị đã mở / đã đến), không dùng số liệu giả.
   - Thanh công cụ phải: Top · Plan · Explore · AI · More.
   - Nút đóng thẻ ảnh nổi trên bản đồ.
   ========================================================================== */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const TOTAL = 34;

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem('myvietnam.v2.' + key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }

  function exploredCount() {
    const seen = {};
    const viewed = read('viewed', {});
    if (viewed && typeof viewed === 'object') {
      Object.keys(viewed).forEach((k) => { if (Array.isArray(viewed[k]) && viewed[k].length) seen[k] = 1; });
    }
    const stamps = read('stamps', []);
    if (Array.isArray(stamps)) stamps.forEach((k) => { seen[k] = 1; });
    return Object.keys(seen).length;
  }

  function updateProgress() {
    const n = Math.min(TOTAL, exploredCount());
    const pct = Math.round((n / TOTAL) * 100);
    const bar = $('#heroProgressBar');
    const pctEl = $('#heroProgressPct');
    const note = $('#heroProgressNote');
    if (bar) {
      bar.style.width = Math.max(4, pct) + '%';
      const wrap = bar.closest('.hero-progress');
      if (wrap) wrap.setAttribute('aria-label', 'Tiến độ khám phá ' + pct + '%');
    }
    if (pctEl) pctEl.textContent = pct + '%';
    if (note) {
      note.textContent = n
        ? n + '/' + TOTAL + ' đơn vị đã mở · tiếp tục hành trình.'
        : '6 câu hỏi · cá nhân hoá hành trình.';
    }
  }

  updateProgress();
  setInterval(updateProgress, 4000);
  document.addEventListener('click', () => setTimeout(updateProgress, 600), true);
  if (window.App && window.App.on) window.App.on('dest-open', updateProgress);
})();
