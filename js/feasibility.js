/* ==========================================================================
   My VIETNAM 3.0 — Journey Feasibility Engine (D2)
   Kiểm tra lịch trình bằng quy tắc xác định; KHÔNG giả lập giao thông thời gian thực.
   ========================================================================== */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function km(a, b) {
    if (!a || !b || typeof a.lat !== 'number' || typeof b.lat !== 'number') return null;
    const R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s));
  }
  function check(items, opts) {
    items = Array.isArray(items) ? items.filter(Boolean) : [];
    opts = opts || {};
    const warnings = [];
    const maxStops = opts.maxStops || 6;
    const maxMinutes = opts.maxMinutes || 600;
    const maxKm = opts.maxKm || 120;
    if (items.length > maxStops) warnings.push({ level: 'warn', text: `${items.length} điểm trong một ngày là khá dày; nên rút còn ${maxStops} điểm hoặc chia 2 ngày.` });
    let totalMin = 0, unknownDuration = 0, unknownCoord = 0, totalKm = 0;
    items.forEach((it, i) => {
      if (Number.isFinite(it.durationMinutes)) totalMin += it.durationMinutes; else unknownDuration++;
      if (!it.coordinates || it.coordinates.lat == null) unknownCoord++;
      if (it.verified === false) warnings.push({ level: 'info', text: `“${it.name}”: dữ liệu chưa xác minh, giờ mở cửa/giá có thể thay đổi.` });
      if (i > 0) {
        const d = km(items[i - 1].coordinates, it.coordinates);
        if (d != null) { totalKm += d; if (d > maxKm) warnings.push({ level: 'warn', text: `Chặng ${items[i - 1].name} → ${it.name} khoảng ${Math.round(d)} km đường chim bay; cần kiểm tra thời gian di chuyển thực tế.` }); }
      }
    });
    if (totalMin > maxMinutes) warnings.push({ level: 'warn', text: `Tổng thời lượng tham quan ước tính ${Math.round(totalMin / 60)} giờ, vượt ngưỡng ${Math.round(maxMinutes / 60)} giờ/ngày.` });
    if (unknownDuration) warnings.push({ level: 'info', text: `${unknownDuration} điểm chưa có thời lượng tham quan — không thể kiểm tra chính xác độ dày lịch trình.` });
    if (unknownCoord) warnings.push({ level: 'info', text: `${unknownCoord} điểm thiếu tọa độ — không thể tính khoảng cách.` });
    if (!items.length) warnings.push({ level: 'info', text: 'Chưa có điểm nào để kiểm tra.' });
    const ok = !warnings.some((w) => w.level === 'warn');
    return { ok, items: items.length, totalMinutes: totalMin, totalKm, warnings };
  }
  function toHtml(result) {
    if (!result) return '';
    const cls = result.ok ? 'ok' : 'warn';
    return `<div class="feas feas--${cls}">
      <b>${result.ok ? 'Lịch trình không có cảnh báo lớn' : 'Lịch trình cần điều chỉnh'}</b>
      <span>${result.items} điểm · ${result.totalMinutes ? '~' + Math.round(result.totalMinutes / 60 * 10) / 10 + ' giờ tham quan · ' : ''}${result.totalKm ? '~' + Math.round(result.totalKm) + ' km đường chim bay' : 'chưa đủ tọa độ để tính km'}</span>
      <ul>${result.warnings.map((w) => `<li class="${esc(w.level)}">${esc(w.text)}</li>`).join('')}</ul>
      <small>Đây là kiểm tra bằng quy tắc, không phải dữ liệu giao thông thời gian thực.</small>
    </div>`;
  }
  window.Feasibility = { check, toHtml };
})();
