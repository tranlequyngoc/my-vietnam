(function () {
  'use strict';
  // PWA / Offline Explorer (K1): đăng ký service worker, trạng thái online/offline,
  // cài đặt PWA và tải gói nội dung (cache ảnh của đơn vị) có thông báo dung lượng.
  const CACHE_NAME = 'myvietnam-v2-20261128';
  const PKG_STORE = 'myvietnam.v2.offlinePackages';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]); }); }
  function readMeta() { try { return JSON.parse(localStorage.getItem(PKG_STORE) || '[]'); } catch (e) { return []; } }
  function saveMeta(list) { localStorage.setItem(PKG_STORE, JSON.stringify(list)); }

  // Đăng ký service worker (chỉ khi có hỗ trợ và không phải file://).
  function registerSW() {
    if (!('serviceWorker' in navigator)) return Promise.resolve(null);
    if (location.protocol === 'file:') return Promise.resolve(null);
    return navigator.serviceWorker.register('./service-worker.js?v=2').catch(function () { return null; });
  }

  function ensureOverlay() {
    if (document.getElementById('pwa-overlay')) return;
    var ov = document.createElement('div');
    ov.id = 'pwa-overlay';
    ov.className = 'pwa-overlay';
    ov.innerHTML =
      '<div class="pwa-backdrop" onclick="window.PWA.close()"></div>' +
      '<div class="pwa-sheet" role="dialog" aria-modal="true" aria-label="Offline Explorer">' +
      '  <button class="pwa-close" onclick="window.PWA.close()">Đóng</button>' +
      '  <div class="pwa-header"><h2>Offline Explorer / PWA</h2><p class="pwa-sub">Cài ứng dụng và tải gói nội dung để xem khi mất mạng. Dung lượng ước tính hiển thị trước khi tải.</p></div>' +
      '  <div class="pwa-body">' +
      '    <div id="pwa-status" class="pwa-status"></div>' +
      '    <div class="pwa-row"><button id="pwa-install" class="pwa-btn primary">Cài ứng dụng</button><button id="pwa-refresh" class="pwa-btn">Làm mới trạng thái</button></div>' +
      '    <div class="pwa-row"><label>Chọn đơn vị để tải gói <select id="pwa-unit"></select></label></div>' +
      '    <div id="pwa-size" class="pwa-size"></div>' +
      '    <div class="pwa-row"><button id="pwa-download" class="pwa-btn primary">Tải gói</button><button id="pwa-clearpkg" class="pwa-btn danger">Xóa các gói đã tải</button></div>' +
      '    <div id="pwa-packages" class="pwa-packages"></div>' +
      '  </div>' +
      '</div>';
    document.body.appendChild(ov);
    var st = document.createElement('style');
    st.textContent = '.pwa-overlay{position:fixed;inset:0;z-index:9999;background:rgba(15,28,25,.92);display:flex;align-items:center;justify-content:center;padding:24px}.pwa-backdrop{position:absolute;inset:0}.pwa-sheet{position:relative;background:#16241f;border:1px solid #2a3a33;border-radius:16px;width:min(760px,96vw);max-height:90vh;overflow:auto}.pwa-close{position:absolute;top:12px;right:14px;background:#246b50;border:none;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer}.pwa-header{padding:20px 24px;border-bottom:1px solid #2a3a33}.pwa-header h2{margin:0 0 6px;color:#c5a15b;font-size:20px}.pwa-sub{margin:0;color:#b6c4ba;font-size:13px}.pwa-body{padding:20px 24px}.pwa-status{color:#d9a441;font-size:13px;margin-bottom:14px}.pwa-row{display:flex;gap:10px;align-items:flex-end;margin-bottom:12px;flex-wrap:wrap}.pwa-row label{display:flex;flex-direction:column;gap:4px;color:#b6c4ba;font-size:13px}.pwa-row select{background:#1d2e27;color:#e8efe9;border:1px solid #2a3a33;border-radius:6px;padding:8px 10px}.pwa-btn{background:#123c32;color:#fff;border:1px solid #2a3a33;padding:9px 14px;border-radius:6px;cursor:pointer}.pwa-btn.primary{background:#246b50;border-color:#246b50}.pwa-btn.danger{background:#c85a5a;border-color:#c85a5a}.pwa-size{color:#7d8e82;font-size:12px;margin-bottom:12px}.pwa-packages{color:#b6c4ba;font-size:13px;line-height:1.7}';
    document.head.appendChild(st);
  }

  function renderStatus() {
    var online = navigator.onLine;
    var el = document.getElementById('pwa-status');
    if (el) el.textContent = (online ? '🟢 Đang online' : '🔴 Đang offline') + ' · Phiên bản cache: myvietnam-v2-20261128' + (('serviceWorker' in navigator) ? ' · Service Worker: ' + (navigator.serviceWorker.controller ? 'đã kích hoạt' : 'chưa kích hoạt') : ' · Không hỗ trợ SW');
  }
  function renderPackages() {
    var meta = readMeta();
    var el = document.getElementById('pwa-packages');
    if (!el) return;
    if (!meta.length) { el.innerHTML = 'Chưa tải gói nào.'; return; }
    el.innerHTML = '<b>Gói đã tải:</b><br>' + meta.map(function (m) {
      return '• ' + esc(m.name) + ' — ' + esc(m.files) + ' tệp, ~' + esc(m.sizeMb) + ' MB, ngày ' + esc(m.date) + ' (phiên bản ' + esc(m.version) + ')';
    }).join('<br>');
  }
  function unitPhotoUrls(unitId) {
    var P = window.Photos;
    if (!P) return [];
    var list = [];
    try { list = (P.unitPhotos && P.unitPhotos(unitId)) || []; } catch (e) { list = []; }
    return list.map(function (p) { return p.img; }).filter(Boolean);
  }
  function estimateSize(unitId) {
    var urls = unitPhotoUrls(unitId);
    return { count: urls.length, sizeMb: (urls.length * 0.12).toFixed(1), urls: urls };
  }

  window.PWA = {
    version: '1.0.0',
    init: function () { registerSW(); },
    open: function () {
      ensureOverlay();
      var sel = document.getElementById('pwa-unit');
      var units = (window.App && window.App.UNITS) || {};
      sel.innerHTML = Object.keys(units).map(function (k) { return '<option value="' + k + '">' + esc(units[k].name) + '</option>'; }).join('');
      renderStatus(); renderPackages();
      sel.onchange = function () { var e = estimateSize(sel.value); document.getElementById('pwa-size').textContent = 'Gói ước tính: ' + e.count + ' ảnh, ~' + e.sizeMb + ' MB. (Dung lượng ước tính trước khi tải.)'; };
      sel.onchange();
      document.getElementById('pwa-refresh').onclick = renderStatus;
      document.getElementById('pwa-download').onclick = function () {
        var unitId = sel.value; var e = estimateSize(unitId);
        if (!('caches' in window)) { alert('Trình duyệt không hỗ trợ tải gói offline.'); return; }
        caches.open(CACHE_NAME).then(function (cache) {
          return cache.addAll(e.urls).then(function () {
            var meta = readMeta();
            var units = window.App.UNITS;
            meta.push({ unitId: unitId, name: units[unitId] ? units[unitId].name : unitId, files: e.count, sizeMb: e.sizeMb, date: new Date().toISOString().slice(0, 10), version: '20261128' });
            saveMeta(meta); renderPackages();
            alert('Đã tải gói ' + (units[unitId] ? units[unitId].name : unitId) + ' (~' + e.sizeMb + ' MB).');
          }).catch(function () { alert('Không tải được gói. Kiểm tra kết nối.'); });
        });
      };
      document.getElementById('pwa-clearpkg').onclick = function () { saveMeta([]); renderPackages(); };
      document.getElementById('pwa-overlay').style.display = 'flex';
      document.body.style.overflow = 'hidden';
    },
    close: function () { var ov = document.getElementById('pwa-overlay'); if (ov) { ov.style.display = 'none'; document.body.style.overflow = ''; } }
  };

  // Tự đăng ký SW khi load
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    window.addEventListener('load', function () { registerSW(); });
  }
})();
