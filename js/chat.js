/* ==========================================================================
   My VIETNAM — chat.js  (bản 34 đơn vị hành chính)
   Trợ lý bản địa: lập lịch trình theo gu & ngân sách, điều chỉnh theo mùa mưa,
   vẽ lộ trình lên bản đồ, trả lời câu hỏi thực tế từ cẩm nang 34 đơn vị.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const vnd = (n) => (Math.round(n / 1000) * 1000).toLocaleString('vi-VN') + 'đ';

  /* Nhãn độ tin cậy cho giá vé / giờ mở cửa — xem js/data-confidence.js */
  const DC = window.DataConfidence || null;
  const confValue = (record, kind, fallback) => {
    const d = DC ? DC.describe(record, kind) : null;
    if (d && d.state !== 'missing') return d.value;
    return fallback == null || fallback === '' ? 'chưa có dữ liệu' : fallback;
  };
  const confLabel = (record, kind) => (DC ? DC.label(record, kind) : 'ước tính · chưa xác minh');
  const confFoot = () => (DC ? DC.NOTE : 'Giá vé và giờ mở cửa có thể thay đổi; cần kiểm tra lại trước khi đi.');

  const ALIAS = {
    'hue': 'hue', 'co do': 'hue', 'thua thien': 'hue',
    'da lat': 'lam-dong', 'dalat': 'lam-dong', 'mui ne': 'lam-dong', 'phan thiet': 'lam-dong',
    'phu quoc': 'an-giang', 'ha tien': 'an-giang', 'chau doc': 'an-giang', 'rach gia': 'an-giang',
    'hoi an': 'da-nang', 'my son': 'da-nang', 'cu lao cham': 'da-nang',
    'da nang': 'da-nang', 'danang': 'da-nang',
    'ha noi': 'ha-noi', 'hanoi': 'ha-noi',
    'ha giang': 'tuyen-quang', 'dong van': 'tuyen-quang', 'meo vac': 'tuyen-quang', 'na hang': 'tuyen-quang',
    'sapa': 'lao-cai', 'sa pa': 'lao-cai', 'mu cang chai': 'lao-cai', 'yen bai': 'lao-cai',
    'ha long': 'quang-ninh', 'van don': 'quang-ninh', 'co to': 'quang-ninh', 'yen tu': 'quang-ninh',
    'nha trang': 'khanh-hoa', 'vinh hy': 'khanh-hoa', 'ninh thuan': 'khanh-hoa',
    'saigon': 'tp-hcm', 'sai gon': 'tp-hcm', 'ho chi minh': 'tp-hcm', 'hcm': 'tp-hcm', 'tphcm': 'tp-hcm',
    'vung tau': 'tp-hcm', 'con dao': 'tp-hcm', 'binh duong': 'tp-hcm',
    'can tho': 'can-tho', 'soc trang': 'can-tho', 'hau giang': 'can-tho',
    'ben tre': 'vinh-long', 'tra vinh': 'vinh-long',
    'my tho': 'dong-thap', 'cao lanh': 'dong-thap', 'sa dec': 'dong-thap',
    'bac lieu': 'ca-mau', 'dat mui': 'ca-mau', 'mui ca mau': 'ca-mau',
    'quy nhon': 'gia-lai', 'binh dinh': 'gia-lai', 'pleiku': 'gia-lai', 'bien ho': 'gia-lai',
    'buon ma thuot': 'dak-lak', 'phu yen': 'dak-lak', 'ganh da dia': 'dak-lak',
    'mang den': 'quang-ngai', 'kon tum': 'quang-ngai', 'ly son': 'quang-ngai',
    'phong nha': 'quang-tri', 'son doong': 'quang-tri', 'quang binh': 'quang-tri', 'dong hoi': 'quang-tri',
    'cat ba': 'hai-phong', 'hai duong': 'hai-phong', 'do son': 'hai-phong',
    'trang an': 'ninh-binh', 'tam coc': 'ninh-binh', 'bai dinh': 'ninh-binh',
    'cuc phuong': 'ninh-binh', 'phat diem': 'ninh-binh',
    'moc chau': 'son-la', 'ta xua': 'son-la',
    'mau son': 'lang-son', 'bac son': 'lang-son',
    'dien bien phu': 'dien-bien', 'muong thanh': 'dien-bien',
    'tam dao': 'phu-tho', 'mai chau': 'phu-tho', 'den hung': 'phu-tho', 'hoa binh': 'phu-tho',
    'ba be': 'thai-nguyen', 'tan cuong': 'thai-nguyen', 'bac kan': 'thai-nguyen',
    'bat trang': 'ha-noi', 'duong lam': 'ha-noi', 'ba vi': 'ha-noi', 'chua huong': 'ha-noi',
    'vinh yen': 'bac-ninh', 'bac giang': 'bac-ninh', 'dong ho': 'bac-ninh',
    'pho hien': 'hung-yen', 'thai binh': 'hung-yen', 'chua keo': 'hung-yen',
    'sam son': 'thanh-hoa', 'pu luong': 'thanh-hoa', 'thanh nha ho': 'thanh-hoa',
    'cua lo': 'nghe-an', 'kim lien': 'nghe-an', 'pu mat': 'nghe-an',
    'thien cam': 'ha-tinh', 'ke go': 'ha-tinh',
    'nui ba den': 'tay-ninh', 'dau tieng': 'tay-ninh', 'long an': 'tay-ninh',
    'cat tien': 'dong-nai', 'tri an': 'dong-nai', 'binh phuoc': 'dong-nai',
    'cao bang': 'cao-bang', 'ban gioc': 'cao-bang', 'pac bo': 'cao-bang',
    'lai chau': 'lai-chau', 'o quy ho': 'lai-chau'
  };

  const COST = { 'di-san': 50000, 'thien-nhien': 60000, 'chua-lanh': 40000, 'checkin': 30000, 'am-thuc': 120000, 'bien-dao': 0 };
  const SLOT_LABEL = ['Sáng', 'Chiều', 'Tối'];

  const norm = (s) => String(s || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();

  /* --------------------------------------------------------------- đơn vị */
  function findUnit(q) {
    const n = norm(q);
    const U = window.App.UNITS;
    let best = null, bestLen = 0;
    Object.keys(U).forEach((key) => {
      const u = U[key];
      [u.name].concat(u.formedFrom || []).forEach((s) => {
        const ns = norm(s).replace(/\(.*?\)/g, '').trim();
        if (ns.length >= 3 && n.includes(ns) && ns.length > bestLen) { best = key; bestLen = ns.length; }
      });
      (u.highlights || []).forEach((h) => {
        const ns = norm(h[0]);
        if (ns.length >= 5 && n.includes(ns) && ns.length > bestLen) { best = key; bestLen = ns.length; }
      });
    });
    if (best) return best;
    let hit = null, len = 0;
    Object.keys(ALIAS).forEach((k) => {
      if (n.includes(k) && k.length > len) { hit = ALIAS[k]; len = k.length; }
    });
    return hit;
  }

  function findDestination(q) {
    const n = norm(q);
    let hit = null;
    let shortHit = null;
    window.App.allUnitKeys().forEach((key) => {
      window.App.unitDestinations(key).forEach((it) => {
        const dn = norm(it.dest.name);
        if (dn.length > 4 && n.includes(dn)) { if (!hit) hit = { key, item: it }; return; }
        /* Tên rút gọn 2 từ đầu: "Đại Nội" cho "Đại Nội Huế" — dùng khi không khớp tên đầy đủ. */
        if (shortHit) return;
        const parts = dn.split(' ');
        if (parts.length >= 2) {
          const sn = parts.slice(0, 2).join(' ');
          if (sn.length >= 6 && n.includes(sn)) shortHit = { key, item: it };
        }
      });
    });
    return hit || shortHit;
  }

  /* -------------------------------------------------------------- mùa mưa */
  function rainMonths(key) {
    const u = window.App.UNITS[key] || {};
    const text = (u.bestTime || '') + ' ' + (u.tips || '');
    const out = new Set();
    const re = /(?:mưa|bão)[^.;]{0,45}?tháng\s*(\d{1,2})(?:\s*[–\-]\s*(\d{1,2}))?/gi;
    let m;
    while ((m = re.exec(text))) {
      const a = parseInt(m[1], 10);
      const b = m[2] ? parseInt(m[2], 10) : a;
      for (let i = a; i <= b; i++) out.add(i);
    }
    return Array.from(out);
  }

  /* ---------------------------------------------------------------- parsing */
  function parse(q) {
    const n = norm(q);
    const out = { likes: [] };
    const d = n.match(/(\d+)\s*(ngay|n\b|dem)/);
    if (d) out.days = Math.min(6, Math.max(1, parseInt(d[1], 10)));

    const b = n.match(/(\d+[.,]?\d*)\s*(trieu|tr\b|tr |k\b|nghin|ngan)/);
    if (b) {
      const v = parseFloat(b[1].replace(',', '.'));
      out.budget = /k\b|nghin|ngan/.test(b[2]) ? v * 1000 : v * 1000000;
    }
    const m = n.match(/thang\s*(\d{1,2})/);
    if (m) out.month = parseInt(m[1], 10);

    if (/cap doi|vo chong|nguoi yeu|honeymoon|tinh nhan/.test(n)) out.who = 'cặp đôi';
    else if (/gia dinh|tre nho|tre em|con nho/.test(n)) out.who = 'gia đình có trẻ nhỏ';
    else if (/nhom ban|hoi ban|ban be|phuot/.test(n)) out.who = 'nhóm bạn';
    else if (/mot minh|solo|di rieng/.test(n)) out.who = 'đi một mình';

    if (/chup anh|check-?in|song ao|hinh/.test(n)) out.likes.push('chụp ảnh');
    if (/an |am thuc|an uong|mon ngon|food/.test(n)) out.likes.push('ăn uống');
    if (/nghi duong|resort|thu gian|chua lanh|yen tinh/.test(n)) out.likes.push('nghỉ dưỡng');
    if (/di san|lich su|co kinh|van hoa/.test(n)) out.likes.push('di sản');
    if (/bien|tam bien|lan bien/.test(n)) out.likes.push('biển');
    if (/nui|trek|san may|may/.test(n)) out.likes.push('núi & săn mây');
    return out;
  }

  /* ---------------------------------------------------------- itinerary gen */
  function nearestOrder(items) {
    // Điểm đến từ cẩm nang chuyên sâu không có path bản đồ cũ → giữ thứ tự dữ liệu,
    // không gọi pinPos để tránh lỗi; điểm legacy vẫn được sắp theo khoảng cách.
    const rich = items.filter((it) => !it.path);
    const legacy = items.filter((it) => it.path);
    const pts = legacy.map((it) => ({ it, p: window.App.pinPos(it.path, it.dest) }));
    if (!pts.length) return rich;
    let cur = pts.reduce((a, b) => (a.p.y < b.p.y ? a : b));
    const out = [cur];
    const rest = pts.filter((x) => x !== cur);
    while (rest.length) {
      let bi = 0, bd = Infinity;
      rest.forEach((x, i) => {
        const dx = x.p.x - cur.p.x, dy = x.p.y - cur.p.y;
        const dist = dx * dx + dy * dy;
        if (dist < bd) { bd = dist; bi = i; }
      });
      cur = rest.splice(bi, 1)[0];
      out.push(cur);
    }
    return rich.concat(out.map((x) => x.it));
  }

  const km = (a, b) => Math.hypot(b.x - a.x, b.y - a.y) * 1.5;

  function reasonFor(dest, slot) {
    const cat = dest.cat;
    if (slot === 'Sáng') {
      if (cat === 'checkin') return 'Sáng sớm vắng khách và ánh nắng 7–9h là giờ vàng để chụp.';
      if (cat === 'thien-nhien' || cat === 'chua-lanh') return 'Sương sớm còn trên mặt nước, không khí mát và gần như không có ai.';
      if (cat === 'di-san') return 'Mở cửa từ sớm, đi trước đoàn khách sẽ được không gian riêng.';
      return 'Buổi sáng chợ/quán mới ra lò, đúng vị người bản địa nhất.';
    }
    if (slot === 'Chiều') {
      if (cat === 'di-san') return 'Nắng chiều xiên lên tường son – thời điểm kiến trúc lên màu đẹp nhất.';
      if (cat === 'checkin') return 'Canh 16:00–17:00 để bắt hoàng hôn và ánh vàng.';
      if (cat === 'bien-dao') return 'Chiều là lúc nước ấm và nắng bớt gắt, phù hợp tắm và ngắm hoàng hôn.';
      return 'Đi muộn một chút để tránh nắng, không gian yên hơn.';
    }
    if (cat === 'am-thuc') return 'Các quán mở tới khuya, ăn tối ở đây là trải nghiệm đúng chất.';
    if (cat === 'checkin') return 'Đèn lên sau 18h30, khung cảnh khác hoàn toàn ban ngày.';
    return 'Buổi tối mát và ít khách, dễ đi bộ.';
  }

  function richPool(key) {
    const g = window.RichGuides && window.RichGuides[key];
    if (!g) return [];
    const toItem = (d, i, cat) => ({
      path: null, idx: i, prov: g.unitName,
      dest: {
        name: d.name, cat: cat, open: d.openingHours || '—',
        ticket: d.price || '—', duration: '', dress: '', story: d.tagline || '',
        spots: [], foods: []
      }
    });
    const buckets = { 'di-san': [], 'thien-nhien': [], 'checkin': [], 'am-thuc': [] };
    (g.destinations || []).forEach((d, i) => {
      const cat = d.category === 'di-san' || d.category === 'checkin' ? d.category : 'thien-nhien';
      buckets[cat].push(toItem(d, i, cat));
    });
    (g.restaurants || []).forEach((d, i) => buckets['am-thuc'].push(toItem(d, i, 'am-thuc')));
    // Xen kẽ nhóm để 3 ngày không dồn toàn điểm săn mây hoặc toàn quán ăn.
    const order = ['di-san', 'thien-nhien', 'checkin', 'am-thuc'];
    const out = [];
    let added = true;
    while (added) {
      added = false;
      order.forEach((k) => { if (buckets[k].length) { out.push(buckets[k].shift()); added = true; } });
    }
    return out;
  }

  function buildItinerary(key, opt) {
    const u = window.App.UNITS[key];
    const P = window.App;
    const days = opt.days || 2;
    const who = opt.who || 'nhóm bạn';
    const budget = opt.budget || 0;
    const month = opt.month;

    let pool = richPool(key).concat(P.unitDestinations(key).slice());
    // Mỗi địa điểm chỉ xuất hiện một lần, kể cả khi dữ liệu cũ có bản ghi trùng tên.
    const seenNames = new Set();
    pool = pool.filter((x) => {
      const k = norm(x.dest.name);
      if (seenNames.has(k)) return false;
      seenNames.add(k);
      return true;
    });
    if (opt.likes.includes('ăn uống')) pool.sort((a, b) => (b.dest.cat === 'am-thuc') - (a.dest.cat === 'am-thuc'));
    if (who === 'gia đình có trẻ nhỏ') pool = pool.filter((x) => x.dest.cat !== 'thien-nhien' || x.dest.duration !== 'Nửa ngày');
    if (!pool.length) pool = P.unitDestinations(key).slice();

    const ordered = nearestOrder(pool);
    const rain = rainMonths(key);
    const rainy = month && rain.includes(month);
    if (rainy) {
      const indoor = ordered.filter((x) => x.dest.cat === 'di-san' || x.dest.cat === 'am-thuc');
      const outdoor = ordered.filter((x) => x.dest.cat !== 'di-san' && x.dest.cat !== 'am-thuc');
      ordered.length = 0;
      ordered.push(...indoor, ...outdoor);
    }

    const perDay = Math.max(1, Math.min(3, Math.ceil(ordered.length / days)));
    const plan = [];
    const usedNames = new Set();
    let used = 0;
    const takeNext = () => {
      while (used < ordered.length) {
        const it = ordered[used++];
        const k = norm(it.dest.name);
        if (!usedNames.has(k)) { usedNames.add(k); return it; }
      }
      return null;
    };
    for (let day = 0; day < days; day++) {
      const slots = [];
      for (let s = 0; s < perDay; s++) {
        const it = takeNext();
        if (it) slots.push({ slot: SLOT_LABEL[s], it });
      }
      if (slots.length < 3) {
        const food = ordered.find((x) => x.dest.cat === 'am-thuc' && !usedNames.has(norm(x.dest.name)));
        if (food) { usedNames.add(norm(food.dest.name)); slots.push({ slot: 'Tối', it: food, eat: true }); }
      }
      plan.push(slots);
    }

    let cost = 0, lastPoint = null;
    const travel = [];
    plan.forEach((slots) => {
      slots.forEach((s) => {
        if (!s.it) return;
        cost += s.eat ? 90000 : (COST[s.it.dest.cat] || 40000);
        const p = s.it.path ? P.pinPos(s.it.path, s.it.dest) : null;
        if (p && lastPoint) travel.push(Math.round(km(lastPoint, p) / 5) * 5);
        if (p) lastPoint = p;
      });
      cost += 150000;
    });
    cost += Math.max(1, days - 1) * 250000;

    let html = `<b>Lịch trình ${days} ngày ${Math.max(0, days - 1)} đêm tại ${esc(u.name)}</b><br>
      <span style="color:#6B8388">Cho ${esc(who)}${opt.likes.length ? ', thích ' + esc(opt.likes.join(' + ')) : ''}${budget ? ', ngân sách ' + esc(vnd(budget)) : ''}.</span>`;

    if (rainy) {
      html += `<br><br><span style="color:#D97706">Lưu ý: tháng ${month} nằm trong mùa mưa/bão ở ${esc(u.name)}. Mình xếp điểm trong nhà lên trước và để điểm ngoài trời vào buổi sáng — mưa lớn thường về chiều.</span>`;
    }
    if (who === 'gia đình có trẻ nhỏ') {
      html += `<br><span style="color:#6B8388">Nhịp độ đã giãn ra: mỗi ngày chỉ 2–3 điểm, có khoảng nghỉ trưa.</span>`;
    }

    plan.forEach((slots, i) => {
      html += `<div class="it-day"><h5>Ngày ${i + 1}</h5>`;
      slots.forEach((s) => {
        if (!s.it) return;
        html += `<div class="slot"><i>${s.slot}</i><span><b>${esc(s.it.dest.name)}</b> <span style="color:#8fa3a8">(${esc(s.it.prov)})</span> — ${esc(reasonFor(s.it.dest, s.slot))}</span></div>`;
      });
      html += `</div>`;
    });

    html += `<div class="cost">Ước tính ~${esc(vnd(cost))}/người (vé vào cổng, ăn uống, di chuyển nội vùng, lưu trú).`;
    if (budget && cost > budget) {
      html += `<br>Lưu ý: vượt ngân sách khoảng ${esc(vnd(cost - budget))} — có thể giảm 1 điểm/ngày hoặc đổi sang homestay.`;
    } else if (budget) {
      html += `<br>Còn dư khoảng ${esc(vnd(budget - cost))} để thử đặc sản.`;
    }
    html += `</div>`;

    if (travel.length) {
      const avg = Math.round(travel.reduce((a, b) => a + b, 0) / travel.length / 5) * 5;
      html += `<div class="cost">Thời gian di chuyển giữa các điểm: trung bình ${avg} phút/chặng (đã xếp theo thứ tự gần nhau).</div>`;
    }

    const names = plan.flatMap((slots) => slots.filter((s) => s.it).map((s) => s.it.dest.name)).filter((n, i, a) => a.indexOf(n) === i);
    html += `<button class="save-it" data-save-it="${key}" data-names="${esc(names.join('|'))}">＋ Lưu lịch trình &amp; vẽ đường đi trên bản đồ</button>`;
    return { html, names, cost };
  }

  /* -------------------------------------------------------------- Q&A rules */
  function practicalAnswer(q, key) {
    const n = norm(q);
    const u = key ? window.App.UNITS[key] : null;

    if (/34|sap nhap|don vi hanh chinh|tinh moi/.test(n)) {
      const list = window.App.allUnitKeys().map((k) => window.App.UNITS[k].name).join(', ');
      return `<b>34 đơn vị hành chính từ 01/7/2025</b> (28 tỉnh + 6 thành phố trực thuộc trung ương), gồm:<br><span style="color:#6B8388">${esc(list)}</span><br><br>Bạn chạm lên bản đồ — mỗi đường bao cũ sẽ mở ra đơn vị mới tương ứng, kèm thông tin “hình thành từ” những tỉnh nào.`;
    }

    if (/san bay|airport|phu bai|noi bai|tan son nhat|lien khuong|cam ranh|cat bi/.test(n)) {
      const map = {
        'hue': 'Từ sân bay Phú Bài về trung tâm Huế (~15 km): xe buýt số 2 khoảng 20.000đ, taxi/xe công nghệ 200.000–250.000đ. Rẻ nhất là xe buýt, nhanh nhất là taxi.',
        'da-nang': 'Sân bay Đà Nẵng nằm ngay trong thành phố, cách trung tâm 3 km: grab/taxi 60.000–90.000đ. Về Hội An (~30 km): xe đưa đón 150.000đ/khách, grab khoảng 350.000đ.',
        'ha-noi': 'Từ Nội Bài về phố cổ (~30 km): xe buýt 86 chỉ 45.000đ, taxi 350.000–400.000đ, xe đưa đón sân bay ~180.000đ/khách.',
        'lam-dong': 'Từ Liên Khương về Đà Lạt (~30 km): xe đưa đón sân bay 100.000đ/khách, taxi 450.000đ. Nếu chỉ đi Mũi Né, nên bay vào Tân Sơn Nhất rồi đi xe 3–4 giờ.',
        'an-giang': 'Sân bay Phú Quốc cách Dương Đông ~10 km: taxi 150.000–200.000đ. Đi Hà Tiên/Rạch Giá nên bay tới Rạch Giá hoặc đi tàu cao tốc.',
        'tp-hcm': 'Tân Sơn Nhất cách trung tâm 7 km: grab 100.000–150.000đ, xe buýt 109 chỉ 12.000đ. Vũng Tàu cách Sài Gòn ~100 km, xe khách 2,5 giờ.',
        'khanh-hoa': 'Sân bay Cam Ranh cách Nha Trang ~35 km: xe buýt sân bay 65.000đ, taxi 350.000–450.000đ.'
      };
      return map[key] || 'Bạn bay tới sân bay gần nhất rồi đi xe buýt sân bay hoặc xe công nghệ về trung tâm. Cho mình biết đơn vị, mình sẽ tính chi phí cụ thể.';
    }

    if (/qua|mua gi|dac san mang ve|luu niem/.test(n)) {
      if (!u) return 'Bạn muốn mua quà ở đơn vị nào? Mình có danh sách đặc sản của cả 34 đơn vị.';
      return `<b>Quà mang về ${esc(u.name)}</b><br>${(u.foods || []).slice(0, 6).map((f) => '· ' + esc(f)).join('<br>')}<br><br><span style="color:#6B8388">Nên mua ở chợ trung tâm hoặc cửa hàng lâu năm, tránh mua ở điểm dừng chân ven đường.</span>`;
    }

    if (/khuya|sau 10h|an dem/.test(n)) {
      if (!u) return 'Bạn ở đơn vị nào, và khoảng mấy giờ? Mình sẽ chỉ quán còn mở.';
      const night = window.App.unitDestinations(key).filter((x) => x.dest.cat === 'am-thuc');
      const list = (night.length ? night : window.App.unitDestinations(key).slice(0, 2))
        .map((x) => `· <b>${esc(x.dest.name)}</b> (${esc(x.dest.open)} · ước tính) — ${esc(((x.dest.foods || [])[0] || {}).where || '')}`);
      return `<b>Ăn khuya ở ${esc(u.name)}</b><br>${list.join('<br>')}`;
    }

    if (/ve|gia ve|bao nhieu|phi/.test(n)) {
      if (!u) return 'Bạn quan tâm vé của điểm nào?';
      return `<b>Giá vé tham khảo · ${esc(u.name)}</b> <i>(ước tính, chưa xác minh)</i><br>` +
        window.App.unitDestinations(key).slice(0, 6).map((x) => `· ${esc(x.dest.name)}: ${esc(confValue(x.dest, 'ticket', x.dest.ticket))}`).join('<br>') +
        `<br><small>${esc(confFoot())}</small>`;
    }

    if (/mac|trang phuc|vay|ao dai|quy dinh/.test(n)) {
      if (!u) return 'Tuỳ điểm đến: nơi thờ tự cần kín vai và quần dài.';
      return `<b>Trang phục ở ${esc(u.name)}</b><br>` +
        window.App.unitDestinations(key).slice(0, 4).map((x) => `· <b>${esc(x.dest.name)}</b>: ${esc(x.dest.dress)} — concept: ${esc(x.dest.outfit)}`).join('<br>') +
        `<br><br><span style="color:#6B8388">Lưu ý chung: ${esc(u.tips)}</span>`;
    }

    if (/mua|thoi tiet|nang|bao|thang|nen di/.test(n)) {
      if (!u) return 'Bạn đi tháng nào và tới đâu? Mình sẽ nói rõ mùa mưa/nắng và gợi ý phương án trong nhà.';
      const months = rainMonths(key);
      const rainyNow = months.includes(parse(q).month);
      return `<b>Thời tiết & thời điểm · ${esc(u.name)}</b><br>· Thời điểm nên đi: <b>${esc(u.bestTime)}</b>` +
        (months.length ? `<br>· Mùa mưa/bão rơi vào tháng ${months.join(', ')}.` : '') +
        (rainyNow ? '<br>· Nếu đi đúng mùa mưa: ưu tiên điểm trong nhà, ra ngoài vào buổi sáng, chiều về điểm có mái che.' : '') +
        `<br>· Lưu ý: ${esc(u.tips)}`;
    }

    if (/check-?in|chup anh|dep nhat|goc/.test(n)) {
      if (!u) return 'Bạn muốn check-in ở đơn vị nào?';
      return `<b>Gợi ý check-in · ${esc(u.name)}</b><br>${(u.checkins || []).map((c) => '· ' + esc(c)).join('<br>')}<br><br><span style="color:#6B8388">Bí kíp chi tiết (giờ vàng, góc chụp, trang phục) nằm trong hồ sơ từng địa danh.</span>`;
    }

    if (/an gi|dac san|mon ngon|am thuc/.test(n)) {
      if (!u) return 'Bạn muốn ăn gì ở đơn vị nào?';
      return `<b>Ăn gì ở ${esc(u.name)}</b><br>${(u.foods || []).map((f) => '· ' + esc(f)).join('<br>')}<br><br>Mở “Hồ sơ địa danh” để xem quán cụ thể, giá và địa chỉ chuẩn vị.`;
    }

    if (/chat chem|an toan|lua|gia cao/.test(n)) {
      return 'Vài nguyên tắc an toàn:<br>· Ăn ở quán địa phương đông khách, hỏi giá trước khi gọi.<br>· Mua đặc sản ở chợ hoặc cửa hàng có giá niêm yết.<br>· Đặt xe qua ứng dụng thay vì thoả thuận giá ngoài đường.<br>· Đường đèo (Hà Giang, Sa Pa, Mộc Châu) nên thuê xe số hoặc có tài xế địa phương.';
    }

    return null;
  }

  /* ------------------------------------------------------------------ render */
  const log = $('#chatLog');
  let greeted = false;
  let lastUnit = null;

  const scroll = () => { log.scrollTop = log.scrollHeight; };

  function pushUser(text) {
    const m = document.createElement('div');
    m.className = 'msg user';
    m.textContent = text;
    log.appendChild(m);
    scroll();
  }

  function bindBotActions(m) {
    m.querySelectorAll('[data-save-it]').forEach((b) => {
      b.addEventListener('click', () => {
        const key = b.dataset.saveIt;
        const names = (b.dataset.names || '').split('|').filter(Boolean);
        window.App.addTrip(key, { title: 'Lịch trình AI · ' + window.App.UNITS[key].name, items: names });
        window.App.setRoute(key, names);
        b.disabled = true;
        b.textContent = 'Đã lưu — xem ở Hộ chiếu';
      });
    });
  }

  function pushBubble() {
    const m = document.createElement('div');
    m.className = 'msg bot';
    m.innerHTML = '<span class="typing"><i></i><i></i><i></i></span>';
    log.appendChild(m);
    scroll();
    return m;
  }

  function fillBot(m, html) {
    m.innerHTML = html;
    bindBotActions(m);
    scroll();
  }

  function pushBot(html) {
    const m = pushBubble();
    const delay = Math.min(1400, 380 + html.length * 0.5);
    setTimeout(() => fillBot(m, html), delay);
  }

  function plainToHtml(text) {
    const safe = esc(text);
    return safe.split(/\n{2,}/).map((p) => '<p>' + p.replace(/\n/g, '<br>') + '</p>').join('');
  }

  const history = [];
  function remember(role, content) {
    history.push({ role, content: String(content || '').slice(0, 1200) });
    if (history.length > 8) history.shift();
  }

  /* ---------------------------------------------------------------- routing */
  function answer(text) {
    const q = text;
    const n = norm(q);
    const opt = parse(q);
    const key = findUnit(q) || (opt.days && lastUnit) || null;

    const destHit = findDestination(q);
    if (destHit && /mo cua|gio|ve|mac|o dau|an gi|cach di|toi|thoi gian|bao lau/.test(n)) {
      const x = destHit.item.dest;
      return `<b>${esc(x.name)}</b> · ${esc(destHit.item.prov)} (${esc(window.App.UNITS[destHit.key].name)})<br>
        · Giờ mở cửa: <b>${esc(confValue(x, 'open', x.open))}</b> <i>(${esc(confLabel(x, 'open'))})</i><br>
        · Vé: ${esc(confValue(x, 'ticket', x.ticket))} <i>(${esc(confLabel(x, 'ticket'))})</i> — thời lượng nên ở ${esc(x.duration)}<br>
        · Trang phục: ${esc(x.dress)}<br>
        · Giờ đẹp nhất: ${(x.spots || []).map((s) => `${esc(s.time)} – ${esc(s.place)}`).join('; ') || 'sáng sớm'}<br>
        · Ăn ngay đó: ${(x.foods || []).map((f) => `${esc(f.name)} (${esc(f.price)} — giá tham khảo, ${esc(f.where)})`).join('; ') || 'hỏi mình để biết thêm'}`;
    }

    const wantsPlan = /lich trinh|ke hoach|plan|xep lich|di dau|goi y|tu van|nen di|lam gi|choi gi|may ngay/.test(n) || (opt.days && key);
    if (wantsPlan) {
      if (!key) {
        return `Mình lập lịch trình được ngay — bạn cho mình biết <b>đơn vị</b> (ví dụ Huế, Hà Nội, Ninh Bình, Phú Quốc…), <b>số ngày</b>, <b>đi với ai</b> và <b>ngân sách</b>.<br><br>Thử: <i>“3 ngày 2 đêm ở Ninh Bình cho gia đình có trẻ nhỏ, ngân sách 4 triệu”</i>`;
      }
      lastUnit = key;
      const it = buildItinerary(key, opt);
      setTimeout(() => window.App.setRoute(key, it.names), 300);
      return it.html;
    }

    const prac = practicalAnswer(q, key);
    if (prac) return prac;

    if (key) {
      lastUnit = key;
      const u = window.App.UNITS[key];
      setTimeout(() => window.App.openUnit(key), 250);
      return `<b>${esc(u.name)}</b> — ${esc(u.type)}<br>
        Hình thành từ: ${esc(u.formedFrom.join(' + '))}<br><br>
        ${esc(u.intro)}<br><br>
        · Thời điểm nên đi: <b>${esc(u.bestTime)}</b><br>
        · Điểm nhấn: ${u.highlights.slice(0, 4).map((h) => esc(h[0])).join(', ')}<br>
        · Đặc sản: ${(u.foods || []).slice(0, 5).map((f) => esc(f)).join(', ')}<br><br>
        Bạn muốn mình <b>lập lịch trình</b> cho ${esc(u.name)} không? Chỉ cần nói số ngày và đi với ai.`;
    }

    if (/xin chao|chao ban|hello|hi\b|alo|hey/.test(n)) {
      return 'Chào bạn, mình là My VIETNAM — trợ lý bản địa của bạn. Mình có thể:<br>· Lập lịch trình theo gu, ngân sách, mùa mưa<br>· Giải thích 34 đơn vị hành chính mới hình thành từ những tỉnh nào<br>· Chỉ điểm check-in, đặc sản, thời điểm nên đi của từng nơi<br>· Vẽ lộ trình lên bản đồ<br><br>Bạn đang nghĩ tới miền nào?';
    }

    const picks = [
      'Thử: “2 ngày 1 đêm ở Ninh Bình cho nhóm bạn, ngân sách 2 triệu”',
      'Thử: “Huế tháng 10 mưa thì nên đi đâu?”',
      'Thử: “An Giang có gì chơi ngoài Phú Quốc?”',
      'Thử: “Mua gì làm quà ở Hà Nội?”'
    ];
    return `Mình chưa chắc đã hiểu đúng ý bạn. Bạn thử nói rõ hơn giúp mình — ví dụ đơn vị, số ngày, đi với ai, ngân sách.<br><br>${picks[Math.floor(Math.random() * picks.length)]}`;
  }

  /* ------------------------------------------------------------------- public */
  function open(seedText) {
    if (window.Auth && !window.Auth.require('ai')) return;
    const chat = $('#chat');
    chat.classList.add('open');
    chat.setAttribute('aria-hidden', 'false');
    document.body.classList.add('chat-open');
    if (!greeted) {
      greeted = true;
      pushBot('Chào bạn, mình là <b>My VIETNAM</b> — người bạn bản địa của bạn. Mình đã đọc cẩm nang 34 đơn vị hành chính mới: nói cho mình biết bạn muốn đi đâu, mấy ngày, đi cùng ai và ngân sách bao nhiêu nhé.');
    }
    if (seedText) setTimeout(() => send(seedText), 320);
    else setTimeout(() => $('#chatInput').focus(), 300);
  }

  function close() {
    const chat = $('#chat');
    chat.classList.remove('open');
    chat.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('chat-open');
  }

  async function send(text) {
    const t = (text || '').trim();
    if (!t) return;
    pushUser(t);
    remember('user', t);
    const bubble = pushBubble();
    const planning = /lich trinh|ke hoach|plan|xep lich|di dau|goi y|tu van|nen di|lam gi|choi gi|may ngay/.test(norm(t));
    let ai = null, sources = [];
    if (!planning) try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, window.Auth ? window.Auth.headers() : {}),
        body: JSON.stringify({ message: t, history: history.slice(-6) })
      });
      if (r.ok) {
        const j = await r.json();
        if (j.answer) { ai = j.answer; sources = j.sources || []; }
      }
    } catch (e) {}
    if (ai) {
      const src = sources.length ? `<div class="ai-sources">Dữ liệu: ${sources.slice(0, 4).map((s) => esc(s.name)).join(' · ')}</div>` : '';
      fillBot(bubble, plainToHtml(ai) + src);
      remember('assistant', ai);
      return;
    }
    const local = answer(t);
    setTimeout(() => fillBot(bubble, local), Math.min(700, 220 + t.length * 2));
  }

  const QUICK = [
    '3 ngày 2 đêm ở Huế cho cặp đôi, ngân sách 3 triệu',
    'Huế tháng 10 mưa thì đi đâu?',
    '34 đơn vị hành chính mới gồm những tỉnh nào?',
    'An Giang có gì chơi ngoài Phú Quốc?',
    'Mua gì làm quà ở Hà Nội?',
    'Đại Nội mở cửa mấy giờ?'
  ];

  function initAiStatus() {
    const el = document.getElementById('chatStatus');
    if (!el) return;
    fetch('/api/ai/status', { cache: 'no-store' }).then((r) => r.ok ? r.json() : null).then((j) => {
      if (!j) return;
      if (j.configured) el.innerHTML = '<i class="live-dot"></i> AI thật · ' + esc(j.model || 'model');
      else el.innerHTML = '<i class="live-dot"></i> Rule-based · dữ liệu tĩnh';
    }).catch(() => {});
  }

  function initQuick() {
    const box = $('#chatQuick');
    box.innerHTML = QUICK.map((q) => `<button type="button">${esc(q)}</button>`).join('');
    box.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => send(b.textContent)));
  }

  $('#chatForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#chatInput');
    send(input.value);
    input.value = '';
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#chat').classList.contains('open')) close();
  });

  initQuick();
  initAiStatus();
  /* parse / buildItinerary / rainMonths / COST được mở ra để các module khác
     (Vietnam Discovery, Hộ chiếu 2.0) tái dùng đúng một bộ máy lịch trình. */
  window.Chat = { open, close, send, parse, buildItinerary, rainMonths, COST };
})();
