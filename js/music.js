/* ==========================================================================
   My VIETNAM — music.js
   Nhạc nền theo miền: vào trang phát "Hello Vietnam", bấm khám phá một miền
   thì đổi sang bài của miền đó (Bắc / Trung / Nam). Có crossfade, thanh nhạc
   nổi (đĩa than quay), ghi nhớ âm lượng + trạng thái bật/tắt.

   Trình duyệt chặn autoplay: nếu bị chặn, thanh nhạc sẽ mời "Bật nhạc nền"
   và phát ngay ở lần chạm/click/bấm phím đầu tiên.
   ========================================================================== */
(function () {
  'use strict';

  const TRACKS = {
    hello: {
      key: 'hello', region: null,
      title: 'Hello Vietnam', artist: 'Phạm Quỳnh Anh · nhạc mở màn',
      file: 'hello-vietnam.mp3',
      badge: 'Chào Việt Nam', ico: '🇻🇳'
    },
    bac: {
      key: 'bac', region: 'bac',
      title: 'Nhạc miền Bắc', artist: 'Núi rừng & đồng bằng Bắc Bộ',
      file: 'nhac-mien-bac.mp3', badge: 'Miền Bắc', ico: '🏔'
    },
    trung: {
      key: 'trung', region: 'trung',
      title: 'Nhạc miền Trung', artist: 'Di sản & biển xanh miền Trung',
      file: 'nhac-mien-trung.mp3', badge: 'Miền Trung', ico: '🌊'
    },
    nam: {
      key: 'nam', region: 'nam',
      title: 'Nhạc miền Nam', artist: 'Sông nước & phố thị phương Nam',
      file: 'nhac-mien-nam.mp3', badge: 'Miền Nam', ico: '🌴'
    }
  };
  const byRegion = (r) => TRACKS[r] || null;
  const UNIT_LIBRARY = {};   // unitId → danh sách bài admin thêm

  function dynamicKey(unitId, id) { return 'unit:' + unitId + ':' + id; }
  function loadLibrary() {
    return fetch('/api/music', { cache: 'no-store' })
      .then((r) => r.ok ? r.json() : null)
      .then((j) => {
        if (!j || !j.units) return;
        Object.keys(TRACKS).forEach((k) => { if (k.indexOf('unit:') === 0) delete TRACKS[k]; });
        Object.keys(UNIT_LIBRARY).forEach((k) => delete UNIT_LIBRARY[k]);
        Object.keys(j.units).forEach((unitId) => {
          const list = Array.isArray(j.units[unitId]) ? j.units[unitId] : [];
          if (!list.length) return;
          UNIT_LIBRARY[unitId] = list;
          const u = (window.App && window.App.UNITS && window.App.UNITS[unitId]) || {};
          list.forEach((tr) => {
            if (!tr || !tr.src) return;
            const key = dynamicKey(unitId, tr.id);
            TRACKS[key] = {
              key, region: null, unitId,
              title: tr.title || ('Nhạc ' + (u.name || unitId)),
              artist: tr.artist || 'Nhạc địa phương · admin thêm',
              file: tr.src, badge: u.name || unitId, ico: '🎵'
            };
          });
        });
        // Nếu người dùng đang mở một tỉnh trước khi thư viện tải xong
        if (state.unit && (UNIT_LIBRARY[state.unit] || []).length) setUnit(state.unit);
      })
      .catch(() => {});
  }

  const K = 'myvietnam.music.';
  const store = {
    get(k, f) { try { const v = localStorage.getItem(K + k); return v === null ? f : JSON.parse(v); } catch (e) { return f; } },
    set(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} }
  };

  /* Hai thẻ audio để crossfade qua lại */
  let A = null, B = null;
  let cur = null;              // thẻ đang phát
  let curKey = null;           // khoá bài đang phát
  const fades = new WeakMap(); // timer fade riêng cho từng thẻ (tránh hủy lẫn nhau)
  let unlocked = false;        // trình duyệt đã cho phát tiếng
  let want = null;             // bài đang mong muốn (chờ người dùng chạm)
  let ducked = false;
  let loadError = null;         // { key, file } khi file nhạc không tải được

  const state = {
    /* Nhạc nền chỉ để lót; giữ mức nhỏ (tối đa 35%) và không hiện thanh điều khiển. */
    volume: Math.max(0, Math.min(0.35, Number(store.get('volume', 0.3)) || 0.3)),
    muted: store.get('muted', false),
    enabled: store.get('enabled', true),
    playing: false,
    userOff: store.get('enabled', true) === false,
    region: null,
    unit: null
  };

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const targetVol = () => (state.muted || !state.enabled ? 0 : clamp01(state.volume) * (ducked ? 0.3 : 1));

  function makeEl() {
    const a = document.createElement('audio');
    a.loop = true;
    a.preload = 'auto';
    a.setAttribute('playsinline', '');
    a.style.display = 'none';
    /* KHÔNG đặt crossOrigin: file nhạc nằm ngay trong thư mục dự án. Đặt
       crossOrigin='anonymous' sẽ biến mỗi lần tải mp3 thành request CORS,
       và trình duyệt chặn luôn khi mở trang bằng file:// (origin "null")
       hoặc khi server tĩnh không gửi header Access-Control-Allow-Origin. */
    a.addEventListener('error', onMediaError);
    document.body.appendChild(a);
    return a;
  }

  /* File nhạc thiếu / hỏng / bị chặn → báo rõ thay vì "đang phát" mà im tiếng */
  function onMediaError() {
    const el = this;
    const src = el.getAttribute('src');
    if (!src) return;
    const key = want || curKey;
    const t = key ? TRACKS[key] : null;
    if (!t || src !== encodeURI(t.file)) return;   // lỗi của thẻ đã bỏ → kệ
    loadError = { key, file: t.file };
    if (el === cur) state.playing = false;
    console.error('[music] không tải được file nhạc:', t.file, el.error && el.error.message);
    render();
  }

  function init() {
    if (A) return;
    A = makeEl(); B = makeEl();
    cur = A;
    buildBar();
    document.querySelectorAll('.js-music-toggle').forEach((btn) => btn.addEventListener('click', function (e) { e.preventDefault(); setEnabled(!state.enabled); }));
    render();
    bindUnlock();
  }

  /* --------------------------------------------------------------- phát nhạc */
  function load(el, key) {
    const t = TRACKS[key];
    if (!t) return;
    const src = encodeURI(t.file);
    if (el.getAttribute('src') !== src) {
      el.setAttribute('src', src);
      el.load();
    }
  }

  function fadeTo(el, vol, ms, done) {
    const prev = fades.get(el);
    if (prev) clearInterval(prev);
    const step = 40;
    const from = el.volume;
    const t0 = performance.now();
    const timer = setInterval(() => {
      const t = Math.min(1, (performance.now() - t0) / ms);
      el.volume = clamp01(from + (vol - from) * t);
      if (t >= 1) {
        clearInterval(timer);
        fades.delete(el);
        if (done) done();
      }
    }, step);
    fades.set(el, timer);
  }

  function tryPlay(el) {
    const p = el.play();
    if (p && p.catch) {
      return p.then(() => { unlocked = true; return true; }).catch(() => false);
    }
    return Promise.resolve(true);
  }

  function play(key, opts) {
    init();
    const t = TRACKS[key];
    if (!t) return false;
    want = key;
    loadError = null;
    if (!state.enabled) { render(); return false; }
    if (curKey === key && state.playing) { render(); return true; }

    const next = cur === A ? B : A;      // thẻ còn lại để crossfade
    load(next, key);
    next.volume = 0;
    next.currentTime = 0;
    const applew = tryPlay(next);
    applew.then((ok) => {
      if (loadError && loadError.key === key) {   // file thiếu/hỏng → đã báo ở onMediaError
        state.playing = !!(cur && !cur.paused);   // bài cũ còn phát thì giữ nguyên
        render();
        return;
      }
      if (!ok) {                          // autoplay bị chặn → chờ người dùng
        unlocked = false;
        render();
        bindUnlock();
        fire('blocked', { key });
        return;
      }
      unlocked = true;
      const old = cur;
      cur = next; curKey = key; state.playing = true;
      fadeTo(next, targetVol(), 900);
      if (old && old !== next && !old.paused) fadeTo(old, 0, 900, () => { try { old.pause(); } catch (e) {} });
      render();
      fire('change', { key, track: t, opts: opts || {} });
      bindUnlock();
    });
    return true;
  }

  function pause() {
    if (!cur) return;
    state.playing = false;
    fadeTo(cur, 0, 420, () => { try { cur.pause(); } catch (e) {} });
    render();
    fire('pause', { key: curKey });
  }

  function resume() {
    if (!curKey) return play('hello');
    if (!cur) return;
    loadError = null;
    load(cur, curKey);
    tryPlay(cur).then((ok) => {
      if (loadError) { state.playing = false; render(); return; }
      if (!ok) { unlocked = false; render(); bindUnlock(); return; }
      unlocked = true; state.playing = true;
      fadeTo(cur, targetVol(), 600);
      render();
    });
  }

  function toggle() { setEnabled(!state.enabled); }

  function setRegion(region) {
    const t = byRegion(region);
    if (!t) return;
    state.unit = null;
    /* Nếu người dùng đã bấm nút Tắt nhạc, tôn trọng lựa chọn đó. */
    if (state.userOff) { render(); return; }
    /* Chọn miền = ý định nghe nhạc miền đó: tự bật lại nếu chưa tắt hẳn. */
    state.enabled = true;
    store.set('enabled', true);
    if (state.muted) { state.muted = false; store.set('muted', false); }
    if (state.volume < 0.05) { state.volume = 0.3; store.set('volume', state.volume); }
    state.region = region;
    play(t.key, { region });
  }

  /* Phát nhạc riêng của tỉnh nếu admin đã thêm; nếu không có → nhạc nền mở màn.
     Nhạc miền đang phát sẽ được crossfade tắt khi bài tỉnh bắt đầu. */
  function setUnit(unitId) {
    init();
    state.unit = unitId || null;
    if (!unitId) { clearUnit(); return false; }
    if (state.userOff) { render(); return false; }
    const list = UNIT_LIBRARY[unitId] || [];
    state.enabled = true;
    store.set('enabled', true);
    if (state.muted) { state.muted = false; store.set('muted', false); }
    if (!list.length) {
      play('hello', { unit: unitId });
      return false;
    }
    const tr = TRACKS[dynamicKey(unitId, list[0].id)];
    if (!tr) { play('hello', { unit: unitId }); return false; }
    play(tr.key, { unit: unitId });
    return true;
  }

  function clearUnit() {
    state.unit = null;
    if (state.userOff) { render(); return; }
    if (state.region) {
      const t = byRegion(state.region);
      if (t) { play(t.key, { region: state.region }); return; }
    }
    play('hello');
  }

  function setEnabled(on) {
    on = !!on;
    state.enabled = on;
    state.userOff = !on;
    store.set('enabled', on);
    if (!on) { pause(); return; }
    if (!state.playing) resume(); else fadeTo(cur, targetVol(), 300);
    render();
  }

  function duck(on) {
    init();
    ducked = !!on;
    if (cur && state.playing) fadeTo(cur, targetVol(), 500);
  }

  /* --------------------------------------------------- mở khoá autoplay */
  function bindUnlock() {
    if (unlocked) return;
    ['pointerdown', 'keydown', 'touchstart'].forEach((ev) =>
      window.addEventListener(ev, onGesture, { once: true, passive: true }));
    ['pointerup', 'keyup', 'touchend'].forEach((ev) =>
      window.addEventListener(ev, onGesture, { once: true, passive: true }));
  }

  function onGesture() {
    if (unlocked || state.userOff) return;
    const key = want || 'hello';
    const el = cur || A;
    if (!el) return;
    loadError = null;
    load(el, key);
    tryPlay(el).then((ok) => {
      if (loadError) { state.playing = false; render(); return; }
      if (!ok) { bindUnlock(); return; }
      unlocked = true;
      curKey = key; cur = el; state.playing = true; state.enabled = true;
      store.set('enabled', true);
      el.volume = 0;
      fadeTo(el, targetVol(), 1000);
      render();
      fire('unlocked', { key });
    });
  }

  /* ------------------------------------------------------------- thanh nhạc */
  let bar = null, refs = {};

  function render() {
    if (!bar) return;
    const t = (curKey && TRACKS[curKey]) ? TRACKS[curKey] : TRACKS.hello;
    const bad = loadError && TRACKS[loadError.key];   // bài vừa không tải được
    refs.title.textContent = t.title;
    refs.artist.textContent = bad
      ? 'Không tải được · ' + bad.badge
      : (state.playing ? 'Đang phát · ' + t.artist : 'Nhạc nền · ' + t.badge);
    refs.ico.textContent = t.ico || '🎵';
    bar.classList.toggle('is-playing', !!state.playing);
    bar.classList.toggle('is-muted', !!state.muted || !state.enabled);
    bar.classList.toggle('is-error', !!loadError);
    bar.classList.toggle('is-blocked', !unlocked && state.enabled && !loadError);
    refs.play.innerHTML = state.playing ? '❚❚' : '▶';
    refs.play.title = state.playing ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền';
    refs.play.setAttribute('aria-label', refs.play.title);
    refs.mute.textContent = (state.muted || !state.enabled) ? '🔇' : '🔊';
    refs.mute.title = (state.muted || !state.enabled) ? 'Bật tiếng' : 'Tắt tiếng';
    refs.vol.value = String(Math.round(state.volume * 100));
    document.querySelectorAll('.js-music-toggle').forEach((toggleBtn) => {
      const label = toggleBtn.querySelector('.nav-label');
      if (label) label.textContent = state.enabled ? 'Nhạc bật' : 'Nhạc tắt';
      toggleBtn.classList.toggle('is-off', !state.enabled);
      toggleBtn.setAttribute('aria-label', state.enabled ? 'Tắt nhạc nền' : 'Bật nhạc nền');
    });
    if (loadError) refs.hint.textContent = 'Không tải được file nhạc';
    else if (!unlocked && state.enabled) refs.hint.textContent = 'Chạm để bật nhạc nền';
    else if (!state.enabled) refs.hint.textContent = 'Nhạc nền đang tắt';
    else refs.hint.textContent = t.badge;
  }

  function buildBar() {
    bar = document.createElement('div');
    bar.className = 'musicbar';
    bar.hidden = true;   // thanh nhạc đã được ẩn theo yêu cầu; nhạc vẫn chạy nền
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Nhạc nền theo miền');
    bar.innerHTML = `
      <button class="mb-disc" type="button" aria-label="Nhạc nền theo miền">
        <span class="mb-ico">🎵</span>
        <span class="mb-eq"><i></i><i></i><i></i><i></i></span>
      </button>
      <span class="mb-text">
        <strong class="mb-title">Hello Vietnam</strong>
        <small class="mb-artist">Nhạc nền</small>
      </span>
      <span class="mb-hint">Chạm để bật nhạc nền</span>
      <span class="mb-ctrl">
        <button class="mb-btn mb-play" type="button" aria-label="Phát nhạc nền">▶</button>
        <button class="mb-btn mb-mute" type="button" aria-label="Tắt tiếng">🔊</button>
        <input class="mb-vol" type="range" min="0" max="100" step="1" aria-label="Âm lượng nhạc nền">
      </span>`;
    document.body.appendChild(bar);
    refs = {
      ico: bar.querySelector('.mb-ico'), title: bar.querySelector('.mb-title'),
      artist: bar.querySelector('.mb-artist'), hint: bar.querySelector('.mb-hint'),
      play: bar.querySelector('.mb-play'), mute: bar.querySelector('.mb-mute'),
      vol: bar.querySelector('.mb-vol')
    };

    bar.querySelector('.mb-disc').addEventListener('click', () => {
      if (!unlocked) { onGesture(); return; }
      toggle();
    });
    refs.play.addEventListener('click', (e) => { e.stopPropagation(); if (!unlocked) onGesture(); else toggle(); });
    refs.mute.addEventListener('click', (e) => {
      e.stopPropagation();
      state.muted = !state.muted; store.set('muted', state.muted);
      if (!state.muted) { state.enabled = true; store.set('enabled', true); if (!state.playing) resume(); }
      if (cur && state.playing) fadeTo(cur, targetVol(), 300);
      render();
    });
    refs.vol.addEventListener('input', () => {
      state.volume = clamp01(+refs.vol.value / 100);
      store.set('volume', state.volume);
      state.muted = state.volume === 0;
      if (cur && state.playing) cur.volume = targetVol();
      render();
    });
    render();
  }

  /* Cho các module khác biết khi nhạc đổi bài */
  const subs = {};
  const fire = (ev, p) => (subs[ev] || []).forEach((f) => { try { f(p); } catch (e) {} });

  window.Music = {
    TRACKS, state,
    play, pause, resume, toggle, setEnabled, setRegion, setUnit, clearUnit, duck,
    reloadLibrary: loadLibrary,
    /** Phát nhạc mở màn (được gọi ngay khi tải trang) */
    start() {
      init();
      if (!state.enabled) { render(); return; }
      play('hello');
    },
    regionOf: (r) => byRegion(r),
    on(ev, fn) { (subs[ev] = subs[ev] || []).push(fn); },
    get current() { return curKey; },
    get playing() { return state.playing; },
    get unlocked() { return unlocked; }
  };

  function boot() {
    try {
      init();
      loadLibrary();
      window.Music.start();
    } catch (e) {
      /* nhạc nền không được phép chặn phần còn lại của trang */
      console.error('[music]', e);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
