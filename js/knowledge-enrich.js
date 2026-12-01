(function () {
  'use strict';
  const REQUIRED_BY_TYPE = { destination: ['id', 'name', 'unitId', 'category', 'summary', 'sources', 'verificationStatus'], food: ['id', 'name', 'unitId', 'sources'], event: ['id', 'name', 'unitId', 'officialSource', 'sources'], spot: ['slug', 'name', 'unit', 'seasons', 'gioDep'] };
  const RECOMMENDED_BY_TYPE = { destination: ['coordinates', 'openingHours', 'ticketPrice', 'images', 'lastVerified'], food: ['description', 'seasonOrOccasion', 'referenceNote'], event: ['location', 'expectedTime', 'officialSource'], spot: ['huongSang', 'concept', 'thietBi', 'luuY', 'styles'] };
  function fieldPresent(v) { return v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0); }
  function completeness(record, type) {
    var required = REQUIRED_BY_TYPE[type] || [];
    var recommended = RECOMMENDED_BY_TYPE[type] || [];
    var reqTotal = 0, reqOk = 0, recTotal = 0, recOk = 0;
    var missingRequired = [], missingRecommended = [];
    required.forEach(function (f) { reqTotal++; if (fieldPresent(record[f])) reqOk++; else missingRequired.push(f); });
    recommended.forEach(function (f) { recTotal++; if (fieldPresent(record[f])) recOk++; else missingRecommended.push(f); });
    var reqScore = reqTotal ? Math.round((reqOk / reqTotal) * 100) : 100;
    var recScore = recTotal ? Math.round((recOk / recTotal) * 100) : 100;
    var overall = Math.round(reqScore * 0.7 + recScore * 0.3);
    return { type: type, overall: overall, required: { total: reqTotal, ok: reqOk, score: reqScore, missing: missingRequired }, recommended: { total: recTotal, ok: recOk, score: recScore, missing: missingRecommended } };
  }
  function suggestQueries(name, alias, unit) {
    var queries = [];
    var base = name || '';
    if (base) queries.push(base + ' ' + (unit || ''));
    if (alias && Array.isArray(alias)) { for (var i = 0; i < alias.length; i++) { if (alias[i]) queries.push(alias[i] + ' ' + (unit || '')); } }
    if (base && unit) queries.push(base);
    return queries.slice(0, 5);
  }
  const AutoDataEnrichment = {
    version: '1.0.0',
    completeness: completeness,
    assess(record, type) {
      var c = completeness(record, type);
      return { completeness: c, overallLabel: c.overall >= 80 ? 'đầy đủ' : c.overall >= 50 ? 'cần bổ sung' : 'thiếu nhiều', needsSource: type === 'destination' && (!record.sources || record.sources.length === 0), riskyFields: ['openingHours', 'ticketPrice'].filter(function (f) { return record[f] && record[f].value && !record[f].sourceId; }) };
    },
    suggestSources(opts) {
      opts = opts || {};
      var qs = suggestQueries(opts.name, opts.alias, opts.unit);
      return qs.map(function (q) { return { query: q, engines: ['wikipedia', 'commons'], note: 'Đề xuất từ tên + đơn vị' }; });
    }
  };
  if (typeof window !== 'undefined' && window) { window.AutoDataEnrichment = AutoDataEnrichment; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = AutoDataEnrichment; }
})();
