/* ==========================================================================
   My VIETNAM — i18n.js
   Lớp song ngữ Việt/Anh cho giao diện (nav, hero, bộ lọc, nút) và các nhãn
   dùng chung. Nội dung địa danh tiếng Anh lấy từ Wikipedia khi có; bản ghi
   chưa có bản dịch sẽ hiển thị tiếng Việt kèm ghi chú "EN pending".
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'myvietnam.lang';
  var DICT = {
    vi: {
      'nav.discover': 'Khám phá', 'nav.story': 'Câu chuyện', 'nav.passport': 'Hộ chiếu', 'nav.journey': 'Hành trình',
      'nav.more': 'Thêm', 'nav.ai': 'Hỏi My VIETNAM AI', 'nav.timeline': 'Dòng thời gian',
      'nav.photospot': 'Góc ảnh', 'nav.gallery': 'Thắng cảnh', 'nav.bingo': 'Bingo',
      'nav.planner': 'Lập lịch trình', 'nav.budget': 'Dự toán', 'nav.mapstudio': 'My Map Studio',
      'nav.voice': 'Thuyết minh', 'nav.offline': 'Offline', 'nav.compare': 'So sánh',
      'nav.topics': 'Văn hóa / An toàn', 'nav.dashboard': 'Chất lượng dữ liệu',
      'nav.guide': 'Cẩm nang chi tiết', 'nav.posts': 'Bài viết', 'nav.graph': 'Bản đồ tri thức', 'nav.partner': 'Đối tác',
      'hero.eyebrow': 'Nền tảng du lịch tương tác · Cẩm nang 34 đơn vị hành chính',
      'hero.title': '<span>KHÁM PHÁ VIỆT NAM –</span><span>THEO CÁCH CỦA RIÊNG BẠN</span>',
      'hero.lead': 'LÊN LỊCH TRÌNH CÙNG AI',
      'hero.cta': 'Khám phá ngay', 'hero.progress': 'Hồ sơ khám phá',
      'hero.sub': 'Khám phá Việt Nam theo cách của riêng bạn — rê chuột lên một tỉnh, mở hồ sơ địa danh, xem cẩm nang check-in và để trợ lý AI xếp lịch trình thay bạn.',
      'filters.title': 'Bộ lọc thông minh', 'filters.season': 'Tìm nhanh',
      'filters.search': 'Tìm tỉnh, địa danh, món ăn…',
      'chip.all': 'Tất cả', 'chip.heritage': 'Di sản', 'chip.healing': 'Chữa lành',
      'chip.cloud': 'Săn mây', 'chip.food': 'Ẩm thực', 'chip.sea': 'Biển đảo', 'chip.checkin': 'Check-in',
      'region.bac': 'Miền Bắc', 'region.trung': 'Miền Trung', 'region.nam': 'Miền Nam',
      'common.close': 'Đóng', 'common.back': 'Quay lại', 'common.openMap': 'Mở trên bản đồ',
      'common.askAI': 'Hỏi AI', 'common.source': 'Nguồn', 'common.estimated': 'ước tính · chưa xác minh',
      'common.verified': 'đã xác minh', 'common.unverified': 'chưa xác minh độc lập',
      'common.noData': 'chưa có dữ liệu', 'common.englishPending': 'Bản dịch tiếng Anh đang cập nhật — đang hiển thị nội dung tiếng Việt.'
    },
    en: {
      'nav.discover': 'Discover', 'nav.story': 'Story', 'nav.passport': 'Passport', 'nav.journey': 'Journey',
      'nav.more': 'More', 'nav.ai': 'Ask My VIETNAM AI', 'nav.timeline': 'Timeline',
      'nav.photospot': 'Photo spots', 'nav.gallery': 'Landscapes', 'nav.bingo': 'Bingo',
      'nav.planner': 'Trip planner', 'nav.budget': 'Budget', 'nav.mapstudio': 'My Map Studio',
      'nav.voice': 'Audio guide', 'nav.offline': 'Offline', 'nav.compare': 'Compare',
      'nav.topics': 'Culture / Safety', 'nav.dashboard': 'Data quality',
      'nav.guide': 'Detailed guide', 'nav.posts': 'Posts', 'nav.graph': 'Knowledge graph', 'nav.partner': 'Partners',
      'hero.eyebrow': 'Interactive travel platform · Guide to 34 administrative units',
      'hero.title': '<span>DISCOVER VIETNAM –</span><span>YOUR OWN WAY</span>',
      'hero.lead': 'BUILD YOUR JOURNEY WITH AI',
      'hero.cta': 'Explore now', 'hero.progress': 'Explorer profile',
      'hero.sub': 'Explore Vietnam your own way — hover a province, open a place profile, read the check-in guide and let the assistant build your itinerary.',
      'filters.title': 'Smart filters', 'filters.season': 'Quick search',
      'filters.search': 'Search province, place, dish…',
      'chip.all': 'All', 'chip.heritage': 'Heritage', 'chip.healing': 'Healing',
      'chip.cloud': 'Cloud hunting', 'chip.food': 'Food', 'chip.sea': 'Sea & islands', 'chip.checkin': 'Check-in',
      'region.bac': 'Northern Vietnam', 'region.trung': 'Central Vietnam', 'region.nam': 'Southern Vietnam',
      'common.close': 'Close', 'common.back': 'Back', 'common.openMap': 'Open on map',
      'common.askAI': 'Ask AI', 'common.source': 'Source', 'common.estimated': 'estimate · unverified',
      'common.verified': 'verified', 'common.unverified': 'not independently verified',
      'common.noData': 'no data', 'common.englishPending': 'English translation is being added — showing the Vietnamese source text.'
    }
  };

  var lang = 'vi';
  try { lang = localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch (e) {}

  function t(key, fallback) {
    return (DICT[lang] && DICT[lang][key]) || (DICT.vi[key]) || fallback || key;
  }

  function apply() {
    document.documentElement.lang = lang;
    document.body.classList.toggle('lang-en', lang === 'en');
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n'));
      if (v) el.textContent = v;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n-html'));
      if (v) el.innerHTML = v;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n-ph'));
      if (v) el.setAttribute('placeholder', v);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var v = t(el.getAttribute('data-i18n-aria'));
      if (v) el.setAttribute('aria-label', v);
    });
    document.querySelectorAll('.nav-lang').forEach(function (el) {
      el.textContent = lang === 'en' ? 'VI' : 'EN';
    });
  }

  function setLang(next) {
    lang = next === 'en' ? 'en' : 'vi';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    apply();
    window.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: lang } }));
  }

  window.I18N = {
    get lang() { return lang; },
    t: t, setLang: setLang, apply: apply,
    toggle: function () { setLang(lang === 'vi' ? 'en' : 'vi'); }
  };

  function applyAndNotify() {
    apply();
    try { window.dispatchEvent(new CustomEvent('i18n:change', { detail: { lang: lang } })); } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyAndNotify);
  else applyAndNotify();
})();
