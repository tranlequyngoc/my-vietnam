(function () {
  'use strict';
  const CACHE_PREFIX = 'myvietnam.v2.harvest.';
  const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
  const RATE_LIMIT_MS = 1000;
  const MAX_RETRY = 3;
  let lastRequestTs = 0;
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function cacheGet(key) {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;
      const entry = JSON.parse(raw);
      if (Date.now() - entry.ts > CACHE_TTL_MS) { localStorage.removeItem(CACHE_PREFIX + key); return null; }
      return entry.data;
    } catch (e) { return null; }
  }
  function cacheSet(key, data) {
    try { localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ ts: Date.now(), data: data })); } catch (e) {}
  }
  async function rateLimit() {
    const now = Date.now();
    const wait = Math.max(0, RATE_LIMIT_MS - (now - lastRequestTs));
    if (wait > 0) await sleep(wait);
    lastRequestTs = Date.now();
  }
  async function callWithRetry(fn, label) {
    let lastErr;
    for (let attempt = 0; attempt < MAX_RETRY; attempt++) {
      try {
        await rateLimit();
        return await fn();
      } catch (err) {
        lastErr = err;
        const msg = String(err.message || err);
        if (msg.includes('429') || msg.includes('503')) {
          await sleep(Math.pow(2, attempt) * 1000);
          continue;
        }
        throw err;
      }
    }
    throw lastErr;
  }
  const KnowledgeHarvester = {
    version: '1.0.0',
    async search(opts) {
      opts = opts || {};
      const query = opts.query || '';
      const lang = opts.lang || 'vi';
      const limit = opts.limit || 10;
      const cacheKey = 'search:' + lang + ':' + query + ':' + limit;
      const cached = cacheGet(cacheKey);
      if (cached) return cached;
      const results = await callWithRetry(function () { return BackendAdapter.searchWikipedia({ query: query, lang: lang, limit: limit }); }, 'search');
      cacheSet(cacheKey, results);
      return results;
    },
    async getSummary(opts) {
      opts = opts || {};
      const title = opts.title || '';
      const lang = opts.lang || 'vi';
      const cacheKey = 'summary:' + lang + ':' + title;
      const cached = cacheGet(cacheKey);
      if (cached) return cached;
      const data = await callWithRetry(function () { return BackendAdapter.getSummary({ title: title, lang: lang }); }, 'summary');
      cacheSet(cacheKey, data);
      return data;
    },
    async searchImages(opts) {
      opts = opts || {};
      const query = opts.query || '';
      const limit = opts.limit || 10;
      const cacheKey = 'images:' + query + ':' + limit;
      const cached = cacheGet(cacheKey);
      if (cached) return cached;
      const results = await callWithRetry(function () { return BackendAdapter.searchCommons({ query: query, limit: limit }); }, 'images');
      cacheSet(cacheKey, results);
      return results;
    },
    async getImageInfo(opts) {
      opts = opts || {};
      const title = opts.title || '';
      const cacheKey = 'imageinfo:' + title;
      const cached = cacheGet(cacheKey);
      if (cached) return cached;
      const data = await callWithRetry(function () { return BackendAdapter.getImageInfo({ title: title }); }, 'imageinfo');
      cacheSet(cacheKey, data);
      return data;
    },
    clearCache() {
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith(CACHE_PREFIX)) keys.push(k);
      }
      keys.forEach(function (k) { localStorage.removeItem(k); });
      return keys.length;
    }
  };
  if (typeof window !== 'undefined' && window) { window.KnowledgeHarvester = KnowledgeHarvester; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = KnowledgeHarvester; }
})();
