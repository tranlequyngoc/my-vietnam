(function () {
  'use strict';
  const SOURCE_TYPES = ['official', 'guidebook', 'wikipedia', 'commons', 'academic', 'news', 'other'];
  const STATUSES = ['pending', 'needs-review', 'verified', 'rejected', 'stale'];
  const ISO = /^\d{4}-\d{2}-\d{2}$/;
  function isNonEmptyStr(v) { return typeof v === 'string' && v.trim().length > 0; }
  function isObj(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function validateSourceRecord(rec) {
    var errors = [];
    if (!isObj(rec)) return { errors: [{ field: 'root', message: 'bản ghi nguồn không phải đối tượng' }] };
    var p = 'sourceRecord';
    if (!isNonEmptyStr(rec.sourceId)) errors.push({ field: p + '.sourceId', message: 'thiếu sourceId' });
    if (!isNonEmptyStr(rec.sourceType)) errors.push({ field: p + '.sourceType', message: 'thiếu sourceType' });
    else if (SOURCE_TYPES.indexOf(rec.sourceType) === -1) errors.push({ field: p + '.sourceType', message: 'sourceType không hợp lệ' });
    if (!isNonEmptyStr(rec.sourceTitle)) errors.push({ field: p + '.sourceTitle', message: 'thiếu sourceTitle' });
    if (!isNonEmptyStr(rec.sourceUrl)) errors.push({ field: p + '.sourceUrl', message: 'thiếu sourceUrl' });
    if (!isNonEmptyStr(rec.language)) errors.push({ field: p + '.language', message: 'thiếu language' });
    if (!isNonEmptyStr(rec.retrievedAt) || !ISO.test(rec.retrievedAt)) errors.push({ field: p + '.retrievedAt', message: 'retrievedAt sai định dạng YYYY-MM-DD' });
    if (rec.reviewStatus && STATUSES.indexOf(rec.reviewStatus) === -1) errors.push({ field: p + '.reviewStatus', message: 'reviewStatus không hợp lệ' });
    return { errors: errors };
  }
  function validateReviewItem(item) {
    var errors = [];
    if (!isObj(item)) return { errors: [{ field: 'root', message: 'bản ghi hàng chờ không phải đối tượng' }] };
    var p = 'reviewItem';
    if (!isNonEmptyStr(item.id)) errors.push({ field: p + '.id', message: 'thiếu id' });
    if (!isNonEmptyStr(item.type)) errors.push({ field: p + '.type', message: 'thiếu loại bản ghi (destination/food/event/spot)' });
    if (!isNonEmptyStr(item.status)) errors.push({ field: p + '.status', message: 'thiếu status' });
    else if (['pending', 'needs-review', 'approved', 'rejected'].indexOf(item.status) === -1) errors.push({ field: p + '.status', message: 'status không hợp lệ' });
    if (!isNonEmptyStr(item.createdAt)) errors.push({ field: p + '.createdAt', message: 'thiếu createdAt' });
    return { errors: errors };
  }
  const KnowledgeSchema = { version: '1.0.0', SOURCE_TYPES: SOURCE_TYPES, STATUSES: STATUSES, validateSourceRecord: validateSourceRecord, validateReviewItem: validateReviewItem };
  if (typeof window !== 'undefined' && window) { window.KnowledgeSchema = KnowledgeSchema; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = KnowledgeSchema; }
})();
