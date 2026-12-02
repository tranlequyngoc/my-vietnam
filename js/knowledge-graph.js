/* ==========================================================================
   My VIETNAM 3.0 — Knowledge Graph (B1)
   Khám phá quan hệ có căn cứ: đơn vị → điểm đến/đặc sản/lịch trình/mốc lịch sử.
   Chỉ hiển thị cạnh có nguồn từ cẩm nang hoặc timeline, không suy đoán.
   ========================================================================== */
(function () {
  'use strict';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const UNITS = [
    { id: 'hue', name: 'Huế', timeline: 'thua-thien-hue' },
    { id: 'da-nang', name: 'Đà Nẵng', timeline: 'da-nang' },
    { id: 'quang-tri', name: 'Quảng Trị', timeline: 'quang-tri' }
  ];
  let overlay = null, content = null, unit = 'hue', selected = null, graph = null, q = '';

  function ensureScript(src) {
    return new Promise((resolve) => {
      if (window.RichGuides && window.RichGuides[src.key]) return resolve(true);
      const s = document.createElement('script');
      s.src = src.script;
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }

  async function loadAll() {
    const M = window.RichGuideManifest || {};
    for (const u of UNITS) {
      if (M[u.id] && !(window.RichGuides && window.RichGuides[u.id])) {
        await ensureScript({ key: u.id, script: M[u.id].script });
      }
    }
  }

  function build(u) {
    const g = (window.RichGuides || {})[u];
    const nodes = {}, edges = [];
    const unitId = 'u:' + u;
    nodes[unitId] = { id: unitId, type: 'unit', label: (g && g.unitName) || u };
    if (!g) return { nodes, edges };
    (g.destinations || []).forEach((d) => {
      const id = 'd:' + d.id;
      nodes[id] = { id, type: 'destination', label: d.name, record: d, unit: u };
      edges.push({ from: unitId, to: id, rel: 'thuộc đơn vị', source: d.source && d.source.title });
    });
    (g.foods || []).forEach((f) => {
      const id = 'f:' + f.id;
      nodes[id] = { id, type: 'food', label: f.name, record: f, unit: u };
      edges.push({ from: unitId, to: id, rel: 'đặc sản địa phương', source: f.source && f.source.title });
    });
    const byIndex = {};
    (g.destinations || []).forEach((d) => { if (d.index) byIndex[d.index] = d; });
    (g.itineraries || []).forEach((it) => {
      const id = 'i:' + it.id;
      nodes[id] = { id, type: 'itinerary', label: it.name, record: it, unit: u };
      edges.push({ from: unitId, to: id, rel: 'lịch trình gợi ý', source: it.source && it.source.title });
      const codes = new Set();
      (it.schedule || []).forEach((row) => {
        (String(row.activity || '').match(/\((\d+\.\d+)\)/g) || []).forEach((m) => codes.add(m.replace(/[()]/g, '')));
      });
      codes.forEach((code) => {
        const d = byIndex[code];
        if (d) edges.push({ from: id, to: 'd:' + d.id, rel: 'ghé thăm', source: it.source && it.source.title });
      });
    });
    const tl = (window.TIMELINES || {})[UNITS.find((x) => x.id === u)?.timeline];
    (tl || []).forEach((ev, i) => {
      const id = 't:' + u + ':' + i;
      nodes[id] = { id, type: 'timeline', label: ev.y + ' — ' + ev.t.slice(0, 80), record: ev, unit: u };
      edges.push({ from: unitId, to: id, rel: 'mốc lịch sử', source: ev.source });
    });
    return { nodes, edges };
  }

  function neighbors(id) {
    if (!graph) return [];
    return graph.edges.filter((e) => e.from === id || e.to === id).map((e) => {
      const other = e.from === id ? e.to : e.from;
      return { node: graph.nodes[other], edge: e, dir: e.from === id ? 'out' : 'in' };
    }).filter((x) => x.node);
  }

  function typeLabel(t) {
    return ({ unit: 'Đơn vị', destination: 'Điểm đến', food: 'Đặc sản', itinerary: 'Lịch trình', timeline: 'Mốc lịch sử' })[t] || t;
  }

  function buildOverlay() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'kg-overlay';
    overlay.id = 'kgOverlay';
    overlay.hidden = true;
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="kg-panel">
        <header class="kg-head">
          <div><p class="kg-kicker">Knowledge Graph · có nguồn</p><h2>Bản đồ tri thức</h2>
          <p>Chọn một nút để xem nội dung liên quan. Quan hệ chỉ hiển thị khi cẩm nang hoặc timeline có căn cứ.</p></div>
          <button class="kg-close" id="kgClose" type="button" aria-label="Đóng">✕</button>
        </header>
        <div class="kg-tools">
          <div class="kg-units" id="kgUnits"></div>
          <input id="kgSearch" type="search" placeholder="Tìm nút: địa danh, món ăn, mốc lịch sử…">
        </div>
        <div class="kg-body">
          <aside class="kg-side"><h3>Nút</h3><div id="kgNodes"></div></aside>
          <section class="kg-main" id="kgMain"></section>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    content = $('#kgMain', overlay);
    $('#kgClose', overlay).addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    $('#kgUnits', overlay).addEventListener('click', (e) => {
      const b = e.target.closest('[data-kg-unit]'); if (!b) return;
      unit = b.dataset.kgUnit; selected = 'u:' + unit; q = ''; $('#kgSearch', overlay).value = '';
      graph = build(unit); render();
    });
    $('#kgSearch', overlay).addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); renderNodes(); });
    $('#kgNodes', overlay).addEventListener('click', (e) => {
      const b = e.target.closest('[data-kg-node]'); if (!b) return;
      selected = b.dataset.kgNode; renderMain();
      $$('#kgNodes [data-kg-node]').forEach((x) => x.classList.toggle('is-active', x === b));
    });
    content.addEventListener('click', (e) => {
      const b = e.target.closest('[data-kg-open]');
      if (b) {
        const n = graph.nodes[b.dataset.kgOpen];
        if (!n) return;
        if (n.type === 'destination' || n.type === 'food' || n.type === 'itinerary') {
          close();
          if (window.RichGuide) window.RichGuide.openRecord(unit, n.record.id);
        } else if (n.type === 'timeline') {
          close();
          if (window.TimeTravel) window.TimeTravel.open(UNITS.find((x) => x.id === unit).timeline);
        }
      }
      const nb = e.target.closest('[data-kg-node]');
      if (nb) { selected = nb.dataset.kgNode; renderMain(); renderNodes(); }
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && overlay && !overlay.hidden) close(); });
  }

  function renderUnits() {
    $('#kgUnits', overlay).innerHTML = UNITS.map((u) =>
      `<button type="button" class="kg-unit${u.id === unit ? ' is-active' : ''}" data-kg-unit="${u.id}">${esc(u.name)}</button>`).join('');
  }

  function renderNodes() {
    if (!graph) return;
    const list = Object.values(graph.nodes).filter((n) => !q || n.label.toLowerCase().includes(q));
    list.sort((a, b) => (a.type === 'unit' ? -1 : b.type === 'unit' ? 1 : a.label.localeCompare(b.label)));
    $('#kgNodes', overlay).innerHTML = list.map((n) =>
      `<button type="button" class="kg-node${n.id === selected ? ' is-active' : ''}" data-kg-node="${esc(n.id)}">
        <span class="kg-type">${esc(typeLabel(n.type))}</span><strong>${esc(n.label)}</strong>
      </button>`).join('') || '<p class="kg-empty">Không có nút phù hợp.</p>';
  }

  function renderMain() {
    if (!graph || !graph.nodes[selected]) {
      content.innerHTML = '<p class="kg-empty">Chọn một nút bên trái.</p>';
      return;
    }
    const n = graph.nodes[selected];
    const ns = neighbors(selected);
    const groups = {};
    ns.forEach((x) => { (groups[x.node.type] = groups[x.node.type] || []).push(x); });
    content.innerHTML = `
      <div class="kg-focus">
        <span class="kg-type">${esc(typeLabel(n.type))}</span>
        <h2>${esc(n.label)}</h2>
        ${n.record && n.record.tagline ? `<p>${esc(n.record.tagline)}</p>` : ''}
        ${n.record && n.record.source ? `<p class="kg-source">Nguồn: ${esc(typeof n.record.source === 'string' ? n.record.source : (n.record.source.title || ''))}</p>` : ''}
        ${['destination', 'food', 'itinerary', 'timeline'].includes(n.type) ? `<button class="btn btn--gold" data-kg-open="${esc(n.id)}">Mở nội dung</button>` : ''}
      </div>
      <h3 class="kg-rel-title">Quan hệ có căn cứ · ${ns.length}</h3>
      ${Object.keys(groups).map((t) => `
        <div class="kg-group"><h4>${esc(typeLabel(t))}</h4>
        ${groups[t].map((x) => `
          <button type="button" class="kg-rel" data-kg-node="${esc(x.node.id)}">
            <span>${esc(x.dir === 'out' ? '→' : '←')} ${esc(x.node.label)}</span>
            <small>${esc(x.edge.rel)}${x.edge.source ? ' · ' + esc(x.edge.source) : ''}</small>
          </button>`).join('')}
        </div>`).join('') || '<p class="kg-empty">Nút này chưa có quan hệ được ghi nguồn.</p>'}`;
  }

  function render() {
    renderUnits(); renderNodes(); renderMain();
  }

  async function open(u) {
    buildOverlay();
    overlay.hidden = false;
    document.body.classList.add('kg-open');
    $('#kgUnits', overlay).innerHTML = '<span class="kg-loading">Đang tải dữ liệu…</span>';
    await loadAll();
    unit = (window.RichGuides && window.RichGuides[u]) ? u : unit;
    graph = build(unit);
    selected = 'u:' + unit;
    render();
    overlay.querySelector('.kg-panel').scrollTop = 0;
  }

  function close() {
    if (!overlay) return;
    overlay.hidden = true;
    document.body.classList.remove('kg-open');
  }

  window.KnowledgeGraph = { open, close };
})();
