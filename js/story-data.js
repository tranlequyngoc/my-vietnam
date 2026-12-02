/* ==========================================================================
   My VIETNAM — story-data.js
   SINH NỘI DUNG "VIETNAM STORY" CHO CẢ 34 ĐƠN VỊ HÀNH CHÍNH.

   Mỗi đơn vị thành một "chuyến tham quan số" 5 chương:
     1. Vùng đất & con người
     2. Dấu tích & di sản
     3. Thiên nhiên & cảnh sắc
     4. Hương vị bản địa
     5. Hôm nay & thời điểm nên đi
   Nội dung lấy từ chính dữ liệu của web (intro · highlights · foods ·
   bestTime · tips · checkins · hình thành từ), ảnh lấy từ js/photos.js.
   Timeline lịch sử dùng bảng HISTORY viết tay cho các đơn vị có mốc rõ ràng;
   nơi khác dùng mốc sáp nhập 07/2025 (Nghị quyết 202/2025/QH15) — không bịa năm.
   ========================================================================== */
(function () {
  'use strict';

  const U = () => window.App.UNITS;
  const PH = () => window.App.PHOTOS;
  const REGION_LABEL = () => window.App.REGION_LABEL;

  /* ------------------------------------------------------ mốc lịch sử thật */
  /* Chỉ ghi những mốc phổ thông, đã kiểm chứng rộng rãi. */
  const HISTORY = {
    'ha-noi': [
      { y: '1010', t: 'Lý Thái Tổ dời đô từ Hoa Lư về Thăng Long, mở đầu nghìn năm kinh kỳ.' },
      { y: '1076', t: 'Lập Quốc Tử Giám — trường đại học đầu tiên của Việt Nam.' },
      { y: '1831', t: 'Vua Minh Mạng đổi tên Thăng Long thành Hà Nội.' },
      { y: '2010', t: 'Khu di tích Hoàng thành Thăng Long được UNESCO công nhận Di sản văn hoá thế giới.' }
    ],
    'hue': [
      { y: '1802', t: 'Gia Long lên ngôi, chọn Phú Xuân làm kinh đô của triều Nguyễn.' },
      { y: '1804 – 1833', t: 'Xây dựng Kinh thành Huế, Đại Nội và hệ thống lăng tẩm các vua Nguyễn.' },
      { y: '1885', t: 'Kinh thành thất thủ, triều Nguyễn mất quyền tự chủ đối ngoại.' },
      { y: '1945', t: 'Bảo Đại thoái vị tại Ngọ Môn, kết thúc chế độ quân chủ.' },
      { y: '1993', t: 'Quần thể di tích Cố đô Huế được UNESCO công nhận Di sản văn hoá thế giới.' }
    ],
    'dien-bien': [
      { y: '1954', t: 'Chiến dịch Điện Biên Phủ toàn thắng ngày 7/5, kết thúc chiến tranh Đông Dương.' },
      { y: '1994', t: 'Quần thể di tích chiến trường Điện Biên Phủ được xếp hạng di tích quốc gia đặc biệt.' }
    ],
    'ninh-binh': [
      { y: '968', t: 'Đinh Bộ Lĩnh dẹp loạn 12 sứ quân, đặt kinh đô tại Hoa Lư.' },
      { y: '1010', t: 'Lý Thái Tổ dời đô về Thăng Long; Hoa Lư trở thành cố đô.' },
      { y: '2014', t: 'Quần thể danh thắng Tràng An được UNESCO công nhận Di sản thế giới hỗn hợp.' }
    ],
    'quang-tri': [
      { y: '2003', t: 'Vườn quốc gia Phong Nha – Kẻ Bàng được UNESCO công nhận Di sản thiên nhiên thế giới.' },
      { y: '2009', t: 'Hang Sơn Đoòng được công bố — hang động tự nhiên lớn nhất thế giới.' }
    ],
    'quang-ninh': [
      { y: '1994', t: 'Vịnh Hạ Long được UNESCO công nhận Di sản thiên nhiên thế giới.' },
      { y: '2023', t: 'Vịnh Hạ Long – quần đảo Cát Bà được mở rộng công nhận Di sản thế giới.' }
    ],
    'tp-hcm': [
      { y: '1698', t: 'Lê Anh Xuân kinh lý Gia Định, mở mang vùng đất phương Nam.' },
      { y: '1975', t: 'Chiến dịch Hồ Chí Minh toàn thắng ngày 30/4, thống nhất đất nước.' },
      { y: '1976', t: 'Sài Gòn – Gia Định chính thức mang tên Thành phố Hồ Chí Minh.' }
    ],
    'thanh-hoa': [
      { y: '1397', t: 'Hồ Quý Ly xây thành Tây Đô (Thành nhà Hồ) — kinh đô ngắn ngủi của nhà Hồ.' },
      { y: '2011', t: 'Thành nhà Hồ được UNESCO công nhận Di sản văn hoá thế giới.' }
    ],
    'lang-son': [
      { y: '1427', t: 'Chiến thắng Chi Lăng – Xương Giang, kết thúc ách đô hộ nhà Minh.' },
      { y: '1885 – 1896', t: 'Phong trào kháng Pháp của Hoàng Hoa Thám gắn với vùng núi Yên Thế lân cận.' }
    ],
    'tuyen-quang': [
      { y: '1945', t: 'Quốc dân Đại hội họp tại Tân Trào, quyết định Tổng khởi nghĩa giành chính quyền.' }
    ],
    'da-nang': [
      { y: '1306', t: 'Công chúa Huyền Trân về làm dâu Chiêm Thành, mở rộng bờ cõi về phía nam.' },
      { y: '1999', t: 'Phố cổ Hội An và Thánh địa Mỹ Sơn được UNESCO công nhận Di sản văn hoá thế giới.' },
      { y: '2018', t: 'Cầu Vàng – Bà Nà Hills khánh thành, trở thành biểu tượng du lịch mới.' }
    ],
    'dak-lak': [
      { y: '1904', t: 'Người Pháp lập tỉnh Đắk Lắk, mở đầu vùng đất cà phê Tây Nguyên.' },
      { y: '1975', t: 'Chiến thắng Buôn Ma Thuột ngày 10/3, mở màn Chiến dịch Tây Nguyên.' }
    ],
    'an-giang': [
      { y: '1832', t: 'Vua Minh Mạng lập tỉnh An Giang, gắn với vùng Thất Sơn huyền thoại.' },
      { y: '2025', t: 'Hợp nhất An Giang với Kiên Giang, đưa Phú Quốc và Rạch Giá về cùng một đơn vị hành chính.' }
    ],
    'lao-cai': [
      { y: '1903', t: 'Người Pháp khám phá và lập khu nghỉ dưỡng Sa Pa trong sương.' },
      { y: '1909', t: 'Thực dân Pháp đặt chân lên đỉnh Fansipan — nóc nhà Đông Dương.' }
    ]
  };

  /* ---------------------------------------------------------- từ khoá phân loại */
  const HERITAGE = ['di tích', 'chùa', 'đền', 'thành', 'lăng', 'cố đô', 'kinh thành', 'di sản', 'bảo tàng',
    'nhà thờ', 'tháp', 'chiến', 'cách mạng', 'đình', 'miếu', 'quốc tử giám', 'hoàng thành', 'đại nội',
    'thánh địa', 'cung đình', 'dinh thự', 'pháo đài', 'nghĩa trang', 'tượng đài', 'quảng trường'];
  const NATURE = ['núi', 'đèo', 'thác', 'hồ', 'biển', 'vịnh', 'hang', 'rừng', 'suối', 'bãi', 'đảo',
    'cao nguyên', 'ruộng', 'sông', 'đồng bằng', 'vườn quốc gia', 'quần thể', 'đồi', 'cát', 'ghềnh',
    'mũi', 'bán đảo', 'đầm'];

  const has = (text, list) => list.some((k) => text.toLowerCase().indexOf(k) >= 0);
  const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();

  function regionLabel(unit) {
    const u = U()[unit] || {};
    return REGION_LABEL()[u.region] || 'Việt Nam';
  }

  /* Địa danh liên quan: ưu tiên thắng cảnh có ảnh để bấm mở hồ sơ thật. */
  function relatedFor(unit, names) {
    const seen = {};
    const out = [];
    names.forEach((n) => {
      const label = clean(n);
      if (!label || seen[label]) return;
      seen[label] = 1;
      const lm = PH().photoFor ? PH().photoFor(label) : null;
      out.push(lm
        ? { type: 'landmark', slug: lm.slug, label: lm.name }
        : { type: 'unit', unit, label: label });
    });
    return out.slice(0, 4);
  }

  /* Ảnh cho từng chương: xoay vòng ảnh của đơn vị, thiếu thì lấy ảnh miền. */
  function photoPool(unit) {
    const u = U()[unit] || {};
    let pool = (PH().unitPhotos && PH().unitPhotos(unit)) || [];
    if (!pool.length && PH().region) pool = PH().region(u.region) || [];
    if (!pool.length) pool = PH().LANDMARKS || [];
    return pool;
  }

  function chapterImage(pool, i) {
    if (!pool.length) return { img: 'img/logo-mark.png', credit: '' };
    const p = pool[i % pool.length];
    return { img: p.img, credit: p.credit || 'Wikimedia Commons', name: p.name };
  }

  function timelineFor(unit) {
    const u = U()[unit] || {};
    if (HISTORY[unit]) return HISTORY[unit];
    return [{
      y: '07/2025',
      t: 'Hợp nhất ' + (u.formedFrom || []).join(', ') + ' thành ' + u.name +
        ' theo Nghị quyết 202/2025/QH15 về sắp xếp đơn vị hành chính.'
    }];
  }

  /* ------------------------------------------------------------------ dựng */
  function build(unit) {
    const u = U()[unit] || {};
    const hl = (u.highlights || []).map((h) => ({ name: h[0], desc: h[1] }));
    const foods = u.foods || [];
    const checkins = u.checkins || [];
    const pool = photoPool(unit);

    const heritage = hl.filter((h) => has(h.name + ' ' + h.desc, HERITAGE));
    const nature = hl.filter((h) => has(h.name + ' ' + h.desc, NATURE));
    const others = hl.filter((h) => heritage.indexOf(h) < 0 && nature.indexOf(h) < 0);

    const chapters = [];

    /* Chương 1 — Vùng đất & con người */
    chapters.push({
      id: 'dat-nguoi',
      kicker: 'Chương 1',
      title: 'Vùng đất & con người',
      lead: u.intro || '',
      body: [
        `${u.name} là ${u.type === 'Tỉnh' ? 'một tỉnh' : 'một thành phố trực thuộc Trung ương'} thuộc ${regionLabel(unit)}. ` +
        `Đơn vị hành chính này hình thành từ ${(u.formedFrom || []).join(', ')}, mang trong mình ${(u.tags || []).join(' · ')}.`,
        hl.length
          ? `Nhắc tới ${u.name}, người ta nghĩ ngay tới ${hl.slice(0, 3).map((h) => h.name).join(', ')}.`
          : ''
      ].filter(Boolean),
      related: relatedFor(unit, hl.slice(0, 3).map((h) => h.name)),
      timeline: timelineFor(unit),
      ...chapterImage(pool, 0)
    });

    /* Chương 2 — Dấu tích & di sản */
    const her = (heritage.length ? heritage : others.length ? others : hl).slice(0, 4);
    chapters.push({
      id: 'di-san',
      kicker: 'Chương 2',
      title: 'Dấu tích & di sản',
      lead: her.length
        ? `Mỗi lớp đá, mỗi mái ngói ở ${u.name} còn giữ một câu chuyện.`
        : `${u.name} giữ ký ức của mình trong những câu chuyện kể dọc đường.`,
      body: her.map((h) => `${h.name}. ${h.desc}`),
      related: relatedFor(unit, her.map((h) => h.name)),
      timeline: HISTORY[unit] || [],
      ...chapterImage(pool, 1)
    });

    /* Chương 3 — Thiên nhiên & cảnh sắc */
    const nat = (nature.length ? nature : hl.slice(0, 3)).slice(0, 4);
    chapters.push({
      id: 'thien-nhien',
      kicker: 'Chương 3',
      title: 'Thiên nhiên & cảnh sắc',
      lead: `Cảnh sắc ${u.name} đổi màu theo mùa và theo từng giờ trong ngày.`,
      body: nat.map((h) => `${h.name}. ${h.desc}`)
        .concat(checkins.length ? [`Những góc đáng dừng lại: ${checkins.slice(0, 4).join(' · ')}.`] : []),
      related: relatedFor(unit, nat.map((h) => h.name)),
      timeline: [],
      ...chapterImage(pool, 2)
    });

    /* Chương 4 — Hương vị bản địa */
    chapters.push({
      id: 'am-thuc',
      kicker: 'Chương 4',
      title: 'Hương vị bản địa',
      lead: `Ẩm thực ${u.name} là cách người bản địa kể lại vùng đất bằng vị giác.`,
      body: [
        foods.length ? `${foods.slice(0, 6).join(', ')} — mỗi món là một phần ký ức của vùng.` : '',
        foods.length > 6 ? `Còn nhiều hơn thế: ${foods.slice(6).join(', ')}.` : '',
        'Đừng chỉ ăn ở nơi đông khách — ghé chợ sớm, quán hẻm và hỏi người bán món nào đang đúng mùa.'
      ].filter(Boolean),
      related: relatedFor(unit, foods.slice(0, 3)),
      timeline: [],
      ...chapterImage(pool, 3)
    });

    /* Chương 5 — Hôm nay & thời điểm nên đi */
    chapters.push({
      id: 'hom-nay',
      kicker: 'Chương 5',
      title: 'Hôm nay & thời điểm nên đi',
      lead: 'Một chuyến đi trọn vẹn bắt đầu từ việc chọn đúng mùa và biết trước những điều cần lưu ý.',
      body: [
        u.bestTime ? `Thời điểm nên đi: ${u.bestTime}` : '',
        u.tips ? `Lưu ý thực tế: ${u.tips}` : '',
        'Nhịp độ gợi ý: dành ít nhất hai ngày để đi chậm, ở lại một đêm và dậy sớm một lần.'
      ].filter(Boolean),
      related: relatedFor(unit, checkins.slice(0, 3)),
      timeline: [],
      ...chapterImage(pool, 4)
    });

    return {
      unit,
      name: u.name,
      no: u.no,
      region: u.region,
      title: u.name,
      subtitle: [u.type, regionLabel(unit), (u.tags || []).slice(0, 2).join(' · ')].filter(Boolean).join(' · '),
      chapters
    };
  }

  function buildAll() {
    const out = {};
    Object.keys(U()).forEach((k) => { out[k] = build(k); });
    return out;
  }

  if (window.App && window.App.UNITS) {
    window.STORY = buildAll();
  } else {
    document.addEventListener('DOMContentLoaded', () => { window.STORY = buildAll(); });
  }
})();