/* ==========================================================================
   My VIETNAM — discovery.js
   VIETNAM DISCOVERY · Khám phá Việt Nam theo phong cách cá nhân.

   Thay vì bắt người dùng tự tìm từng tỉnh, hệ thống hỏi 6 câu:
   chủ đề · nhịp độ · số ngày · ngân sách · đi với ai · kiểu trải nghiệm.
   Sau đó chấm điểm 34 đơn vị hành chính theo tag, trả về 3 gợi ý phù hợp
   nhất kèm lý do, ngân sách dự kiến, nhịp độ di chuyển — và lịch trình chi
   tiết lấy từ bộ máy lịch trình của chat.js (window.Chat.buildItinerary).
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const K = 'myvietnam.v2.';
  const store = {
    get(k, f) { try { const v = localStorage.getItem(K + k); return v ? JSON.parse(v) : f; } catch (e) { return f; } },
    set(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} }
  };

  const toast = (m, g) => (window.App && window.App.toast ? window.App.toast(m, g) : null);

  /* --------------------------------------------------------------- câu hỏi */
  /* Mỗi lựa chọn mang "gu" riêng; bộ chấm điểm bên dưới đọc các khoá này. */
  const THEME = {
    'bien':    { label: 'Biển & đảo',   ico: '🏖', tags: ['biển', 'đảo'] },
    'nui':     { label: 'Núi rừng',     ico: '🏔', tags: ['núi', 'đèo', 'săn mây', 'rừng', 'thác', 'hang động', 'hồ'] },
    'van-hoa': { label: 'Văn hoá',      ico: '🎭', tags: ['di sản', 'lễ hội', 'thành phố', 'đô thị'] },
    'lich-su': { label: 'Lịch sử',      ico: '🏛', tags: ['di sản', 'lễ hội'] },
    'am-thuc': { label: 'Ẩm thực',      ico: '🍜', tags: ['ẩm thực'] }
  };
  const PACE = {
    'thu-gian': { label: 'Thư giãn, nghỉ dưỡng', ico: '🌿', tags: ['chữa lành', 'nghỉ dưỡng'] },
    'can-bang': { label: 'Cân bằng hai nhịp',    ico: '⚖️', tags: ['chữa lành', 'di sản', 'check-in'] },
    'kham-pha': { label: 'Khám phá, di chuyển nhiều', ico: '🧭', tags: ['đèo', 'núi', 'di sản', 'check-in'] }
  };
  const WHO = {
    'mot-minh':   { label: 'Đi một mình', ico: '🎒', tags: ['chữa lành', 'di sản', 'thành phố'] },
    'cap-doi':    { label: 'Cặp đôi', ico: '💞', tags: ['chữa lành', 'nghỉ dưỡng', 'check-in'] },
    'gia-dinh':   { label: 'Gia đình có trẻ nhỏ', ico: '👨‍👩‍👧', tags: ['biển', 'nghỉ dưỡng', 'thành phố'], avoid: ['đèo', 'săn mây'] },
    'nhom-ban':   { label: 'Nhóm bạn', ico: '🤝', tags: ['núi', 'đèo', 'săn mây', 'check-in'] }
  };
  const EXPERIENCE = {
    'chup-anh':     { label: 'Chụp ảnh', ico: '📷', tags: ['check-in'] },
    'trai-nghiem':  { label: 'Trải nghiệm văn hoá', ico: '🏮', tags: ['di sản', 'lễ hội'] },
    'thien-nhien':  { label: 'Khám phá thiên nhiên', ico: '🌄', tags: ['núi', 'rừng', 'biển', 'thác', 'hồ', 'hang động', 'sông nước'] }
  };

  const STEPS = [
    {
      id: 'themes', multi: true, min: 1, max: 3,
      q: 'Bạn thích gì nhất ở Việt Nam?',
      sub: 'Chọn tối đa 3 điều khiến bạn muốn xách ba lô lên.',
      options: Object.keys(THEME).map((k) => ({ v: k, label: THEME[k].label, ico: THEME[k].ico }))
    },
    {
      id: 'pace', multi: false,
      q: 'Bạn thích chuyến đi thế nào?',
      sub: 'Nhịp độ quyết định số điểm mỗi ngày và cách xếp lịch.',
      options: Object.keys(PACE).map((k) => ({ v: k, label: PACE[k].label, ico: PACE[k].ico }))
    },
    {
      id: 'days', multi: false,
      q: 'Bạn có bao nhiêu ngày?',
      sub: 'Chưa chắc cũng được — chọn khoảng gần nhất.',
      options: [
        { v: 2, label: '2 ngày', ico: '2️⃣' },
        { v: 3, label: '3 ngày', ico: '3️⃣' },
        { v: 5, label: '4 – 5 ngày', ico: '🗓️' },
        { v: 6, label: '6 ngày trở lên', ico: '🧳' }
      ]
    },
    {
      id: 'budget', multi: false,
      q: 'Ngân sách dự kiến cho mỗi người?',
      sub: 'Tính cả ăn ở, di chuyển nội vùng và vé vào cổng.',
      options: [
        { v: 1500000, label: 'Dưới 2 triệu', ico: '🪙' },
        { v: 3000000, label: '2 – 4 triệu', ico: '💰' },
        { v: 6000000, label: '4 – 8 triệu', ico: '💎' },
        { v: 12000000, label: 'Trên 8 triệu', ico: '👑' }
      ]
    },
    {
      id: 'who', multi: false,
      q: 'Bạn đi cùng ai?',
      sub: 'Đi cùng trẻ nhỏ thì nhịp độ sẽ được giãn ra.',
      options: Object.keys(WHO).map((k) => ({ v: k, label: WHO[k].label, ico: WHO[k].ico }))
    },
    {
      id: 'exp', multi: true, min: 1, max: 2,
      q: 'Bạn thích kiểu trải nghiệm nào?',
      sub: 'Chọn tối đa 2 — đây là điều bạn muốn mang về sau chuyến đi.',
      options: Object.keys(EXPERIENCE).map((k) => ({ v: k, label: EXPERIENCE[k].label, ico: EXPERIENCE[k].ico }))
    }
  ];

  /* ------------------------------------------------------------- chấm điểm */
  const unitTags = (key) => ((window.App.UNITS[key] || {}).tags || []).map((t) => t.toLowerCase());
  const tagHits = (tags, list) => list.filter((m) => tags.some((t) => t.indexOf(m) >= 0)).length;

  /* Chấm điểm một đơn vị theo câu trả lời; trả về điểm thô + lý do khớp. */
  function scoreUnit(key, ans) {
    const tags = unitTags(key);
    const u = window.App.UNITS[key] || {};
    let score = 0;
    const reasons = [];

    // chủ đề (trọng số cao nhất)
    const themeHit = ans.themes.filter((t) => tagHits(tags, THEME[t].tags) > 0);
    score += themeHit.length * 3.2;
    if (themeHit.length) reasons.push('hợp gu ' + themeHit.map((t) => THEME[t].label.toLowerCase()).join(', '));

    // nhịp độ
    const pace = PACE[ans.pace];
    if (pace && tagHits(tags, pace.tags) > 0) { score += 1.6; reasons.push('đúng nhịp ' + pace.label.toLowerCase()); }

    // đi với ai (+ né rủi ro)
    const who = WHO[ans.who];
    if (who) {
      if (tagHits(tags, who.tags) > 0) { score += 1.4; reasons.push('phù hợp ' + who.label.toLowerCase()); }
      if (who.avoid) tagHits(tags, who.avoid) > 0 && (score -= 1.1);
    }

    // kiểu trải nghiệm
    const expHit = ans.exp.filter((e) => tagHits(tags, EXPERIENCE[e].tags) > 0);
    score += expHit.length * 1.5;
    if (expHit.length) reasons.push('có ' + expHit.map((e) => EXPERIENCE[e].label.toLowerCase()).join(' + '));

    // số ngày ↔ độ "rộng" của đơn vị (số tỉnh cũ gộp lại + số điểm nhấn)
    const spread = (u.paths || []).length * 2 + (u.highlights || []).length;
    const wantBig = ans.days >= 5;
    score += wantBig ? Math.min(spread / 12, 1.4) : Math.max(0, 1.1 - spread / 26);

    return { score: Math.max(0.4, score), reasons };
  }

  /* Ngân sách/người dự kiến cho một hành trình trong đơn vị. */
  function budgetFor(key, ans) {
    const u = window.App.UNITS[key] || {};
    const tags = unitTags(key);
    let perDay = 720000;
    if (tagHits(tags, ['nghỉ dưỡng', 'thành phố', 'đô thị', 'biển']) > 0) perDay += 260000;
    if (tagHits(tags, ['núi', 'chữa lành', 'rừng', 'sông nước']) > 0) perDay -= 130000;
    if (ans.pace === 'thu-gian') perDay += 180000;
    const days = Math.min(ans.days, 4);
    return Math.round((perDay * days) / 50000) * 50000;
  }

  const mio = (n) => (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1).replace('.', ',') + ' triệu đồng';

  function persona(ans) {
    const t = ans.themes;
    let base = 'người yêu khám phá';
    if (t.includes('nui') && (t.includes('van-hoa') || t.includes('lich-su'))) base = 'người yêu thiên nhiên và di sản';
    else if (t.includes('lich-su') || t.includes('van-hoa')) base = 'người mê văn hoá & lịch sử';
    else if (t.includes('nui')) base = 'người yêu núi rừng';
    else if (t.includes('bien')) base = 'người yêu biển đảo';
    else if (t.includes('am-thuc')) base = 'tín đồ ẩm thực';
    const tail = ans.pace === 'thu-gian' ? ' · nhịp điệu thư thả'
      : ans.pace === 'kham-pha' ? ' · máu xê dịch' : '';
    return base + tail;
  }

  /* Đổi câu trả lời thành `opt` tương thích đầu ra parse() của chat.js. */
  function toOpt(ans) {
    const likes = [];
    if (ans.exp.includes('chup-anh')) likes.push('chụp ảnh');
    if (ans.themes.includes('am-thuc')) likes.push('ăn uống');
    if (ans.pace === 'thu-gian') likes.push('nghỉ dưỡng');
    if (ans.themes.includes('van-hoa') || ans.themes.includes('lich-su')) likes.push('di sản');
    if (ans.themes.includes('bien')) likes.push('biển');
    if (ans.themes.includes('nui') || ans.exp.includes('thien-nhien')) likes.push('núi & săn mây');
    return { days: ans.days, budget: ans.budget, who: WHO[ans.who] ? WHO[ans.who].label : 'nhóm bạn', likes };
  }

  function rank(ans) {
    const out = Object.keys(window.App.UNITS).map((key) => {
      const r = scoreUnit(key, ans);
      return { key, score: r.score, reasons: r.reasons, budget: budgetFor(key, ans) };
    }).sort((a, b) => b.score - a.score);
    const top = out[0].score || 1;
    out.forEach((o) => { o.pct = Math.max(52, Math.min(98, Math.round((o.score / top) * 96))); });
    return out.slice(0, 3);
  }

  /* -------------------------------------------------------------------- UI */
  const state = { step: 0, ans: { themes: [], pace: null, days: null, budget: null, who: null, exp: [] }, picks: null, detail: null };
  let root = null;

  function build() {
    if (root) return root;
    root = document.createElement('section');
    root.className = 'disc';
    root.id = 'discovery';
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = `<div class="disc-backdrop" data-disc-close></div><div class="disc-card" role="dialog" aria-modal="true" aria-labelledby="discTitle"></div>`;
    document.body.appendChild(root);
    root.querySelector('[data-disc-close]').addEventListener('click', close);
    return root;
  }

  const card = () => $('#discovery .disc-card');

  function open() {
    build();
    state.step = 0;
    state.ans = { themes: [], pace: null, days: null, budget: null, who: null, exp: [] };
    state.picks = null; state.detail = null;
    root.classList.add('open');
    root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('panel-open');
    render();
  }

  function close() {
    if (!root) return;
    root.classList.remove('open');
    root.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.drawer.open') && !document.querySelector('#modal:not([hidden])')) {
      document.body.classList.remove('panel-open');
    }
  }

  function render() {
    const s = STEPS[state.step];
    const total = STEPS.length;
    const pct = Math.round((state.step / total) * 100);
    const picked = state.ans[s.id];
    const isPicked = (v) => (s.multi ? picked.includes(v) : picked === v);

    card().innerHTML = `
      <header class="disc-head">
        <div class="disc-eyebrow"><img class="disc-logo" src="img/logo-mark.png" alt="My VIETNAM"> Vietnam Discovery</div>
        <button class="disc-x" data-disc-close aria-label="Đóng">✕</button>
      </header>
      <div class="disc-bar"><i style="width:${pct}%"></i></div>
      <div class="disc-body">
        <p class="disc-count">Câu ${state.step + 1}/${total}</p>
        <h3 id="discTitle" class="disc-q">${esc(s.q)}</h3>
        <p class="disc-sub">${esc(s.sub)}</p>
        <div class="disc-opts ${s.multi ? 'is-multi' : ''}">
          ${s.options.map((o) => `
            <button class="disc-opt ${isPicked(o.v) ? 'is-on' : ''}" data-opt="${esc(o.v)}">
              <span class="do-ico">${o.ico}</span>
              <span class="do-label">${esc(o.label)}</span>
              <span class="do-tick">✓</span>
            </button>`).join('')}
        </div>
      </div>
      <footer class="disc-foot">
        <button class="disc-back" data-disc-back ${state.step === 0 ? 'disabled' : ''}>‹ Quay lại</button>
        <span class="disc-hint">${s.multi ? `Chọn ${s.min}–${s.max}` : 'Chọn một'}</span>
        <button class="disc-next" data-disc-next disabled>Tiếp tục ›</button>
      </footer>`;

    card().querySelectorAll('[data-disc-close]').forEach((b) => b.addEventListener('click', close));
    const back = card().querySelector('[data-disc-back]');
    if (back) back.addEventListener('click', () => { if (state.step > 0) { state.step--; render(); } });
    card().querySelectorAll('[data-opt]').forEach((b) => b.addEventListener('click', () => choose(s, b.dataset.opt)));
    card().querySelector('[data-disc-next]').addEventListener('click', next);
    syncNext(s);
  }

  function syncNext(s) {
    const picked = state.ans[s.id];
    const ok = s.multi ? picked.length >= s.min : picked != null;
    const btn = card().querySelector('[data-disc-next]');
    if (btn) {
      btn.disabled = !ok;
      btn.textContent = state.step === STEPS.length - 1 ? 'Xem hành trình ✦' : 'Tiếp tục ›';
    }
  }

  function choose(s, v) {
    const val = s.id === 'days' || s.id === 'budget' ? Number(v) : v;
    if (s.multi) {
      const arr = state.ans[s.id];
      const at = arr.indexOf(val);
      if (at >= 0) arr.splice(at, 1);
      else if (arr.length < s.max) arr.push(val);
      else { toast('Chỉ chọn tối đa ' + s.max + ' mục'); return; }
    } else {
      state.ans[s.id] = val;
    }
    card().querySelectorAll('[data-opt]').forEach((b) => {
      const bv = s.id === 'days' || s.id === 'budget' ? Number(b.dataset.opt) : b.dataset.opt;
      b.classList.toggle('is-on', s.multi ? state.ans[s.id].includes(bv) : state.ans[s.id] === bv);
    });
    syncNext(s);
  }

  function next() {
    if (state.step < STEPS.length - 1) { state.step++; render(); return; }
    results();
  }

  /* --------------------------------------------------------------- kết quả */
  function results() {
    state.picks = rank(state.ans);
    state.detail = null;
    store.set('discovery', { ans: state.ans, at: Date.now() });
    store.set('discovery.seen', 1);
    renderResults();
  }

  function renderResults() {
    const ans = state.ans;
    const picks = state.picks;
    const opt = toOpt(ans);
    const days = Math.min(ans.days, 4);
    const nights = Math.max(0, days - 1);

    card().innerHTML = `
      <header class="disc-head">
        <div class="disc-eyebrow"><img class="disc-logo" src="img/logo-mark.png" alt="My VIETNAM"> Vietnam Discovery</div>
        <button class="disc-x" data-disc-close aria-label="Đóng">✕</button>
      </header>
      <div class="disc-body disc-body--result">
        <p class="disc-your">Your Vietnam Journey</p>
        <h3 class="disc-q">Hành trình dành cho ${esc(persona(ans))}</h3>
        <p class="disc-sub">Dựa trên 6 câu trả lời, đây là 3 đơn vị hành chính hợp gu nhất — kèm ngân sách và nhịp độ dự kiến.</p>

        <p class="block-label" style="margin-top:20px">Gợi ý nổi bật</p>
        <div class="disc-picks">
          ${picks.map((p, i) => {
            const u = window.App.UNITS[p.key];
            const items = window.App.unitDestinations(p.key);
            const hi = (u.highlights || []).slice(0, 3).map((h) => esc(h[0])).join(' · ');
            return `<article class="pick ${i === 0 ? 'is-top' : ''}" data-pick="${p.key}">
              <div class="pick-top">
                <span class="pick-fit">${i === 0 ? 'Phù hợp cao nhất' : 'Phù hợp ' + p.pct + '%'}</span>
                <span class="pick-no">${u.no}/34 · ${esc(window.App.REGION_LABEL[u.region] || 'Việt Nam')}</span>
              </div>
              <h4>${esc(u.name)}</h4>
              <ul class="pick-facts">
                <li><b>${days} ngày ${nights} đêm</b> · ${esc(u.type === 'Tỉnh' ? 'Tỉnh' : 'Thành phố TW')}</li>
                <li>${esc(hi)}</li>
                <li>Ngân sách dự kiến: <b>${esc(mio(p.budget))}</b>/người</li>
                <li>Nhịp độ: <b>${ans.pace === 'thu-gian' ? 'thư thả' : ans.pace === 'kham-pha' ? 'di chuyển nhiều' : 'vừa phải'}</b> · ${items.length} điểm đến</li>
              </ul>
              <p class="pick-why">${esc(p.reasons.slice(0, 3).join(' · ') || 'tổng hoà các tiêu chí bạn chọn')}</p>
              <div class="pick-actions">
                <button class="btn btn--gold" data-pick-plan="${p.key}">Lập lịch trình chi tiết</button>
                <button class="btn btn--ghost" data-pick-map="${p.key}">Mở trên bản đồ</button>
              </div>
            </article>`;
          }).join('')}
        </div>

        <div id="discDetail"></div>

        <div class="disc-foot-actions">
          <button class="btn btn--ghost" data-disc-again>↺ Làm lại trắc nghiệm</button>
          <button class="btn btn--ghost" data-disc-talk>💬 Hỏi trợ lý AI</button>
        </div>
      </div>`;

    card().querySelectorAll('[data-disc-close]').forEach((b) => b.addEventListener('click', close));
    card().querySelectorAll('[data-pick-plan]').forEach((b) => b.addEventListener('click', () => showDetail(b.dataset.pickPlan, opt)));
    card().querySelectorAll('[data-pick-map]').forEach((b) => b.addEventListener('click', () => {
      close();
      window.App.openUnit(b.dataset.pickMap);
    }));
    const again = card().querySelector('[data-disc-again]');
    if (again) again.addEventListener('click', () => { state.step = 0; state.ans = { themes: [], pace: null, days: null, budget: null, who: null, exp: [] }; render(); });
    const talk = card().querySelector('[data-disc-talk]');
    if (talk) talk.addEventListener('click', () => {
      const top = window.App.UNITS[picks[0].key].name;
      close();
      window.Chat && window.Chat.open(`Lập lịch trình ${days} ngày ${nights} đêm ở ${top} cho ${opt.who}, ngân sách ${Math.round(opt.budget / 100000) / 10} triệu${opt.likes.length ? ', thích ' + opt.likes.join(' + ') : ''}`);
    });
  }

  function showDetail(key, opt) {
    const box = $('#discDetail');
    if (!box) return;
    const u = window.App.UNITS[key];
    const it = window.Chat && window.Chat.buildItinerary ? window.Chat.buildItinerary(key, opt) : null;
    box.innerHTML = `<div class="disc-detail">
        <p class="block-label">Lịch trình chi tiết · ${esc(u.name)}</p>
        ${it ? it.html : '<p>Không dựng được lịch trình — hãy hỏi trợ lý AI.</p>'}
      </div>`;
    box.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const save = box.querySelector('[data-save-it]');
    if (save) save.addEventListener('click', () => {
      const names = (save.dataset.names || '').split('|').filter(Boolean);
      window.App.addTrip(key, { title: 'Hành trình Discovery · ' + u.name, items: names });
      window.App.setRoute(key, names);
      close();
      save.disabled = true;
      save.textContent = 'Đã lưu — xem ở Hộ chiếu';
    });
  }

  /* ------------------------------------------------------- điểm vào trong trang */
  function boot() {
    // nút điều hướng + CTA ở hero
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-action="open-discovery"]');
      if (b) { e.preventDefault(); open(); }
    });

    const hero = $('#hero');
    if (hero && !hero.querySelector('.hero-discovery')) {
      const cta = document.createElement('button');
      cta.type = 'button';
      cta.className = 'hero-discovery';
      cta.setAttribute('data-action', 'open-discovery');
      cta.innerHTML = '<span class="hd-ico">✦</span><span><strong>Khám phá theo phong cách của bạn</strong><small>Trả lời 6 câu hỏi — nhận hành trình riêng</small></span><span class="hd-arrow">›</span>';
      const anchor = hero.querySelector('.hero-shots');
      if (anchor) hero.insertBefore(cta, anchor); else hero.appendChild(cta);
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && root && root.classList.contains('open')) close();
    });

    // Không tự mở overlay khi tải trang: CTA “Khám phá ngay” và nav “Khám phá”
    // mở khi người dùng chủ động chọn, để trang chủ không bị che.
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.Discovery = { open, close };
})();
