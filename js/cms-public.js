/* ==========================================================================
   My VIETNAM 3.0 — public posts (CMS output)
   Chỉ hiển thị bài status=published. Bài đóng góp mới luôn là draft,
   chờ người duyệt trong admin/cms.html.
   ========================================================================== */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = 'myvietnam.cms.posts';
  const SECTIONS = {
    destinations: 'Điểm đến', food: 'Ẩm thực', stays: 'Lưu trú', stories: 'Câu chuyện',
    events: 'Sự kiện', guides: 'Hướng dẫn', partners: 'Đối tác', contributions: 'Đóng góp'
  };
  const T = {
    vi: { title: 'Bài viết & cẩm nang', sub: 'Nội dung đã duyệt · nguồn và ngày kiểm tra rõ ràng', search: 'Tìm bài viết…', all: 'Tất cả', source: 'Nguồn', checked: 'Kiểm tra', by: 'Người kiểm tra', empty: 'Chưa có bài đăng nào.', contribute: 'Gửi đóng góp', close: 'Đóng', back: '‹ Quay lại', pending: 'Đã gửi — chờ duyệt', send: 'Gửi cho ban biên tập', name: 'Tên bạn (tùy chọn)', titleField: 'Tiêu đề', summary: 'Tóm tắt', body: 'Nội dung / chỉnh sửa đề xuất', sourceTitle: 'Tên nguồn', sourceUrl: 'URL nguồn', note: 'Bài gửi sẽ ở trạng thái chờ duyệt; không xuất hiện công khai ngay.' },
    en: { title: 'Posts & guides', sub: 'Approved content · sources and check dates', search: 'Search posts…', all: 'All', source: 'Source', checked: 'Checked', by: 'Checked by', empty: 'No published posts yet.', contribute: 'Contribute', close: 'Close', back: '‹ Back', pending: 'Sent — pending review', send: 'Send to editors', name: 'Your name (optional)', titleField: 'Title', summary: 'Summary', body: 'Content / suggested edit', sourceTitle: 'Source name', sourceUrl: 'Source URL', note: 'Submissions stay pending and are not public until approved.' }
  };
  const lang = () => (window.I18N ? window.I18N.lang : 'vi');
  const t = (k) => (T[lang()] && T[lang()][k]) || T.vi[k];
  let overlay = null, content = null, posts = [], view = 'all', q = '';
  const deepPost = new URLSearchParams(location.search).get('post') || '';

  async function load() {
    try {
      const r = await fetch('/api/content', { cache: 'no-store' });
      if (r.ok) { posts = (await r.json()).posts || []; return; }
    } catch (e) {}
    try {
      const all = JSON.parse(localStorage.getItem(LS) || '[]');
      posts = (Array.isArray(all) ? all : []).filter((p) => p.status === 'published');
    } catch (e) { posts = []; }
  }

  function build() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'posts-overlay';
    overlay.id = 'postsOverlay';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="posts-panel">
        <header class="posts-head">
          <div><p class="posts-kicker">MY VIETNAM 3.0</p><h2 id="postsTitle">${esc(t('title'))}</h2><p id="postsSub">${esc(t('sub'))}</p></div>
          <div class="posts-head-actions">
            <button class="btn btn--gold" id="postsContribute">✍️ ${esc(t('contribute'))}</button>
            <button class="btn" id="postsClose" aria-label="${esc(t('close'))}">✕</button>
          </div>
        </header>
        <div class="posts-tools">
          <input id="postsSearch" type="search" placeholder="${esc(t('search'))}" autocomplete="off">
        </div>
        <div class="posts-tabs" id="postsTabs"></div>
        <div class="posts-content" id="postsContent"></div>
      </div>`;
    document.body.appendChild(overlay);
    content = $('#postsContent', overlay);
    $('#postsClose', overlay).addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    $('#postsSearch', overlay).addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); renderList(); });
    $('#postsTabs', overlay).addEventListener('click', (e) => {
      const b = e.target.closest('[data-posts-tab]');
      if (!b) return; view = b.dataset.postsTab; renderList();
    });
    $('#postsContribute', overlay).addEventListener('click', () => openContribute());
    content.addEventListener('click', (e) => {
      const card = e.target.closest('[data-post-id]');
      if (card) { openDetail(card.dataset.postId); return; }
      if (e.target.closest('[data-posts-back]')) { renderList(); return; }
      const c = e.target.closest('[data-contribute]');
      if (c) openContribute(c.dataset.contribute);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay && !overlay.hidden) close();
    });
    window.addEventListener('i18n:change', () => {
      if (!overlay || overlay.hidden) return;
      $('#postsTitle', overlay).textContent = t('title');
      $('#postsSub', overlay).textContent = t('sub');
      $('#postsSearch', overlay).placeholder = t('search');
      renderList();
    });
  }

  async function open() {
    build();
    await load();
    overlay.hidden = false;
    document.body.classList.add('posts-open');
    if (deepPost && posts.some((p) => p.id === deepPost)) openDetail(deepPost);
    else renderList();
  }

  function close() {
    if (!overlay) return;
    overlay.hidden = true;
    document.body.classList.remove('posts-open');
    if (deepPost && location.search.indexOf('post=') >= 0) {
      try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
    }
  }

  function sectionsWithPosts() {
    const n = {};
    posts.forEach((p) => { n[p.section] = (n[p.section] || 0) + 1; });
    return Object.keys(SECTIONS).filter((k) => n[k]);
  }

  function renderTabs() {
    const tabs = $('#postsTabs', overlay);
    const secs = sectionsWithPosts();
    tabs.innerHTML = `<button class="posts-tab${view === 'all' ? ' is-active' : ''}" data-posts-tab="all">${esc(t('all'))} <small>${posts.length}</small></button>` +
      secs.map((k) => `<button class="posts-tab${view === k ? ' is-active' : ''}" data-posts-tab="${k}">${esc(SECTIONS[k])} <small>${posts.filter((p) => p.section === k).length}</small></button>`).join('');
  }

  function filtered() {
    return posts.filter((p) => {
      if (view !== 'all' && p.section !== view) return false;
      if (!q) return true;
      return [p.title, p.summary, p.body, p.unitId, p.sourceTitle].filter(Boolean).join(' ').toLowerCase().includes(q);
    }).sort((a, b) => String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')));
  }

  function card(p) {
    return `<button class="post-card" data-post-id="${esc(p.id)}">
      ${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : `<span class="post-card-ph">▤</span>`}
      <span class="post-card-body">
        <span class="post-badge">${esc(SECTIONS[p.section] || p.section)}</span>
        <strong>${esc(p.title)}</strong>
        <small>${esc((p.summary || p.body || '').slice(0, 160))}</small>
        <span class="post-meta">${esc(p.unitId || '')}${p.checkedAt ? ' · ' + esc(t('checked')) + ' ' + esc(p.checkedAt) : ''}</span>
      </span>
    </button>`;
  }

  function renderList() {
    if (!overlay) return;
    renderTabs();
    const list = filtered();
    content.innerHTML = list.length
      ? `<div class="posts-grid">${list.map(card).join('')}</div>`
      : `<p class="posts-empty">${esc(t('empty'))}</p>`;
  }

  function openDetail(id) {
    const p = posts.find((x) => x.id === id);
    if (!p) return;
    const source = p.sourceUrl
      ? `<a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener">${esc(p.sourceTitle || p.sourceUrl)}</a>`
      : `<span>${esc(p.sourceTitle || '—')}</span>`;
    content.innerHTML = `<article class="post-detail">
      <button class="posts-back" data-posts-back>${esc(t('back'))}</button>
      <span class="post-badge">${esc(SECTIONS[p.section] || p.section)}</span>
      <h2>${esc(p.title)}</h2>
      ${p.summary ? `<p class="post-lead">${esc(p.summary)}</p>` : ''}
      ${p.image ? `<img class="post-hero" src="${esc(p.image)}" alt="">` : ''}
      <div class="post-body">${String(p.body || '').split(/\n{2,}/).map((x) => `<p>${esc(x)}</p>`).join('')}</div>
      <div class="post-trust">
        <p><span class="post-badge">${p.sourceUrl ? 'Đã có nguồn' : 'Chưa xác minh'}</span></p>
        <p><b>${esc(t('source'))}:</b> ${source}</p>
        ${p.checkedAt ? `<p><b>${esc(t('checked'))}:</b> ${esc(p.checkedAt)}${p.checkedBy ? ' · ' + esc(t('by')) + ': ' + esc(p.checkedBy) : ''}</p>` : ''}
        ${p.accessibility ? `<p><b>Tiếp cận:</b> ${esc(p.accessibility)}</p>` : ''}
      </div>
      <button class="btn btn--gold" data-contribute="${esc(p.id)}">✍️ ${esc(t('contribute'))}</button>
    </article>`;
    content.scrollTop = 0;
  }

  function openContribute(fromId) {
    const base = fromId ? posts.find((p) => p.id === fromId) : null;
    content.innerHTML = `<form class="post-form" id="postForm">
      <button class="posts-back" type="button" data-posts-back>${esc(t('back'))}</button>
      <h2>${esc(t('contribute'))}</h2>
      <p class="post-note">${esc(t('note'))}</p>
      <div class="post-form-grid">
        <label>${esc(t('titleField'))}<input name="title" maxlength="160" required value="${base ? esc(base.title + ' — đề xuất chỉnh sửa') : ''}"></label>
        <label>${esc(t('name'))}<input name="author" maxlength="80" placeholder="Ẩn danh"></label>
        <label class="full">${esc(t('summary'))}<input name="summary" maxlength="240" value="${base ? esc(base.summary || '') : ''}"></label>
        <label class="full">${esc(t('body'))}<textarea name="body" rows="7" required>${base ? esc(base.body || '') : ''}</textarea></label>
        <label>${esc(t('sourceTitle'))}<input name="sourceTitle" value="${base ? esc(base.sourceTitle || '') : ''}"></label>
        <label>${esc(t('sourceUrl'))}<input name="sourceUrl" type="url" value="${base ? esc(base.sourceUrl || '') : ''}"></label>
        <input type="hidden" name="unitId" value="${base ? esc(base.unitId || '') : ''}">
      </div>
      <button class="btn btn--primary" type="submit">${esc(t('send'))}</button>
      <p class="post-note" id="postFormMsg"></p>
    </form>`;
    const form = $('#postForm', content);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const post = Object.fromEntries(fd.entries());
      const msg = $('#postFormMsg', form);
      msg.textContent = 'Đang gửi…';
      try {
        let ok = false;
        try {
          const r = await fetch('/api/contribute', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ post }) });
          ok = r.ok;
        } catch (err) {}
        if (!ok) {
          const all = JSON.parse(localStorage.getItem(LS) || '[]');
          all.unshift(Object.assign({}, post, {
            id: 'contrib-' + Date.now().toString(36), section: 'contributions', status: 'draft',
            tags: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), updatedBy: 'contributor'
          }));
          localStorage.setItem(LS, JSON.stringify(all));
        }
        msg.textContent = t('pending');
        form.querySelector('button[type=submit]').disabled = true;
      } catch (err) {
        msg.textContent = 'Không gửi được. Thử lại sau.';
      }
    });
  }

  /* Link trực tiếp từ CMS: /?post=<id> mở đúng bài đã duyệt. */
  if (deepPost) {
    const boot = () => setTimeout(() => { try { open(); } catch (e) {} }, 250);
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
  }

  window.CmsPublic = { open, close, contribute: openContribute, openDetail: (id) => { build(); overlay.hidden = false; document.body.classList.add('posts-open'); load().then(() => openDetail(id)); } };
})();
