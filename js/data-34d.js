/* My VIETNAM — Cẩm nang 34 đơn vị hành chính · phần 4 (đơn vị 27–34)
   + Bảng ánh xạ 64 đường bao bản đồ cũ → 34 đơn vị mới (từ 01/7/2025). */
(function () {
  const U = {
    /* ═══════════════════════ V. ĐÔNG NAM BỘ ═══════════════════════ */
    'tp-hcm': {
      no: 27, name: 'TP. Hồ Chí Minh', type: 'Thành phố trực thuộc trung ương', region: 'nam',
      formedFrom: ['Bà Rịa – Vũng Tàu', 'Bình Dương', 'TP. Hồ Chí Minh'],
      stamp: 'Landmark 81 · Vũng Tàu',
      intro: 'Siêu đô thị mới gồm Sài Gòn cũ, vùng biển Vũng Tàu, Côn Đảo, các làng nghề, khu công nghiệp của Bình Dương cũ.',
      highlights: [
        ['Dinh Độc Lập, nhà thờ Đức Bà, Bưu điện Trung tâm', 'Cụm di tích ở trung tâm.'],
        ['Phố đi bộ Nguyễn Huệ, chợ Bến Thành', 'Điểm sinh hoạt sầm uất.'],
        ['Chợ Lớn, phố Hoa', 'Khu người Hoa với chùa, chợ.'],
        ['Landmark 81, Bảo tàng Chứng tích Chiến tranh', 'Địa danh nổi bật.'],
        ['Địa đạo Củ Chi', 'Hệ thống địa đạo thời chiến.'],
        ['Cần Giờ', 'Rừng ngập mặn, khu dự trữ sinh quyển.'],
        ['Vũng Tàu', 'Tượng Chúa Kitô, hải đăng, Bãi Sau, Bãi Trước.'],
        ['Hồ Tràm, Hồ Cốc, Long Hải', 'Các bãi biển phía Đông.'],
        ['Côn Đảo', 'Nhà tù Côn Đảo, hòn Bảy Cạnh, Đầm Trầu.'],
        ['Bình Dương cũ', 'Làng gốm Lái Thiêu, Khu du lịch Đại Nam, núi Châu Thới.']
      ],
      checkins: ['Phố đi bộ Nguyễn Huệ về đêm', 'Bưu điện Trung tâm', 'Cầu Ba Son, Landmark 81', 'Bãi Sau Vũng Tàu', 'Phố ẩm thực Vĩnh Khánh', 'Hòn Bảy Cạnh Côn Đảo'],
      foods: ['Hủ tiếu', 'Cơm tấm', 'Bánh mì Sài Gòn', 'Phở', 'Bún mắm', 'Bánh xèo', 'Gỏi cuốn', 'Ốc', 'Cà phê sữa đá', 'Bánh khọt Vũng Tàu', 'Lẩu cá đuối', 'Bưởi Bạch Đằng'],
      bestTime: 'Mùa khô tháng 12 – 4; mùa mưa tháng 5 – 11 thường mưa chiều.',
      tips: 'Giao thông đông, nên dùng xe công nghệ. Côn Đảo cần đặt vé và phòng sớm.',
      tags: ['đô thị', 'biển', 'ẩm thực', 'di sản']
    },
    'dong-nai': {
      no: 28, name: 'Đồng Nai', type: 'Tỉnh', region: 'nam',
      formedFrom: ['Bình Phước', 'Đồng Nai'],
      paths: ['VN-58', 'VN-39'],
      stamp: 'Cát Tiên',
      intro: 'Vùng có Vườn quốc gia Cát Tiên, hồ Trị An, núi Chứa Chan và những vườn điều, vườn bưởi của Đông Nam Bộ.',
      highlights: [
        ['Vườn quốc gia Cát Tiên', 'Rừng nguyên sinh, khu dự trữ sinh quyển.'],
        ['Hồ Trị An', 'Hồ thủy điện lớn.'],
        ['Núi Chứa Chan (Gia Lào)', 'Điểm leo núi nổi tiếng.'],
        ['Khu du lịch Bửu Long', 'Núi, hồ gần Biên Hòa.'],
        ['Thác Mơ, núi Bà Rá (Bình Phước cũ)', 'Thác và núi thắng cảnh.'],
        ['Thác Giang Điền, thác Đứng', 'Các thác nước.'],
        ['Hồ Suối Lam, vườn điều', 'Cảnh quan nông nghiệp.']
      ],
      checkins: ['Rừng Cát Tiên', 'Núi Chứa Chan', 'Hồ Trị An', 'Thác Mơ'],
      foods: ['Bưởi Tân Triều', 'Cá lăng', 'Hạt điều', 'Bánh xèo', 'Lẩu cá', 'Các món từ nông sản địa phương'],
      bestTime: 'Mùa khô tháng 12 – 4.',
      tips: 'Cát Tiên nên đi theo tour hoặc có người dẫn đường.',
      tags: ['rừng', 'núi', 'chữa lành']
    },
    'tay-ninh': {
      no: 29, name: 'Tây Ninh', type: 'Tỉnh', region: 'nam',
      formedFrom: ['Long An', 'Tây Ninh'],
      paths: ['VN-41', 'VN-37'],
      stamp: 'Núi Bà Đen',
      intro: 'Vùng có núi Bà Đen, Tòa Thánh Cao Đài, hồ Dầu Tiếng và vùng Đồng Tháp Mười của Long An cũ.',
      highlights: [
        ['Núi Bà Đen', 'Núi cao nhất Nam Bộ, cáp treo, tượng Phật Bà.'],
        ['Tòa Thánh Cao Đài', 'Kiến trúc độc đáo, nghi lễ trưa.'],
        ['Hồ Dầu Tiếng', 'Hồ nhân tạo lớn.'],
        ['Vườn quốc gia Lò Gò – Xa Mát', 'Rừng và động vật.'],
        ['Làng nổi Tân Lập (Long An cũ)', 'Đồng Tháp Mười, rừng tràm.']
      ],
      checkins: ['Cáp treo núi Bà Đen', 'Tòa Thánh Cao Đài', 'Hồ Dầu Tiếng lúc hoàng hôn', 'Rừng tràm Tân Lập'],
      foods: ['Bánh tráng phơi sương Trảng Bàng', 'Bánh canh Trảng Bàng', 'Muối tôm Tây Ninh', 'Gạo nàng thơm Chợ Đào', 'Thanh long'],
      bestTime: 'Mùa khô tháng 12 – 4; lễ hội Núi Bà vào đầu năm.',
      tips: 'Tòa Thánh có giờ cúng lễ, nên ăn mặc lịch sự khi vào.',
      tags: ['núi', 'di sản', 'ẩm thực']
    },

    /* ═══════════════ VI. ĐỒNG BẰNG SÔNG CỬU LONG ═══════════════ */
    'can-tho': {
      no: 30, name: 'Cần Thơ', type: 'Thành phố trực thuộc trung ương', region: 'nam',
      formedFrom: ['Sóc Trăng', 'Hậu Giang', 'Cần Thơ'],
      paths: ['VN-52', 'VN-73', 'VN-CT'],
      stamp: 'Chợ nổi Cái Răng',
      intro: 'Trung tâm miền Tây với chợ nổi Cái Răng, bến Ninh Kiều và thêm các chùa Khmer của Sóc Trăng, vùng Hậu Giang.',
      highlights: [
        ['Bến Ninh Kiều, cầu đi bộ', 'Bờ sông trung tâm.'],
        ['Chợ nổi Cái Răng', 'Chợ nổi buổi sáng.'],
        ['Nhà cổ Bình Thủy', 'Kiến trúc cổ.'],
        ['Vườn cò Bằng Lăng, làng du lịch Mỹ Khánh', 'Điểm sinh thái.'],
        ['Thiền viện Trúc Lâm Phương Nam', 'Thiền viện lớn.'],
        ['Chùa Dơi, chùa Kh’Leang, chùa Đất Sét (Sóc Trăng)', 'Chùa Khmer nổi tiếng.'],
        ['Cù Lao Dung', 'Cồn sinh thái.'],
        ['Chợ nổi Ngã Bảy, khu bảo tồn Lung Ngọc Hoàng (Hậu Giang)', 'Điểm du lịch sinh thái.']
      ],
      checkins: ['Chợ nổi Cái Răng sáng sớm', 'Cầu đi bộ Ninh Kiều', 'Chùa Dơi', 'Vườn cò Bằng Lăng'],
      foods: ['Lẩu mắm', 'Bánh cống', 'Bún riêu', 'Cá lóc nướng trui', 'Bánh pía Sóc Trăng', 'Bún nước lèo', 'Bún gỏi dà', 'Bánh xèo'],
      bestTime: 'Mùa nước nổi tháng 8 – 11; mùa khô tháng 12 – 4.',
      tips: 'Đi chợ nổi nên đi sớm (khoảng 5 – 8 giờ sáng).',
      tags: ['sông nước', 'ẩm thực', 'thành phố']
    },
    'vinh-long': {
      no: 31, name: 'Vĩnh Long', type: 'Tỉnh', region: 'nam',
      formedFrom: ['Bến Tre', 'Trà Vinh', 'Vĩnh Long'],
      paths: ['VN-50', 'VN-51', 'VN-49'],
      stamp: 'Cồn Phụng · Ao Bà Om',
      intro: 'Vùng của cù lao, vườn dừa, vườn trái cây và các chùa Khmer, kết hợp ba tỉnh ven sông Tiền, sông Hậu.',
      highlights: [
        ['Cù lao An Bình, chợ nổi Trà Ôn', 'Vườn trái cây, nhà vườn.'],
        ['Làng gốm Mang Thít', 'Lò gạch gốm cổ.'],
        ['Nhà cổ Cai Cường', 'Nhà cổ nổi tiếng.'],
        ['Cồn Phụng, Cồn Quy, xứ dừa Bến Tre', 'Du lịch sinh thái.'],
        ['Làng nghề kẹo dừa', 'Làng nghề truyền thống.'],
        ['Ao Bà Om, chùa Âng, chùa Hang (Trà Vinh)', 'Di tích văn hóa Khmer.'],
        ['Biển Ba Động, Cồn Nghêu', 'Biển, nuôi nghêu.']
      ],
      checkins: ['Vườn dừa Bến Tre', 'Chùa Âng', 'Ao Bà Om', 'Lò gạch Mang Thít'],
      foods: ['Bưởi Năm Roi', 'Kẹo dừa', 'Bún suông Trà Vinh', 'Bánh tét lá cẩm', 'Cơm dừa', 'Nem', 'Cá'],
      bestTime: 'Mùa trái cây tháng 5 – 8; mùa khô tháng 12 – 4.',
      tips: 'Nên đi thuyền hoặc xe đạp để khám phá vườn.',
      tags: ['sông nước', 'chữa lành', 'ẩm thực']
    },
    'dong-thap': {
      no: 32, name: 'Đồng Tháp', type: 'Tỉnh', region: 'nam',
      formedFrom: ['Tiền Giang', 'Đồng Tháp'],
      paths: ['VN-46', 'VN-45'],
      stamp: 'Tràm Chim · Sa Đéc',
      intro: 'Vùng của đồng sen, rừng tràm, làng hoa Sa Đéc và các vườn trái cây Tiền Giang cũ, với mùa nước nổi nhiều đặc sản.',
      highlights: [
        ['Vườn quốc gia Tràm Chim', 'Khu bảo tồn sếu đầu đỏ.'],
        ['Rừng tràm Gáo Giồng', 'Rừng ngập nước.'],
        ['Làng hoa Sa Đéc', 'Đẹp nhất dịp Tết.'],
        ['Nhà cổ Huỳnh Thủy Lê', 'Ngôi nhà cổ nổi tiếng.'],
        ['Khu di tích Xẻo Quýt, Gò Tháp', 'Di tích lịch sử, văn hóa.'],
        ['Chùa Vĩnh Tràng (Mỹ Tho)', 'Kiến trúc kết hợp Đông – Tây.'],
        ['Cù lao Thới Sơn, chợ nổi Cái Bè', 'Du lịch sông nước.']
      ],
      checkins: ['Đồng sen Đồng Tháp', 'Rừng tràm Gáo Giồng', 'Làng hoa Sa Đéc', 'Vườn trái cây Cái Bè'],
      foods: ['Hủ tiếu Mỹ Tho', 'Nem Lai Vung', 'Xoài Cao Lãnh', 'Vú sữa Lò Rèn', 'Lẩu cá linh bông điên điển', 'Bánh xèo'],
      bestTime: 'Mùa nước nổi tháng 8 – 11; mùa sen tháng 5 – 8; mùa hoa Tết.',
      tips: 'Vườn quốc gia Tràm Chim nên đi theo hướng dẫn của ban quản lý.',
      tags: ['sông nước', 'chữa lành', 'ẩm thực']
    },
    'an-giang': {
      no: 33, name: 'An Giang', type: 'Tỉnh', region: 'nam',
      formedFrom: ['Kiên Giang', 'An Giang'],
      paths: ['VN-47', 'VN-44'],
      stamp: 'Phú Quốc · Trà Sư',
      intro: 'Tỉnh mới có đảo Phú Quốc, Hà Tiên, Rạch Giá cùng vùng Bảy Núi, Châu Đốc và rừng tràm Trà Sư.',
      highlights: [
        ['Phú Quốc', 'Bãi Sao, Bãi Khem, Hòn Thơm, Dinh Cậu, làng chài Hàm Ninh.'],
        ['Hà Tiên', 'Mũi Nai, chùa Hang, thạch động, núi Pháo Đài.'],
        ['Quần đảo Nam Du, Hòn Sơn', 'Đảo biển còn yên tĩnh.'],
        ['Núi Sam, miếu Bà Chúa Xứ (Châu Đốc)', 'Điểm hành hương lớn.'],
        ['Rừng tràm Trà Sư', 'Rừng tràm đẹp mùa nước nổi.'],
        ['Vườn quốc gia U Minh Thượng', 'Rừng ngập nước.'],
        ['Nhà tù Phú Quốc', 'Di tích lịch sử.']
      ],
      checkins: ['Bãi Sao Phú Quốc', 'Hoàng hôn Dinh Cậu', 'Rừng tràm Trà Sư', 'Núi Sam', 'Mũi Nai Hà Tiên'],
      foods: ['Bún cá Châu Đốc', 'Mắm Châu Đốc', 'Bún kèn', 'Lẩu mắm', 'Gỏi cá trích', 'Ghẹ Hàm Ninh', 'Nước mắm Phú Quốc', 'Tiêu Phú Quốc', 'Bún quậy'],
      bestTime: 'Phú Quốc tháng 11 – 4; Trà Sư mùa nước nổi tháng 9 – 11; Lễ Vía Bà vào tháng 4 âm lịch.',
      tips: 'Phú Quốc đông vào mùa cao điểm; nên đặt vé máy bay và phòng sớm.',
      tags: ['biển', 'di sản', 'ẩm thực']
    },
    'ca-mau': {
      no: 34, name: 'Cà Mau', type: 'Tỉnh', region: 'nam',
      formedFrom: ['Bạc Liêu', 'Cà Mau'],
      paths: ['VN-55', 'VN-59'],
      stamp: 'Đất Mũi',
      intro: 'Địa đầu cực Nam Tổ quốc với Đất Mũi, rừng đước, vườn quốc gia và nhiều nét văn hóa của Bạc Liêu như công tử Bạc Liêu, cánh đồng điện gió.',
      highlights: [
        ['Đất Mũi, Mũi Cà Mau', 'Điểm cực Nam, cột mốc tọa độ quốc gia.'],
        ['Vườn quốc gia Mũi Cà Mau, U Minh Hạ', 'Rừng đước, rừng tràm.'],
        ['Hòn Đá Bạc, Khai Long', 'Điểm ngắm biển.'],
        ['Rừng đước Năm Căn', 'Rừng ngập mặn.'],
        ['Nhà công tử Bạc Liêu', 'Ngôi nhà cổ nổi tiếng.'],
        ['Cánh đồng điện gió Bạc Liêu', 'Điểm check-in.'],
        ['Chùa Xiêm Cán, vườn chim Bạc Liêu', 'Chùa Khmer, vườn chim.'],
        ['Đồng muối Bạc Liêu', 'Cảnh quan độc đáo.']
      ],
      checkins: ['Cột mốc tọa độ quốc gia Đất Mũi', 'Cánh đồng điện gió Bạc Liêu', 'Rừng đước Năm Căn', 'Nhà công tử Bạc Liêu'],
      foods: ['Cua Cà Mau', 'Tôm', 'Cá khô', 'Lẩu mắm', 'Bánh pía Bạc Liêu', 'Bún nước lèo', 'Mật ong U Minh', 'Bồn bồn'],
      bestTime: 'Mùa khô tháng 12 – 4; mùa cua ngon theo từng thời điểm.',
      tips: 'Từ Cà Mau ra Đất Mũi mất khoảng vài giờ, nên có kế hoạch trước.',
      tags: ['biển', 'rừng', 'ẩm thực']
    }
  };
  Object.assign(window.UNITS, U);

  /* ── ánh xạ 64 đường bao bản đồ → 34 đơn vị mới ── */
  const MAP = {
    'VN-01': 'lai-chau', 'VN-02': 'lao-cai', 'VN-03': 'tuyen-quang', 'VN-04': 'cao-bang',
    'VN-05': 'son-la', 'VN-06': 'lao-cai', 'VN-07': 'tuyen-quang', 'VN-09': 'lang-son',
    'VN-13': 'quang-ninh', 'VN-14': 'phu-tho', 'VN-15': 'ha-noi', 'VN-18': 'ninh-binh',
    'VN-20': 'hung-yen', 'VN-21': 'thanh-hoa', 'VN-22': 'nghe-an', 'VN-23': 'ha-tinh',
    'VN-24': 'quang-tri', 'VN-25': 'quang-tri', 'VN-26': 'hue', 'VN-27': 'da-nang',
    'VN-28': 'quang-ngai', 'VN-29': 'quang-ngai', 'VN-30': 'gia-lai', 'VN-31': 'gia-lai',
    'VN-32': 'dak-lak', 'VN-33': 'dak-lak', 'VN-34': 'khanh-hoa', 'VN-35': 'lam-dong',
    'VN-36': 'khanh-hoa', 'VN-37': 'tay-ninh', 'VN-39': 'dong-nai', 'VN-40': 'lam-dong',
    'VN-41': 'tay-ninh', 'VN-43': 'tp-hcm', 'VN-44': 'an-giang', 'VN-45': 'dong-thap',
    'VN-46': 'dong-thap', 'VN-47': 'an-giang', 'VN-49': 'vinh-long', 'VN-50': 'vinh-long',
    'VN-51': 'vinh-long', 'VN-52': 'can-tho', 'VN-53': 'thai-nguyen', 'VN-54': 'bac-ninh',
    'VN-55': 'ca-mau', 'VN-56': 'bac-ninh', 'VN-57': 'tp-hcm', 'VN-58': 'dong-nai',
    'VN-59': 'ca-mau', 'VN-61': 'hai-phong', 'VN-63': 'ninh-binh', 'VN-66': 'hung-yen',
    'VN-67': 'ninh-binh', 'VN-68': 'phu-tho', 'VN-69': 'thai-nguyen', 'VN-70': 'phu-tho',
    'VN-71': 'dien-bien', 'VN-72': 'lam-dong', 'VN-73': 'can-tho', 'VN-CT': 'can-tho',
    'VN-DN': 'da-nang', 'VN-HN': 'ha-noi', 'VN-HP': 'hai-phong', 'VN-SG': 'tp-hcm'
  };
  window.UNIT_OF = MAP;

  /* bổ sung đường bao cho từng đơn vị (nguồn duy nhất là MAP ở trên) */
  Object.keys(MAP).forEach(function (path) {
    const key = MAP[path];
    const u = window.UNITS[key];
    if (!u) return;
    u.paths = u.paths || [];
    if (u.paths.indexOf(path) < 0) u.paths.push(path);
  });
})();
