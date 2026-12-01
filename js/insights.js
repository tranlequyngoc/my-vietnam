/* ==========================================================================
   My VIETNAM 3.0 — Tourism Insight (E3, local-first)
   Chỉ ghi loại tương tác và thời điểm; KHÔNG ghi nội dung tìm kiếm, vị trí,
   tên hay dữ liệu cá nhân. Lưu tối đa 800 sự kiện trong localStorage.
   ========================================================================== */
(function () {
  'use strict';
  const KEY = 'myvietnam.insights';
  const MAX = 800;
  function read() {
    try { const a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; }
    catch (e) { return []; }
  }
  function write(a) { try { localStorage.setItem(KEY, JSON.stringify(a.slice(-MAX))); } catch (e) {} }
  function track(type, meta) {
    if (!type) return;
    const a = read();
    a.push({ t: Date.now(), type: String(type).slice(0, 40), meta: meta ? String(meta).slice(0, 40) : '' });
    write(a);
  }
  function summary() {
    const a = read();
    const byType = {}, byDay = {};
    a.forEach((e) => {
      byType[e.type] = (byType[e.type] || 0) + 1;
      const d = new Date(e.t).toISOString().slice(0, 10);
      byDay[d] = (byDay[d] || 0) + 1;
    });
    return { total: a.length, byType, byDay, first: a.length ? a[0].t : null, last: a.length ? a[a.length - 1].t : null };
  }
  function clear() { localStorage.removeItem(KEY); }

  function bind() {
    document.addEventListener('click', (e) => {
      const t = e.target.closest('[data-action], [data-rich-guide], [data-rg-record], [data-post-id], [data-uid]');
      if (!t) return;
      if (t.dataset.action) track('action:' + t.dataset.action);
      else if (t.dataset.richGuide) track('guide:open', t.dataset.richGuide);
      else if (t.dataset.rgRecord) track('guide:record');
      else if (t.dataset.postId) track('post:open');
    }, true);
    const si = document.getElementById('searchInput');
    if (si) si.addEventListener('change', () => { if (si.value.trim()) track('search:submit'); });
    window.addEventListener('myvietnam:contribute', () => track('contribute:submit'));
    window.addEventListener('myvietnam:itinerary', () => track('itinerary:create'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind);
  else bind();
  window.Insights = { track, summary, clear };
})();
