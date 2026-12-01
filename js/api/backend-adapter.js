(function () {
  'use strict';
  const BACKEND_MODE = 'static';
  const StaticBackend = {
    mode: 'static',
    async searchWikipedia({ query, lang = 'vi', limit = 10 } = {}) {
      const url = this._mwUrl(lang, { action: 'query', list: 'search', srsearch: query, srlimit: limit, format: 'json', origin: '*' });
      const res = await this._fetchJson(url, { timeout: 15000 });
      return (res && res.query && res.query.search) || [];
    },
    async getSummary({ title, lang = 'vi' } = {}) {
      const url = 'https://' + lang + '.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title);
      return this._fetchJson(url, { timeout: 15000 });
    },
    async searchCommons({ query, limit = 10 } = {}) {
      const url = this._mwUrl('commons', { action: 'query', list: 'search', srsearch: query, srnamespace: 6, srlimit: limit, format: 'json', origin: '*' });
      const res = await this._fetchJson(url, { timeout: 15000 });
      return (res && res.query && res.query.search) || [];
    },
    async getImageInfo({ title } = {}) {
      const url = this._mwUrl('commons', { action: 'query', titles: 'File:' + title, prop: 'imageinfo', iiprop: 'url|extmetadata', format: 'json', origin: '*' });
      return this._fetchJson(url, { timeout: 15000 });
    },
    saveReviewItem(item) {
      const key = 'myvietnam.v2.reviewQueue';
      const queue = JSON.parse(localStorage.getItem(key) || '[]');
      const now = new Date().toISOString().slice(0, 10);
      const entry = Object.assign({}, item, { id: item.id || ('rev-' + Date.now() + '-' + Math.random().toString(36).slice(2)), status: 'pending', createdAt: now, updatedAt: now, history: [{ action: 'created', at: now, by: 'admin' }] });
      queue.push(entry);
      localStorage.setItem(key, JSON.stringify(queue));
      return entry;
    },
    listReviewItems() {
      return JSON.parse(localStorage.getItem('myvietnam.v2.reviewQueue') || '[]');
    },
    updateReviewItem(id, patch) {
      const key = 'myvietnam.v2.reviewQueue';
      const queue = this.listReviewItems();
      const idx = queue.findIndex((x) => x.id === id);
      if (idx === -1) return null;
      const now = new Date().toISOString().slice(0, 10);
      queue[idx] = Object.assign({}, queue[idx], patch, { updatedAt: now });
      queue[idx].history = queue[idx].history || [];
      queue[idx].history.push({ action: 'updated', at: now, by: 'admin', patch });
      localStorage.setItem(key, JSON.stringify(queue));
      return queue[idx];
    },
    _mwUrl(lang, params) {
      const host = lang === 'commons' ? 'commons.wikimedia.org' : lang + '.wikipedia.org';
      const qs = Object.entries(params).map(function (e) { return e[0] + '=' + encodeURIComponent(e[1]); }).join('&');
      return 'https://' + host + '/w/api.php?' + qs;
    },
    _fetchJson(url, opts) {
      const timeout = (opts && opts.timeout) || 15000;
      const controller = new AbortController();
      const timer = setTimeout(function () { controller.abort(); }, timeout);
      return fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } })
        .then(function (res) { clearTimeout(timer); if (!res.ok) throw new Error('HTTP ' + res.status); return res.json(); })
        .catch(function (err) { clearTimeout(timer); throw err; });
    }
  };
  const SupabaseBackend = {
    mode: 'supabase',
    async searchWikipedia() { throw new Error('Supabase backend chưa cấu hình'); },
    async getSummary() { throw new Error('Supabase backend chưa cấu hình'); },
    async searchCommons() { throw new Error('Supabase backend chưa cấu hình'); },
    async getImageInfo() { throw new Error('Supabase backend chưa cấu hình'); },
    saveReviewItem() { throw new Error('Supabase backend chưa cấu hình'); },
    listReviewItems() { throw new Error('Supabase backend chưa cấu hình'); },
    updateReviewItem() { throw new Error('Supabase backend chưa cấu hình'); }
  };
  const BackendAdapter = BACKEND_MODE === 'supabase' ? SupabaseBackend : StaticBackend;
  if (typeof window !== 'undefined' && window) { window.BackendAdapter = BackendAdapter; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = BackendAdapter; }
})();
