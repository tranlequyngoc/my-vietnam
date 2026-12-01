/* ==========================================================================
   My VIETNAM 3.0 — AI Travel Intelligence
   Trip Planner · Travel Advisor · Budget Optimizer · Weather Adaptation ·
   Travel Memory (consent) · Source Citation · Confidence.
   Lịch trình/ngân sách/thời tiết dùng quy tắc xác định; Advisor gọi /api/chat.
   ========================================================================== */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MEM = 'myvietnam.ai.memory';
  let overlay = null, active = 'planner', aiMode = 'rule-based';

  function units() {
    const U = (window.App && window.App.UNITS) || {};
    return Object.keys(U).map((k) => ({ id: k, name: U[k].name })).sort((a, b) => a.name.localeCompare(b.name));
  }
  function unitOptions() { return units().map((u) => `<option value="${esc(u.id)}">${esc(u.name)}</option>`).join(''); }
  function memory() { try { return JSON.parse(localStorage.getItem(MEM) || 'null'); } catch (e) { return null; } }

  function build() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'ai-overlay';
    overlay.id = 'aiIntelligence';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="ai-panel">
        <header class="ai-head">
          <div><p class="ai-kicker">My VIETNAM · AI Travel Intelligence</p><h2>Trợ lý hành trình</h2>
            <p class="ai-sub">Quy tắc xác định cho lịch trình/ngân sách/thời tiết; Advisor gọi mô hình qua backend. Mọi tư vấn đều có nguồn hoặc cảnh báo dữ liệu thiếu.</p></div>
          <div class="ai-head-actions"><span class="ai-mode" id="aiMode">Rule-based</span><button class="ai-close" id="aiClose" type="button" aria-label="Đóng">✕</button></div>
        </header>
        <div class="ai-tabs" id="aiTabs">
          <button data-ai-tab="planner" class="is-active">Trip Planner</button>
          <button data-ai-tab="advisor">Travel Advisor</button>
          <button data-ai-tab="budget">Budget Optimizer</button>
          <button data-ai-tab="weather">Weather Adaptation</button>
          <button data-ai-tab="memory">Travel Memory</button>
        </div>
        <div class="ai-body" id="aiBody"></div>
      </div>`;
    document.body.appendChild(overlay);
    $('#aiClose', overlay).addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    $('#aiTabs', overlay).addEventListener('click', (e) => {
      const b = e.target.closest('[data-ai-tab]'); if (!b) return;
      active = b.dataset.aiTab;
      $$('#aiTabs [data-ai-tab]', overlay).forEach((x) => x.classList.toggle('is-active', x === b));
      render();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay && !overlay.hidden) close(); });
    fetch('/api/ai/status', { cache: 'no-store' }).then((r) => r.ok ? r.json() : null).then((j) => {
      if (j && j.configured) { aiMode = 'AI thật · ' + (j.model || ''); const el = $('#aiMode', overlay); if (el) el.textContent = aiMode; }
    }).catch(() => {});
  }

  function plannerHtml() {
    const m = memory();
    return `<form class="ai-form" id="aiPlanner">
      <div class="ai-grid">
        <label>Đơn vị / địa phương<select name="unit">${unitOptions()}</select></label>
        <label>Số ngày<input name="days" type="number" min="1" max="7" value="3"></label>
        <label>Đi với ai<select name="who"><option>nhóm bạn</option><option>cặp đôi</option><option>gia đình có trẻ nhỏ</option><option>đi một mình</option></select></label>
        <label>Ngân sách / người (đ)<input name="budget" type="number" min="0" step="100000" value="${m && m.budget ? m.budget : 3000000}"></label>
        <label class="full">Sở thích<input name="likes" value="${m && m.likes ? esc(m.likes) : 'di sản, ăn uống'}" placeholder="di sản, ăn uống, chụp ảnh…"></label>
        <label>Tháng đi<input name="month" type="number" min="1" max="12" value="${new Date().getMonth() + 1}"></label>
      </div>
      <div class="ai-actions"><button class="btn btn--gold" type="submit">Tạo lịch trình</button><span class="ai-note">Mỗi địa điểm chỉ dùng một lần; giá/giờ chưa xác minh sẽ được ghi rõ.</span></div>
    </form><div id="aiPlanResult" class="ai-result"></div>`;
  }
  function bindPlanner() {
    const f = $('#aiPlanner'); if (!f) return;
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const unit = f.unit.value, days = +f.days.value || 2, who = f.who.value, budget = +f.budget.value || 0;
      const likes = f.likes.value.split(',').map((s) => s.trim()).filter(Boolean);
      const month = +f.month.value || undefined;
      const it = window.Chat && window.Chat.buildItinerary(unit, { days, who, budget, likes, month });
      const host = $('#aiPlanResult');
      if (!it) { host.innerHTML = '<p class="ai-warn">Chưa có dữ liệu cho đơn vị này.</p>'; return; }
      host.innerHTML = `<div class="ai-plan">${it.html}</div><p class="ai-source">Nguồn: cẩm nang địa phương & hồ sơ địa danh. Giá/giờ có thể thay đổi; kiểm tra lại trước khi đi.</p>`;
    });
  }

  function advisorHtml() {
    return `<form class="ai-form" id="aiAdvisor">
      <label>Câu hỏi<textarea name="q" rows="3" placeholder="Ví dụ: Huế có món đặc sản nào và nên đi mấy ngày?"></textarea></label>
      <div class="ai-actions"><button class="btn btn--gold" type="submit">Hỏi AI</button><button class="btn" type="button" id="aiOpenChat">Mở chat đầy đủ</button><span class="ai-note" id="aiAdvMsg"></span></div>
    </form><div id="aiAdvice" class="ai-result"></div>`;
  }
  function bindAdvisor() {
    const f = $('#aiAdvisor'); if (!f) return;
    $('#aiOpenChat').addEventListener('click', () => { const q = f.q.value.trim(); close(); window.Chat && window.Chat.open(q); });
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const q = f.q.value.trim(); if (!q) return;
      const host = $('#aiAdvice'), msg = $('#aiAdvMsg');
      host.innerHTML = '<p class="ai-loading">Đang hỏi AI…</p>'; msg.textContent = '';
      let data = null;
      try {
        const r = await fetch('/api/chat', { method: 'POST', headers: Object.assign({ 'Content-Type': 'application/json' }, window.Auth ? window.Auth.headers() : {}), body: JSON.stringify({ message: q, history: [] }) });
        if (r.ok) data = await r.json();
      } catch (err) {}
      if (!data || !data.answer) {
        host.innerHTML = '<p class="ai-warn">AI chưa trả lời được. Có thể mô hình chưa cấu hình; dùng nút “Mở chat đầy đủ” để nhận câu trả lời rule-based.</p>';
        return;
      }
      const sources = data.sources || [];
      const confidence = sources.length ? 'Có dữ liệu nguồn.' : 'Chưa đủ dữ liệu nguồn — hãy kiểm tra lại.';
      host.innerHTML = `<div class="ai-answer">${esc(data.answer).split(/\n{2,}/).map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('')}</div>
        <div class="ai-cite"><b>Nguồn / dữ liệu:</b> ${sources.length ? sources.map((s) => esc(s.name) + ' (' + esc(s.unit) + ')').join(' · ') : '—'}</div>
        <p class="ai-confidence ${sources.length ? 'ok' : 'warn'}">${confidence}</p>
        <p class="ai-note">Mô hình: ${esc(data.provider || '—')} ${data.model ? '· ' + esc(data.model) : ''}. Không phải mọi câu trả lời đều do AI tạo; có fallback rule-based.</p>`;
    });
  }

  function budgetHtml() {
    return `<form class="ai-form" id="aiBudget">
      <div class="ai-grid">
        <label>Số người<input name="people" type="number" min="1" value="2"></label>
        <label>Số ngày<input name="days" type="number" min="1" value="3"></label>
        <label>Mức chi<select name="rate"><option value="0.7">Tiết kiệm</option><option value="1" selected>Cơ sở</option><option value="1.5">Thoải mái</option></select></label>
        <label>Ngân sách mục tiêu / người (đ)<input name="target" type="number" min="0" step="100000" value="3000000"></label>
      </div>
      <div class="ai-actions"><button class="btn btn--gold" type="submit">Tối ưu ngân sách</button></div>
    </form><div id="aiBudgetResult" class="ai-result"></div>`;
  }
  function bindBudget() {
    const f = $('#aiBudget'); if (!f) return;
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const SB = window.SmartBudget; if (!SB) return;
      const people = +f.people.value || 1, days = +f.days.value || 2, rate = { rateBase: +f.rate.value, rateLow: +f.rate.value * 0.75, rateHigh: +f.rate.value * 1.25 };
      const r = SB.compute({ people, days, rate });
      const target = +f.target.value || 0;
      const gap = target ? target - r.perPerson.base : 0;
      const tips = [];
      if (gap < 0) {
        tips.push('Vượt mục tiêu ~' + SB.fmt(Math.abs(gap)) + '/người: giảm 1 đêm lưu trú hoặc chọn homestay.');
        tips.push('Ưu tiên điểm miễn phí/giá thấp và ăn quán địa phương thay nhà hàng.');
      } else if (target) tips.push('Còn dư ~' + SB.fmt(gap) + '/người — có thể thêm 1 trải nghiệm.');
      tips.push('Các con số là khoảng ước tính, không phải báo giá; hãy kiểm tra lại giá thực tế.');
      $('#aiBudgetResult').innerHTML = SB.toHtml(r) + `<div class="ai-tips"><b>Gợi ý tối ưu:</b><ul>${tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>`;
    });
  }

  function weatherHtml() {
    return `<form class="ai-form" id="aiWeather">
      <div class="ai-grid"><label>Đơn vị<select name="unit">${unitOptions()}</select></label><label>Tháng<input name="month" type="number" min="1" max="12" value="${new Date().getMonth() + 1}"></label></div>
      <div class="ai-actions"><button class="btn btn--gold" type="submit">Xem gợi ý thời tiết</button></div>
    </form><div id="aiWeatherResult" class="ai-result"></div>`;
  }
  function bindWeather() {
    const f = $('#aiWeather'); if (!f) return;
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const key = f.unit.value, month = +f.month.value;
      const rain = window.Chat && window.Chat.rainMonths(key);
      const u = (window.App && window.App.UNITS[key]) || {};
      const rainy = rain && rain.includes(month);
      $('#aiWeatherResult').innerHTML = `<div class="ai-answer"><p><b>${esc(u.name || key)} · tháng ${month}</b></p>
        <p>${rainy ? 'Tháng này nằm trong mùa mưa/bão theo dữ liệu cẩm nang. Ưu tiên điểm trong nhà (di sản, bảo tàng, quán ăn) và dành điểm ngoài trời cho buổi sáng.' : 'Không thấy cảnh báo mùa mưa trong dữ liệu cho tháng này. Vẫn cần kiểm tra dự báo trước khi đi.'}</p>
        <p class="ai-note">Cơ sở: “Thời điểm nên đi” và “Lưu ý thực tế” của đơn vị. Đây không phải dự báo thời tiết thời gian thực.</p></div>
        <div class="ai-cite">${rain && rain.length ? 'Tháng mưa theo dữ liệu: ' + rain.join(', ') : 'Chưa có dữ liệu mùa mưa cụ thể.'}</div>`;
    });
  }

  function memoryHtml() {
    const m = memory();
    return `<div class="ai-form"><p class="ai-note">Travel Memory chỉ lưu trên trình duyệt này khi bạn đồng ý: sở thích, ngân sách, đi cùng ai. Không lưu vị trí chính xác hay thông tin liên hệ.</p>
      <label class="ai-check"><input type="checkbox" id="aiMemConsent" ${m && m.consent ? 'checked' : ''}> Tôi đồng ý lưu sở thích để gợi ý tốt hơn</label>
      <div class="ai-grid"><label>Sở thích<input id="aiMemLikes" value="${m ? esc(m.likes || '') : ''}" placeholder="di sản, ăn uống"></label><label>Ngân sách / người<input id="aiMemBudget" type="number" value="${m && m.budget ? m.budget : 3000000}"></label></div>
      <div class="ai-actions"><button class="btn btn--gold" id="aiMemSave">Lưu</button><button class="btn" id="aiMemClear">Xóa dữ liệu</button><span class="ai-note" id="aiMemMsg"></span></div></div>`;
  }
  function bindMemory() {
    $('#aiMemSave').addEventListener('click', () => {
      const consent = $('#aiMemConsent').checked;
      if (!consent) { localStorage.removeItem(MEM); $('#aiMemMsg').textContent = 'Chưa đồng ý — không lưu gì.'; return; }
      localStorage.setItem(MEM, JSON.stringify({ consent: true, likes: $('#aiMemLikes').value.trim(), budget: +$('#aiMemBudget').value || 0 }));
      $('#aiMemMsg').textContent = 'Đã lưu trên trình duyệt này.';
    });
    $('#aiMemClear').addEventListener('click', () => { localStorage.removeItem(MEM); $('#aiMemLikes').value = ''; $('#aiMemConsent').checked = false; $('#aiMemMsg').textContent = 'Đã xóa.'; });
  }

  function render() {
    const body = $('#aiBody');
    if (active === 'planner') { body.innerHTML = plannerHtml(); bindPlanner(); }
    else if (active === 'advisor') { body.innerHTML = advisorHtml(); bindAdvisor(); }
    else if (active === 'budget') { body.innerHTML = budgetHtml(); bindBudget(); }
    else if (active === 'weather') { body.innerHTML = weatherHtml(); bindWeather(); }
    else { body.innerHTML = memoryHtml(); bindMemory(); }
  }

  function open(tab) {
    if (window.Auth && !window.Auth.require('ai')) return;
    build();
    if (tab) active = tab;
    overlay.hidden = false;
    document.body.classList.add('ai-open');
    render();
  }
  function close() { if (!overlay) return; overlay.hidden = true; document.body.classList.remove('ai-open'); }

  window.AITravel = { open, close, get mode() { return aiMode; } };
})();
