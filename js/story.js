/* ==========================================================================
   My VIETNAM — story.js
   VIETNAM STORY · Bản đồ kể chuyện.

   Bấm một địa phương → mở "chuyến tham quan số" toàn màn hình: ảnh lớn,
   chữ kể chuyện, timeline lịch sử, địa danh liên quan và nút chuyển chương.
   Thuyết minh bằng Web Speech API (giọng tiếng Việt) — tự dừng khi đổi chương
   hoặc thoát. Khi mở story, nhạc nền và âm thanh vùng đất được tạm dừng.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const toast = (m, g) => (window.App && window.App.toast ? window.App.toast(m, g) : null);

  let player = null;   // overlay đang chơi story
  let picker = null;   // overlay chọn đơn vị
  let cur = null;      // { unit, index, mode }
  let ttsOn = false;
  let voice = null;

  /* ------------------------------------------------------------- Web Speech */
  const speechOK = () => 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;

  function pickVoice() {
    if (!speechOK()) return null;
    const vs = window.speechSynthesis.getVoices() || [];
    return vs.find((v) => /^vi([-_]|$)/i.test(v.lang))
      || vs.find((v) => /vietnam/i.test(v.name || ''))
      || null;
  }

  function refreshVoices() {
    voice = pickVoice();
    if (cur && cur.mode === 'chapter' && ttsOn) narrate();
  }

  function stopNarration() {
    if (speechOK()) { try { window.speechSynthesis.cancel(); } catch (e) {} }
    syncTtsBtn();
  }

  function chapterSpeech(ch) {
    return [ch.title + '.', ch.lead].concat(ch.body || []).join(' ');
  }

  function narrate() {
    if (!speechOK()) { toast('Trình duyệt không hỗ trợ đọc tiếng Việt'); return; }
    stopNarration();
    if (!cur || cur.mode !== 'chapter') return;
    const ch = currentStory().chapters[cur.index];
    const u = new SpeechSynthesisUtterance(chapterSpeech(ch));
    u.lang = 'vi-VN';
    u.rate = 0.95;
    u.pitch = 1;
    if (voice) u.voice = voice;
    u.onend = () => syncTtsBtn();
    u.onerror = () => syncTtsBtn();
    window.speechSynthesis.speak(u);
    syncTtsBtn(true);
  }

  function toggleTts() {
    ttsOn = !ttsOn;
    if (!ttsOn) { stopNarration(); return; }
    if (!voice) voice = pickVoice();
    if (!voice) toast('Máy chưa có giọng đọc tiếng Việt — vẫn thử đọc bằng giọng mặc định');
    narrate();
  }

  function syncTtsBtn(forceOn) {
    const b = player && player.querySelector('[data-story-tts]');
    if (!b) return;
    const speaking = speechOK() && (forceOn || window.speechSynthesis.speaking);
    b.classList.toggle('is-on', !!ttsOn);
    b.innerHTML = (ttsOn ? '❚❚' : '🔊') + ' ' + (ttsOn ? 'Dừng thuyết minh' : 'Nghe thuyết minh');
    b.setAttribute('aria-pressed', ttsOn ? 'true' : 'false');
    void speaking;
  }

  /* --------------------------------------------------------------- dựng khung */
  const currentStory = () => (window.STORY && window.STORY[cur.unit]) || null;

  function buildPlayer() {
    if (player) return player;
    player = document.createElement('section');
    player.className = 'story';
    player.id = 'story';
    player.setAttribute('aria-hidden', 'true');
    player.innerHTML = `
      <div class="story-bg" aria-hidden="true"></div>
      <div class="story-veil" aria-hidden="true"></div>
      <header class="story-top">
        <button class="story-close" data-story-close aria-label="Thoát câu chuyện">✕ Thoát</button>
        <div class="story-brand">
          <img class="story-brand-logo" src="img/logo-mark.png" alt="My VIETNAM">
          <span class="story-brand-text">Vietnam Story<small>Bản đồ kể chuyện</small></span>
        </div>
        <div class="story-dots" data-story-dots></div>
      </header>
      <div class="story-scroll">
        <div class="story-content" data-story-content></div>
      </div>
      <footer class="story-foot" data-story-foot>
        <button class="story-prev" data-story-prev>‹ Trước</button>
        <button class="story-tts" data-story-tts aria-pressed="false">🔊 Nghe thuyết minh</button>
        <button class="story-next" data-story-next>Chương tiếp theo ›</button>
      </footer>
      <aside class="story-plate" aria-hidden="true">
        <span>MY VIETNAM</span><i></i><b data-story-plate-no></b><span>HỒ SƠ DI SẢN</span>
      </aside>`;
    document.body.appendChild(player);

    player.querySelectorAll('[data-story-close]').forEach((b) => b.addEventListener('click', close));
    player.querySelector('[data-story-prev]').addEventListener('click', () => step(-1));
    player.querySelector('[data-story-next]').addEventListener('click', () => step(1));
    player.querySelector('[data-story-tts]').addEventListener('click', toggleTts);
    return player;
  }

  function buildPicker() {
    if (picker) return picker;
    picker = document.createElement('section');
    picker.className = 'story-pick';
    picker.id = 'storyPicker';
    picker.setAttribute('aria-hidden', 'true');
    picker.innerHTML = `
      <div class="sp-backdrop" data-sp-close></div>
      <div class="sp-card" role="dialog" aria-modal="true" aria-labelledby="spTitle">
        <header class="sp-head">
          <div>
            <p class="sp-eyebrow">Vietnam Story</p>
            <h2 id="spTitle">Chọn một vùng đất để bắt đầu</h2>
            <p class="sp-sub">34 chuyến tham quan số — mỗi nơi là một câu chuyện năm chương, có thuyết minh.</p>
          </div>
          <button class="sp-x" data-sp-close aria-label="Đóng">✕</button>
        </header>
        <div class="sp-regions" data-sp-regions></div>
      </div>`;
    document.body.appendChild(picker);
    picker.querySelectorAll('[data-sp-close]').forEach((b) => b.addEventListener('click', closePicker));
    picker.addEventListener('click', (e) => {
      const b = e.target.closest('[data-story-unit]');
      if (b) { e.preventDefault(); closePicker(); open(b.dataset.storyUnit); }
    });
    return picker;
  }

  function renderPicker() {
    const groups = { bac: 'Miền Bắc', trung: 'Miền Trung', nam: 'Miền Nam' };
    const box = picker.querySelector('[data-sp-regions]');
    const keys = window.App.allUnitKeys();
    box.innerHTML = Object.keys(groups).map((r) => {
      const list = keys.filter((k) => window.App.UNITS[k].region === r);
      if (!list.length) return '';
      return `<div class="sp-group">
        <p class="block-label">${groups[r]} · ${list.length} đơn vị</p>
        <div class="sp-grid">
          ${list.map((k) => {
            const u = window.App.UNITS[k];
            const shots = window.App.PHOTOS.unitPhotos(k);
            const cover = shots[0] ? `style="--cover:url('${shots[0].img}')"` : '';
            return `<button class="sp-unit ${shots[0] ? 'has-photo' : ''}" data-story-unit="${k}" ${cover}>
              <span class="spu-no">${u.no}</span>
              <span class="spu-name">${esc(u.name)}</span>
              <span class="spu-tags">${esc((u.tags || []).slice(0, 2).join(' · '))}</span>
              <span class="spu-go">Bắt đầu ›</span>
            </button>`;
          }).join('')}
        </div>
      </div>`;
    }).join('');
  }

  /* ------------------------------------------------------------------ render */
  function render() {
    const st = currentStory();
    if (!st) return;
    const plateNo = player.querySelector('[data-story-plate-no]');
    if (plateNo) plateNo.textContent = String(st.no || '').padStart(2, '0');
    const bg = player.querySelector('.story-bg');
    const content = player.querySelector('[data-story-content]');
    const foot = player.querySelector('[data-story-foot]');
    const dots = player.querySelector('[data-story-dots]');

    if (cur.mode === 'cover') {
      const cover = st.chapters[0];
      bg.style.backgroundImage = `url('${cover.img}')`;
      dots.innerHTML = '';
      foot.hidden = true;
      content.innerHTML = `
        <div class="story-cover">
          <p class="story-kicker">${esc(st.no)}/34 · ${esc(window.App.REGION_LABEL[st.region] || 'Việt Nam')}</p>
          <h1>${esc(st.title)}</h1>
          <p class="story-cover-sub">${esc(st.subtitle)}</p>
          <p class="story-cover-lead">${esc(st.chapters[0].lead)}</p>
          <div class="story-cover-meta">
            <span>${st.chapters.length} chương</span>
            <span>Có thuyết minh tiếng Việt</span>
            <span>${esc(st.chapters[0].name || '')}</span>
          </div>
          <p class="story-cover-credit">Ảnh bìa: ${esc(cover.credit || 'Wikimedia Commons')}</p>
          <button class="story-begin" data-story-begin>▶ Bắt đầu hành trình khám phá</button>
        </div>`;
      content.querySelector('[data-story-begin]').addEventListener('click', () => { cur.mode = 'chapter'; cur.index = 0; render(); });
      return;
    }

    const ch = st.chapters[cur.index];
    bg.style.backgroundImage = `url('${ch.img}')`;
    foot.hidden = false;

    dots.innerHTML = st.chapters.map((c, i) =>
      `<button class="story-dot ${i === cur.index ? 'is-on' : ''}" data-story-dot="${i}" title="${esc(c.title)}" aria-label="${esc(c.title)}"></button>`
    ).join('');
    dots.querySelectorAll('[data-story-dot]').forEach((b) => b.addEventListener('click', () => go(+b.dataset.storyDot)));

    const timeline = (ch.timeline || []).length ? `
      <div class="story-timeline">
        <p class="story-block-label">Dòng thời gian</p>
        <ol>
          ${ch.timeline.map((t) => `<li><span class="stl-y">${esc(t.y)}</span><span class="stl-t">${esc(t.t)}</span></li>`).join('')}
        </ol>
      </div>` : '';

    const related = (ch.related || []).length ? `
      <div class="story-related">
        <p class="story-block-label">Địa danh liên quan</p>
        <div class="story-chips">
          ${ch.related.map((r) => `<button class="story-chip" data-story-rel="${esc(r.type)}" data-story-ref="${esc(r.slug || r.unit)}">${esc(r.label)} <span>›</span></button>`).join('')}
        </div>
      </div>` : '';

    content.innerHTML = `
      <article class="story-chapter" data-ch="${cur.index}" data-ch-label="${String(cur.index + 1).padStart(2, '0')}">
        <p class="story-kicker">${esc(ch.kicker)} · ${cur.index + 1}/${st.chapters.length} — ${esc(st.title)}</p>
        <h2>${esc(ch.title)}</h2>
        <p class="story-lead">${esc(ch.lead)}</p>
        <div class="story-prose">${(ch.body || []).map((p) => `<p>${esc(p)}</p>`).join('')}</div>
        ${related}
        ${timeline}
        <p class="story-credit">Ảnh: ${esc(ch.credit || 'Wikimedia Commons')}</p>
      </article>`;

    content.querySelectorAll('[data-story-rel]').forEach((b) => b.addEventListener('click', () => {
      const type = b.dataset.storyRel, ref = b.dataset.storyRef;
      close();
      setTimeout(() => {
        if (type === 'landmark') window.App.openLandmark(ref);
        else window.App.openUnit(ref);
      }, 260);
    }));

    const prev = player.querySelector('[data-story-prev]');
    const next = player.querySelector('[data-story-next]');
    prev.disabled = cur.index === 0;
    next.textContent = cur.index === st.chapters.length - 1 ? 'Kết thúc ↺' : 'Chương tiếp theo ›';

    // chữ hiện dần
    const el = content.querySelector('.story-chapter');
    el.style.animation = 'none';
    void el.offsetWidth;
    el.style.animation = '';

    if (ttsOn) narrate(); else stopNarration();
    syncTtsBtn();
  }

  function go(i) {
    const st = currentStory();
    if (!st) return;
    cur.mode = 'chapter';
    cur.index = Math.max(0, Math.min(st.chapters.length - 1, i));
    stopNarration();
    render();
    const sc = player.querySelector('.story-scroll');
    if (sc) sc.scrollTop = 0;
  }

  function step(d) {
    const st = currentStory();
    if (!st) return;
    if (cur.mode === 'cover') { cur.mode = 'chapter'; cur.index = 0; render(); return; }
    const next = cur.index + d;
    if (next < 0) return;
    if (next >= st.chapters.length) {
      // hết chương → quay về bìa để chọn đơn vị khác
      cur.mode = 'cover';
      stopNarration();
      render();
      toast('Đã hết hành trình · ' + st.name, true);
      return;
    }
    go(next);
  }

  /* -------------------------------------------------------------- mở / đóng */
  let musicWasPlaying = false;

  function open(unit) {
    const st = window.STORY && window.STORY[unit];
    if (!st) { toast('Chưa có câu chuyện cho đơn vị này'); return; }
    buildPlayer();
    cur = { unit, index: 0, mode: 'cover' };
    ttsOn = false;
    if (!voice) voice = pickVoice();
    player.classList.add('open');
    player.setAttribute('aria-hidden', 'false');
    player.scrollLeft = 0;
    player.scrollTop = 0;
    document.body.classList.add('panel-open');
    // nhường micro/thuyết minh cho story
    musicWasPlaying = !!(window.Music && window.Music.playing);
    if (window.Music && window.Music.pause) window.Music.pause();
    if (window.AmbientSound) window.AmbientSound.stop();
    render();
  }

  function close() {
    if (!player) return;
    stopNarration();
    ttsOn = false;
    player.classList.remove('open');
    player.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.drawer.open') && !document.querySelector('#modal:not([hidden])')) {
      document.body.classList.remove('panel-open');
    }
    cur = null;
    if (musicWasPlaying && window.Music && window.Music.resume) window.Music.resume();
    musicWasPlaying = false;
  }

  function openPicker() {
    buildPicker();
    renderPicker();
    picker.classList.add('open');
    picker.setAttribute('aria-hidden', 'false');
    document.body.classList.add('panel-open');
  }

  function closePicker() {
    if (!picker) return;
    picker.classList.remove('open');
    picker.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.story.open') && !document.querySelector('.drawer.open')) {
      document.body.classList.remove('panel-open');
    }
  }

  /* ------------------------------------------------------------------ wiring */
  function boot() {
    if (speechOK()) {
      window.speechSynthesis.onvoiceschanged = refreshVoices;
      refreshVoices();
    }

    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-action="open-story-picker"]');
      if (a) { e.preventDefault(); openPicker(); return; }
      const b = e.target.closest('[data-story]');
      if (b) { e.preventDefault(); open(b.dataset.story); }
    });

    document.addEventListener('keydown', (e) => {
      if (!player || !player.classList.contains('open')) {
        if (e.key === 'Escape' && picker && picker.classList.contains('open')) closePicker();
        return;
      }
      if (e.key === 'Escape') return close();
      if (e.key === 'ArrowRight') return step(1);
      if (e.key === 'ArrowLeft') return step(-1);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.Story = { open, close, openPicker, closePicker, go, toggleTts };
})();