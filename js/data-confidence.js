/* ==========================================================================
   My VIETNAM — data-confidence.js
   Nhãn độ tin cậy cho các trường dễ biến động (giá vé, giờ mở cửa).

   Nguyên tắc (theo kế hoạch 2.0):
   - Không trình bày giá vé/giờ mở cửa chưa có nguồn chính thức như sự thật.
   - Dữ liệu chuẩn hoá dùng cấu trúc { value, sourceId, checkedAt } và
     verificationStatus/lastVerified; dữ liệu cũ dạng chuỗi chỉ là ước tính.
   - Chỉ trạng thái verified + lastVerified mới được ghi "đã xác minh".
   ========================================================================== */
(function () {
  'use strict';

  var NOTE = 'Giá vé và giờ mở cửa có thể thay đổi. Giá trị chưa gắn nguồn chính thức chỉ là ước tính, cần kiểm tra lại trước khi đi.';

  var FIELD_MAP = {
    ticket: { normalized: 'ticketPrice', legacy: 'ticket' },
    open: { normalized: 'openingHours', legacy: 'open' }
  };

  function isObject(v) {
    return v !== null && typeof v === 'object' && !Array.isArray(v);
  }

  function hasValue(v) {
    return v !== null && v !== undefined && String(v).trim() !== '';
  }

  function describe(record, kind) {
    var cfg = FIELD_MAP[kind];
    if (!cfg || !record) return { state: 'missing', label: 'chưa có dữ liệu', value: null };

    var field = isObject(record[cfg.normalized]) ? record[cfg.normalized] : null;
    if (field) {
      if (!hasValue(field.value)) return { state: 'missing', label: 'chưa có dữ liệu', value: null };
      if (record.verificationStatus === 'verified' && hasValue(record.lastVerified)) {
        return { state: 'verified', label: 'đã xác minh ' + record.lastVerified, value: field.value };
      }
      if (hasValue(field.checkedAt)) {
        return { state: 'review', label: 'chưa xác minh độc lập · kiểm tra ' + field.checkedAt, value: field.value };
      }
      return { state: 'estimated', label: 'ước tính · chưa xác minh', value: field.value };
    }

    var legacy = record[cfg.legacy];
    if (hasValue(legacy)) return { state: 'estimated', label: 'ước tính · chưa xác minh', value: legacy };
    return { state: 'missing', label: 'chưa có dữ liệu', value: null };
  }

  var DataConfidence = {
    version: '1.0.0',
    NOTE: NOTE,
    describe: describe,
    label: function (record, kind) { return describe(record, kind).label; },
    value: function (record, kind) { return describe(record, kind).value; },
    /* Trả về "giá trị · nhãn" đã tính; hàm gọi tự esc() khi chèn HTML. */
    withLabel: function (record, kind) {
      var d = describe(record, kind);
      if (d.state === 'missing') return d.label;
      return String(d.value) + ' · ' + d.label;
    }
  };

  if (typeof window !== 'undefined' && window) window.DataConfidence = DataConfidence;
  if (typeof module !== 'undefined' && module.exports) module.exports = DataConfidence;
})();
