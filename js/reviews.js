/* ==========================================================================
   My VIETNAM — đánh giá sao & bình luận theo đơn vị
   Server là nguồn lưu trữ duy nhất: /api/reviews (data/reviews/reviews.json).
   Không âm thầm lưu localStorage rồi báo “đã gửi” khi máy chủ lỗi.
   ========================================================================== */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  async function load(unit) {
    try {
      const r = await fetch('/api/reviews?unit=' + encodeURIComponent(unit), { cache: 'no-store' });
      if (!r.ok) return { items: [], error: 'Không tải được đánh giá.' };
      const j = await r.json();
      return { items: Array.isArray(j.items) ? j.items : [], error: '' };
    } catch (e) {
      return { items: [], error: 'Không kết nối được máy chủ.' };
    }
  }
  function stars(n) { return '★★★★★'.slice(0, n) + '☆☆☆☆☆'.slice(0, 5 - n); }
  function avg(items) { if (!items.length) return 0; return Math.round(items.reduce((a, b) => a + b.rating, 0) / items.length * 10) / 10; }

  function listHtml(items) {
    if (!items.length) return '<p class="rv-empty">Chưa có đánh giá. Hãy là người đầu tiên!</p>';
    return items.slice(0, 12).map((r) => `<div class="rv-item"><div><b>${esc(r.name || 'Khách')}</b><span class="rv-stars">${stars(r.rating)}</span><small>${esc((r.createdAt || '').slice(0, 10))}</small></div><p>${esc(r.text)}</p></div>`).join('');
  }

  async function render(host, unit) {
    if (!host) return;
    const data = await load(unit);
    const items = data.items;
    const a = avg(items);
    const account = window.Auth && window.Auth.user;
    host.innerHTML = `
      <div class="rv-sum"><b>${a || '—'}</b><span class="rv-stars">${a ? stars(Math.round(a)) : '☆☆☆☆☆'}</span><small>${items.length} đánh giá</small></div>
      ${data.error ? `<p class="rv-empty">${esc(data.error)}</p>` : ''}
      <div class="rv-list" id="rvList">${listHtml(items)}</div>
      <form class="rv-form" data-unit="${esc(unit)}">
        <div class="rv-stars-input" role="radiogroup" aria-label="Chọn số sao">
          ${[1,2,3,4,5].map((n) => `<button type="button" data-star="${n}" aria-label="${n} sao">★</button>`).join('')}
        </div>
        <input name="name" maxlength="60" placeholder="Tên bạn (tùy chọn)" value="${esc(account ? account.name : '')}">
        <textarea name="text" maxlength="1000" rows="3" placeholder="Cảm nhận về khu vực này…" required></textarea>
        <div class="rv-actions"><button type="submit" class="btn btn--gold">Gửi đánh giá</button><span class="rv-msg" aria-live="polite"></span></div>
      </form>`;
    let rating = 5;
    const starBtns = [...host.querySelectorAll('[data-star]')];
    const paint = () => starBtns.forEach((b) => b.classList.toggle('is-on', +b.dataset.star <= rating));
    paint();
    starBtns.forEach((b) => b.addEventListener('click', () => { rating = +b.dataset.star; paint(); }));
    const form = host.querySelector('.rv-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const msg = form.querySelector('.rv-msg');
      const payload = {
        unitId: unit, rating,
        name: String(fd.get('name') || 'Khách'),
        text: String(fd.get('text') || '').trim()
      };
      if (payload.text.length < 3) { msg.textContent = 'Cần nhập cảm nhận.'; return; }
      const btn = form.querySelector('button[type=submit]');
      btn.disabled = true; msg.textContent = 'Đang lưu lên máy chủ…';
      let r;
      try {
        r = await fetch('/api/reviews', {
          method: 'POST',
          headers: Object.assign({ 'Content-Type': 'application/json' }, window.Auth ? window.Auth.headers() : {}),
          body: JSON.stringify(payload)
        });
      } catch (err) {
        msg.textContent = 'Không kết nối được máy chủ — đánh giá CHƯA được lưu.';
        btn.disabled = false;
        return;
      }
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        msg.textContent = j.error === 'too-many-reviews' ? 'Bạn gửi quá nhanh, thử lại sau.' : 'Không lưu được đánh giá. Thử lại.';
        btn.disabled = false;
        return;
      }
      form.reset(); rating = 5; paint();
      msg.textContent = 'Đã lưu trên máy chủ — cảm ơn bạn!';
      btn.disabled = false;
      const next = (await load(unit)).items;
      const sum = host.querySelector('.rv-sum');
      const a2 = avg(next);
      if (sum) sum.innerHTML = `<b>${a2 || '—'}</b><span class="rv-stars">${a2 ? stars(Math.round(a2)) : '☆☆☆☆☆'}</span><small>${next.length} đánh giá</small>`;
      const list = host.querySelector('#rvList');
      if (list) list.innerHTML = listHtml(next);
    });
  }
  window.Reviews = { render, load, avg };
})();
