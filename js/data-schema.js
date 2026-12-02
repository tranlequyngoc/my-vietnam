(function () {
  'use strict';

  const VIET_LAT_MIN = 8.1;
  const VIET_LAT_MAX = 23.4;
  const VIET_LNG_MIN = 102.1;
  const VIET_LNG_MAX = 109.5;

  const STATUSES = ['draft', 'pending', 'needs-review', 'verified', 'rejected', 'outdated', 'disputed', 'stale'];
  const CATEGORIES = ['di-san', 'thien-nhien', 'checkin', 'am-thuc', 'bien-dao', 'chua-lanh'];
  const UNIT_TYPES = ['Tỉnh', 'Thành phố trực thuộc trung ương'];
  const REGIONS = ['bac', 'trung', 'nam'];
  const PRECISIONS = ['exact', 'approximate', 'unknown'];
  const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
  const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  function isStr(v) { return typeof v === 'string'; }
  function isNonEmptyStr(v) { return isStr(v) && v.trim().length > 0; }
  function isArray(v) { return Array.isArray(v); }
  function isNumber(v) { return typeof v === 'number' && Number.isFinite(v); }
  function isPlainObject(v) { return v !== null && typeof v === 'object' && !Array.isArray(v); }
  function isIsoDate(v) { return isStr(v) && ISO_DATE_RE.test(v); }

  function add(errors, field, message) { errors.push({ field, message }); }
  function addWarn(warnings, field, message) { warnings.push({ field, message, level: 'warning' }); }

  function checkRequired(obj, fields, errors, prefix) {
    fields.forEach(function (f) {
      var v = obj[f];
      if (v === null || v === undefined || (isStr(v) && v.trim() === '')) {
        add(errors, (prefix ? prefix + '.' : '') + f, 'trường bắt buộc thiếu hoặc rỗng');
      }
    });
  }

  function checkEnum(obj, field, allowed, errors, prefix) {
    var v = obj[field];
    if (v !== null && v !== undefined && allowed.indexOf(v) === -1) {
      add(errors, (prefix ? prefix + '.' : '') + field, 'giá trị "' + v + '" không nằm trong danh sách cho phép');
    }
  }

  function checkIsoDate(obj, field, errors, prefix) {
    var v = obj[field];
    if (v !== null && v !== undefined && !isIsoDate(v)) {
      add(errors, (prefix ? prefix + '.' : '') + field, 'ngày không đúng định dạng ISO YYYY-MM-DD');
    }
  }

  function checkCoord(obj, field, errors, prefix) {
    var c = obj[field];
    if (c === null || c === undefined) return;
    if (!isPlainObject(c)) { add(errors, (prefix ? prefix + '.' : '') + field, 'tọa độ phải là đối tượng'); return; }
    var lat = c.lat, lng = c.lng, prec = c.precision;
    if (lat !== null && lat !== undefined && (!isNumber(lat) || lat < VIET_LAT_MIN || lat > VIET_LAT_MAX)) {
      add(errors, (prefix ? prefix + '.' : '') + field + '.lat', 'vĩ độ ngoài phạm vi Việt Nam');
    }
    if (lng !== null && lng !== undefined && (!isNumber(lng) || lng < VIET_LNG_MIN || lng > VIET_LNG_MAX)) {
      add(errors, (prefix ? prefix + '.' : '') + field + '.lng', 'kinh độ ngoài phạm vi Việt Nam');
    }
    if (prec !== null && prec !== undefined && PRECISIONS.indexOf(prec) === -1) {
      add(errors, (prefix ? prefix + '.' : '') + field + '.precision', 'precision phải là exact/approximate/unknown');
    }
  }

  function checkSources(arr, errors, prefix) {
    if (!isArray(arr)) { add(errors, (prefix ? prefix + '.' : '') + 'sources', 'sources phải là mảng'); return; }
    arr.forEach(function (s, i) {
      var p = (prefix ? prefix + '.' : '') + 'sources[' + i + ']';
      if (!isPlainObject(s)) { add(errors, p, 'mỗi nguồn phải là đối tượng'); return; }
      if (!isNonEmptyStr(s.sourceType)) add(errors, p + '.sourceType', 'thiếu loại nguồn');
      if (!isNonEmptyStr(s.title)) add(errors, p + '.title', 'thiếu tiêu đề nguồn');
      if (!isNonEmptyStr(s.url)) add(errors, p + '.url', 'thiếu URL nguồn');
      if (!isIsoDate(s.retrievedAt)) add(errors, p + '.retrievedAt', 'ngày truy xuất thiếu hoặc sai định dạng');
    });
  }

  function checkImages(arr, warnings, prefix) {
    if (!isArray(arr)) { addWarn(warnings, (prefix ? prefix + '.' : '') + 'images', 'images phải là mảng'); return; }
    arr.forEach(function (img, i) {
      var p = (prefix ? prefix + '.' : '') + 'images[' + i + ']';
      if (!isPlainObject(img)) { addWarn(warnings, p, 'mỗi ảnh phải là đối tượng'); return; }
      if (isNonEmptyStr(img.url)) {
        if (!isNonEmptyStr(img.creator)) addWarn(warnings, p + '.creator', 'thiếu tác giả ảnh');
        if (!isNonEmptyStr(img.license)) addWarn(warnings, p + '.license', 'thiếu giấy phép ảnh');
        if (!isNonEmptyStr(img.sourceUrl)) addWarn(warnings, p + '.sourceUrl', 'thiếu URL nguồn ảnh');
      }
    });
  }

  function validateUnit(u) {
    var errors = [], warnings = [];
    if (!isPlainObject(u)) return { errors: [{ field: 'root', message: 'bản ghi đơn vị không phải đối tượng' }], warnings: [] };
    var p = 'unit';
    if (!isNonEmptyStr(u.id) || !ID_RE.test(u.id)) add(errors, p + '.id', 'id thiếu hoặc không đúng quy ước kebab-case');
    checkRequired(u, ['name', 'type', 'region', 'formedFrom', 'paths', 'intro', 'bestTime'], errors, p);
    checkEnum(u, 'type', UNIT_TYPES, errors, p);
    checkEnum(u, 'region', REGIONS, errors, p);
    if (!isArray(u.formedFrom) || u.formedFrom.some(function (x) { return !isNonEmptyStr(x); })) add(errors, p + '.formedFrom', 'formedFrom phải là mảng chuỗi tên tỉnh cũ');
    if (!isArray(u.paths) || u.paths.some(function (x) { return !isNonEmptyStr(x); })) add(errors, p + '.paths', 'paths phải là mảng mã đường bao bản đồ');
    return { errors: errors, warnings: warnings };
  }

  function validateDestination(d) {
    var errors = [], warnings = [];
    if (!isPlainObject(d)) return { errors: [{ field: 'root', message: 'bản ghi địa danh không phải đối tượng' }], warnings: [] };
    var p = 'destination';
    if (!isNonEmptyStr(d.id) || !ID_RE.test(d.id)) add(errors, p + '.id', 'id thiếu hoặc không đúng quy ước kebab-case');
    checkRequired(d, ['name', 'unitId', 'category', 'summary', 'verificationStatus'], errors, p);
    checkEnum(d, 'category', CATEGORIES, errors, p);
    checkEnum(d, 'verificationStatus', STATUSES, errors, p);
    checkCoord(d, 'coordinates', errors, p);
    checkIsoDate(d, 'lastVerified', errors, p);
    if (d.relatedEntities !== null && d.relatedEntities !== undefined && !isArray(d.relatedEntities)) add(errors, p + '.relatedEntities', 'relatedEntities phải là mảng');
    if (d.verificationStatus === 'verified') {
      if (!isNonEmptyStr(d.checkedBy)) add(errors, p + '.checkedBy', 'trạng thái verified cần checkedBy');
      if (!isIsoDate(d.lastVerified)) add(errors, p + '.lastVerified', 'trạng thái verified cần lastVerified');
    }
    checkSources(d.sources, errors, p);
    ['openingHours', 'ticketPrice'].forEach(function (k) {
      var v = d[k];
      if (isPlainObject(v)) {
        var pk = p + '.' + k;
        if (v.value !== null && v.value !== undefined && isNonEmptyStr(v.value)) {
          if (!isNonEmptyStr(v.sourceId)) add(errors, pk + '.sourceId', 'giá trị có nhưng thiếu sourceId');
          if (!isIsoDate(v.checkedAt)) add(errors, pk + '.checkedAt', 'giá trị có nhưng thiếu ngày kiểm tra');
        }
      }
    });
    checkImages(d.images, warnings, p);
    return { errors: errors, warnings: warnings };
  }

  function validateFood(f) {
    var errors = [], warnings = [];
    if (!isPlainObject(f)) return { errors: [{ field: 'root', message: 'món ăn không phải đối tượng' }], warnings: [] };
    var p = 'food';
    if (!isNonEmptyStr(f.id)) add(errors, p + '.id', 'thiếu id');
    if (!isNonEmptyStr(f.name)) add(errors, p + '.name', 'thiếu tên món');
    if (!isNonEmptyStr(f.unitId)) add(errors, p + '.unitId', 'thiếu đơn vị gắn với món');
    checkSources(f.sources, errors, p);
    return { errors: errors, warnings: warnings };
  }

  function validateEvent(e) {
    var errors = [], warnings = [];
    if (!isPlainObject(e)) return { errors: [{ field: 'root', message: 'lễ hội không phải đối tượng' }], warnings: [] };
    var p = 'event';
    if (!isNonEmptyStr(e.id)) add(errors, p + '.id', 'thiếu id');
    if (!isNonEmptyStr(e.name)) add(errors, p + '.name', 'thiếu tên lễ hội');
    if (!isNonEmptyStr(e.unitId)) add(errors, p + '.unitId', 'thiếu đơn vị');
    if (!isNonEmptyStr(e.officialSource)) add(errors, p + '.officialSource', 'thiếu nguồn chính thức');
    return { errors: errors, warnings: warnings };
  }

  function validatePhotoSpot(s) {
    var errors = [], warnings = [];
    if (!isPlainObject(s)) return { errors: [{ field: 'root', message: 'photo spot không phải đối tượng' }], warnings: [] };
    var p = 'photoSpot';
    if (!isNonEmptyStr(s.slug)) add(errors, p + '.slug', 'thiếu slug');
    if (!isNonEmptyStr(s.name)) add(errors, p + '.name', 'thiếu tên điểm chụp');
    if (!isNonEmptyStr(s.unit)) add(errors, p + '.unit', 'thiếu đơn vị');
    if (!isArray(s.seasons)) add(errors, p + '.seasons', 'seasons phải là mảng');
    if (!isArray(s.gioDep)) add(errors, p + '.gioDep', 'gioDep phải là mảng');
    return { errors: errors, warnings: warnings };
  }

  function validatePost(post) {
    var errors = [];
    if (!isPlainObject(post)) return { errors: [{ field: 'post', message: 'bài đăng không phải đối tượng' }] };
    var sections = ['destinations', 'food', 'stays', 'stories', 'events', 'guides', 'partners', 'contributions'];
    if (!isNonEmptyStr(post.id)) errors.push({ field: 'post.id', message: 'thiếu id' });
    if (sections.indexOf(post.section) === -1) errors.push({ field: 'post.section', message: 'phần không hợp lệ' });
    if (!isNonEmptyStr(post.title)) errors.push({ field: 'post.title', message: 'thiếu tiêu đề' });
    if (['published', 'draft', 'archived'].indexOf(post.status) === -1) errors.push({ field: 'post.status', message: 'trạng thái không hợp lệ' });
    /* Nguồn/ngày kiểm tra là khuyến khích, không bắt buộc để đăng.
       Bài thiếu các trường này được hiển thị nhãn "chưa xác minh". */
    return { errors: errors };
  }

  function runAll(input) {
    var units = Array.isArray(input.units) ? input.units : [];
    var destinations = Array.isArray(input.destinations) ? input.destinations : [];
    var foods = Array.isArray(input.foods) ? input.foods : [];
    var events = Array.isArray(input.events) ? input.events : [];
    var spots = Array.isArray(input.spots) ? input.spots : [];

    var errors = [], warnings = [];
    var seenUnitIds = new Set();

    units.forEach(function (u, i) {
      var p = 'units[' + i + ']';
      var r = validateUnit(u);
      r.errors.forEach(function (e) { errors.push(Object.assign({ field: p + (e.field ? '.' + e.field : '') }, e)); });
      r.warnings.forEach(function (w) { warnings.push(Object.assign({ field: p + (w.field ? '.' + w.field : '') }, w)); });
      if (isNonEmptyStr(u.id)) {
        if (seenUnitIds.has(u.id)) add(errors, p + '.id', 'id đơn vị trùng: ' + u.id);
        seenUnitIds.add(u.id);
      }
    });

    var seenDestIds = new Set();
    destinations.forEach(function (d, i) {
      var p = 'destinations[' + i + ']';
      var r = validateDestination(d);
      r.errors.forEach(function (e) { errors.push(Object.assign({ field: p + (e.field ? '.' + e.field : '') }, e)); });
      r.warnings.forEach(function (w) { warnings.push(Object.assign({ field: p + (w.field ? '.' + w.field : '') }, w)); });
      if (isNonEmptyStr(d.id)) {
        if (seenDestIds.has(d.id)) add(errors, p + '.id', 'id địa danh trùng: ' + d.id);
        seenDestIds.add(d.id);
      }
    });

    foods.forEach(function (f, i) {
      var p = 'foods[' + i + ']';
      var r = validateFood(f);
      r.errors.forEach(function (e) { errors.push(Object.assign({ field: p + (e.field ? '.' + e.field : '') }, e)); });
    });
    events.forEach(function (e, i) {
      var p = 'events[' + i + ']';
      var r = validateEvent(e);
      r.errors.forEach(function (e) { errors.push(Object.assign({ field: p + (e.field ? '.' + e.field : '') }, e)); });
    });
    spots.forEach(function (s, i) {
      var p = 'spots[' + i + ']';
      var r = validatePhotoSpot(s);
      r.errors.forEach(function (e) { errors.push(Object.assign({ field: p + (e.field ? '.' + e.field : '') }, e)); });
    });

    return {
      ok: errors.length === 0,
      errorCount: errors.length,
      warningCount: warnings.length,
      errors: errors,
      warnings: warnings,
      counts: { units: units.length, destinations: destinations.length, foods: foods.length, events: events.length, spots: spots.length }
    };
  }

  var DataSchema = {
    version: '1.0.0',
    STATUSES: STATUSES,
    CATEGORIES: CATEGORIES,
    UNIT_TYPES: UNIT_TYPES,
    REGIONS: REGIONS,
    validateUnit: validateUnit,
    validateDestination: validateDestination,
    validateFood: validateFood,
    validateEvent: validateEvent,
    validatePhotoSpot: validatePhotoSpot,
    validatePost: validatePost,
    runAll: runAll
  };

  if (typeof window !== 'undefined' && window) { window.DataSchema = DataSchema; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = DataSchema; }
})();
