/* ==========================================================================
   My VIETNAM — intro video
   - Lần đầu mỗi phiên: phát hết video như màn mở đầu (che nội dung).
   - Khi video kết thúc: đưa video xuống làm nền (loop, mờ nhẹ) và hiện website.
   - Lần sau trong cùng phiên: video làm nền ngay, không chặn nội dung.
   - Admin có thể thay video nền qua CMS; video tải từ /api/site/background.
   - Tôn trọng prefers-reduced-motion / Save-Data; lỗi video → ảnh nền.
   ========================================================================== */
(function () {
  'use strict';
  const KEY = 'myvietnam.intro.seen';
  const video = document.getElementById('introVideo');
  if (!video) return;

  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = navigator.connection && navigator.connection.saveData;
  let seen = false;
  try { seen = sessionStorage.getItem(KEY) === '1'; } catch (e) {}
  let done = false;
  let started = !video.paused || video.currentTime > 0;
  let bgTimer = null;
  let customSrc = false;

  function unlock() {
    document.body.classList.remove('intro-playing');
  }
  function background() {
    video.classList.remove('is-done');
    video.classList.add('is-background');
    try { video.currentTime = 0; } catch (e) {}
    video.loop = true;
    video.muted = true;
    const ensure = function () {
      if (document.hidden || !video.paused || !video.classList.contains('is-background')) return;
      const p = video.play();
      if (p && p.catch) p.catch(function () {});
    };
    ensure();
    if (bgTimer) clearInterval(bgTimer);
    bgTimer = setInterval(ensure, 1500);
  }
  function fail() {
    if (done) return;
    // Video admin lỗi → quay về video mặc định trước khi bỏ hẳn.
    if (customSrc) {
      customSrc = false;
      try { video.src = 'video/hero-intro.mp4'; video.load(); } catch (e) {}
      const p = video.play();
      if (p && p.catch) p.catch(function () {});
      return;
    }
    done = true;
    if (bgTimer) clearInterval(bgTimer);
    unlock();
    if (video.parentNode) video.parentNode.removeChild(video);
    if (window.console && console.info) console.info('[intro] video lỗi — dùng ảnh nền.');
  }
  function finish() {
    if (done) return;
    done = true;
    try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
    unlock();
    background();
  }
  function nearEnd() {
    if (done) return false;
    const d = video.duration;
    return isFinite(d) && d > 0 && video.currentTime >= d - 0.25;
  }

  function boot() {
    if (reduce || saveData) { fail(); return; }
    if (seen) { background(); return; }

    document.body.classList.add('intro-playing');
    video.addEventListener('playing', function () { started = true; });
    video.addEventListener('ended', finish);
    video.addEventListener('error', fail);
    // Một số trình duyệt không bắn 'ended' khi seek gần cuối hoặc khi tab bị ẩn:
    // theo dõi thêm timeupdate + nhịp 250ms để chuyển nền chắc chắn.
    video.addEventListener('timeupdate', function () { if (nearEnd()) finish(); });
    const watchdog = setInterval(function () {
      if (done) { clearInterval(watchdog); return; }
      if (video.ended || nearEnd()) { finish(); return; }
      const d = video.duration;
      if (started && video.paused && !video.seeking && !document.hidden) {
        // Bị dừng sát cuối (seek/decoder) coi như đã hết; dừng giữa chừng thì phát tiếp.
        if (isFinite(d) && d > 0 && video.currentTime >= d - 0.9) finish();
        else video.play().catch(function () {});
      }
    }, 250);
    // Video dài; nếu bị treo quá 2 phút thì bỏ qua để website còn dùng được.
    setTimeout(function () { if (!done) fail(); }, 120000);

    // Tab bị ẩn có thể làm video tạm dừng — tiếp tục khi quay lại (kể cả video nền).
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && video.paused) {
        const p = video.play();
        if (p && p.catch) p.catch(function () {});
      }
    });

    const p = video.play();
    if (p && p.catch) p.catch(function () {
      // Autoplay bị chặn: chờ thao tác đầu tiên của người dùng để phát tiếp.
      const resume = function () {
        document.removeEventListener('pointerdown', resume, true);
        document.removeEventListener('keydown', resume, true);
        if (done) return;
        const q = video.play();
        if (q && q.catch) q.catch(fail);
      };
      document.addEventListener('pointerdown', resume, true);
      document.addEventListener('keydown', resume, true);
      // Không để nội dung bị khóa quá lâu nếu người dùng không tương tác.
      setTimeout(function () { if (!done && !started) fail(); }, 8000);
    });
  }

  /* Video admin có thể đổi; nếu API không có thì dùng video mặc định. */
  let settled = false;
  function ready() { if (!settled) { settled = true; boot(); } }
  const timer = setTimeout(ready, 1500);
  try {
    fetch('/api/site/background', { cache: 'no-store' })
      .then((r) => r.ok ? r.json() : null)
      .then((j) => {
        if (j && j.src && j.isCustom) {
          customSrc = true;
          video.src = j.src;
          try { video.load(); } catch (e) {}
        }
      })
      .catch(function () {})
      .finally(function () { clearTimeout(timer); ready(); });
  } catch (e) { clearTimeout(timer); ready(); }
})();
