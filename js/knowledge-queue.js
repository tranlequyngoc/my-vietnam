(function () {
  'use strict';
  const STORE_KEY = 'myvietnam.v2.reviewQueue';
  function normalizeName(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'd').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function coordsNear(a, b, km) {
    if (!a || !b) return false;
    if (typeof a.lat !== 'number' || typeof a.lng !== 'number' || typeof b.lat !== 'number' || typeof b.lng !== 'number') return false;
    const R = 6371;
    const dLat = (b.lat - a.lat) * Math.PI / 180;
    const dLng = (b.lng - a.lng) * Math.PI / 180;
    const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(s)) < (km || 0.5);
  }
  function detectDuplicate(incoming, existingList) {
    if (!incoming || !existingList) return null;
    const name = normalizeName(incoming.name || incoming.title);
    for (var i = 0; i < existingList.length; i++) {
      var e = existingList[i];
      var ename = normalizeName(e.name || e.title);
      if (name && ename && (name === ename || (name.length > 3 && (name.indexOf(ename) >= 0 || ename.indexOf(name) >= 0)))) return e;
      if (coordsNear(incoming.coordinates, e.coordinates)) return e;
      if (incoming.sourceUrl && e.sourceUrl && incoming.sourceUrl === e.sourceUrl) return e;
    }
    return null;
  }
  const KnowledgeQueue = {
    version: '1.0.0',
    all() { try { return JSON.parse(localStorage.getItem(STORE_KEY) || '[]'); } catch (e) { return []; } },
    byStatus(status) { return this.all().filter(function (x) { return x.status === status; }); },
    get(id) { return this.all().find(function (x) { return x.id === id; }) || null; },
    add(record) {
      var queue = this.all();
      var now = new Date().toISOString().slice(0, 10);
      var existing = detectDuplicate(record, queue.filter(function (x) { return x.status === 'pending' || x.status === 'needs-review'; }));
      if (existing) return { duplicated: true, existing: existing };
      var entry = Object.assign({}, record, { id: 'rev-' + Date.now() + '-' + Math.random().toString(36).slice(2), status: 'pending', createdAt: now, updatedAt: now, history: [{ action: 'created', at: now, by: 'harvester' }] });
      queue.push(entry);
      localStorage.setItem(STORE_KEY, JSON.stringify(queue));
      return { duplicated: false, entry: entry };
    },
    approve(id, reviewer) {
      var name = String(reviewer || '').trim();
      if (!name) return null; // bắt buộc danh tính người duyệt
      var queue = this.all();
      var idx = queue.findIndex(function (x) { return x.id === id; });
      if (idx === -1) return null;
      var now = new Date().toISOString().slice(0, 10);
      queue[idx].status = 'approved';
      queue[idx].updatedAt = now;
      queue[idx].reviewedBy = name;
      queue[idx].reviewedAt = now;
      queue[idx].history = queue[idx].history || [];
      queue[idx].history.push({ action: 'approved', at: now, by: name });
      localStorage.setItem(STORE_KEY, JSON.stringify(queue));
      return queue[idx];
    },
    reject(id, reviewer, reason) {
      var name = String(reviewer || '').trim();
      var why = String(reason || '').trim();
      if (!name || !why) return null; // bắt buộc người duyệt + lý do
      var queue = this.all();
      var idx = queue.findIndex(function (x) { return x.id === id; });
      if (idx === -1) return null;
      var now = new Date().toISOString().slice(0, 10);
      queue[idx].status = 'rejected';
      queue[idx].updatedAt = now;
      queue[idx].reviewedBy = name;
      queue[idx].reviewedAt = now;
      queue[idx].history = queue[idx].history || [];
      queue[idx].history.push({ action: 'rejected', at: now, by: name, reason: why });
      localStorage.setItem(STORE_KEY, JSON.stringify(queue));
      return queue[idx];
    },
    approved() { return this.all().filter(function (x) { return x.status === 'approved'; }); },
    clear() { localStorage.removeItem(STORE_KEY); },
    diff(existing, incoming) {
      var fields = {};
      var keys = Object.keys(incoming || {});
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        var a = existing ? existing[k] : undefined;
        var b = incoming[k];
        if (a !== b) fields[k] = { existing: a, incoming: b, status: existing ? 'changed' : 'added' };
      }
      return fields;
    }
  };
  if (typeof window !== 'undefined' && window) { window.KnowledgeQueue = KnowledgeQueue; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = KnowledgeQueue; }
})();
