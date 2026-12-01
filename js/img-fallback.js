/* Thay ảnh lỗi bằng ảnh dự phòng để không hiện icon vỡ. */
(function () {
  'use strict';
  var FALLBACK = 'img/photo-fallback.svg';
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img || img.tagName !== 'IMG') return;
    if (img.dataset.fallback === '1') return;
    img.dataset.fallback = '1';
    img.classList.add('img-fallback');
    img.src = FALLBACK;
  }, true);
})();
