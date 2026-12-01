/* Gộp nội dung "34 câu chuyện" (PDF người dùng cung cấp) vào STORY,
   giữ ảnh/credit/related/timeline đã sinh từ dữ liệu web. */
(function () {
  'use strict';
  if (!window.STORY || !window.STORY_34) return;
  Object.keys(window.STORY_34).forEach(function (unit) {
    var src = window.STORY_34[unit];
    var dest = window.STORY[unit];
    if (!src || !dest) return;
    dest.tagline = src.tagline || dest.tagline;
    dest.quote = src.quote || '';
    dest.storySource = '34 câu chuyện về 34 tỉnh thành Việt Nam (PDF người dùng cung cấp)';
    (src.chapters || []).forEach(function (ch, i) {
      if (!dest.chapters[i]) {
        dest.chapters.push({ id: ch.id, kicker: ch.kicker, title: ch.title, lead: ch.lead, body: ch.body, timeline: [], related: [] });
        return;
      }
      dest.chapters[i].title = ch.title;
      dest.chapters[i].lead = ch.lead;
      dest.chapters[i].body = ch.body;
    });
  });
})();
