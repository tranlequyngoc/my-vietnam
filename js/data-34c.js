/* My VIETNAM — Cẩm nang 34 đơn vị hành chính · phần 3 (đơn vị 16–26) */
(function () {
  const U = {
    /* ═══════════ III. BẮC TRUNG BỘ VÀ DUYÊN HẢI TRUNG BỘ ═══════════ */
    'thanh-hoa': {
      no: 16, name: 'Thanh Hóa', type: 'Tỉnh', region: 'trung',
      formedFrom: ['Thanh Hóa (giữ nguyên)'],
      paths: ['VN-21'],
      stamp: 'Sầm Sơn · Thành nhà Hồ',
      intro: 'Vùng đất có biển Sầm Sơn, rừng núi Pù Luông, thành nhà Hồ và nhiều di tích lịch sử, thuận tiện từ Hà Nội.',
      highlights: [
        ['Biển Sầm Sơn, Hải Tiến, Hải Hòa', 'Các bãi biển phổ biến của miền Bắc.'],
        ['Pù Luông', 'Ruộng bậc thang, bản làng người Thái, Mường, homestay.'],
        ['Thành nhà Hồ', 'Di sản thế giới UNESCO.'],
        ['Khu di tích Lam Kinh', 'Quê hương nhà Lê, khu lăng mộ các vua Lê.'],
        ['Suối cá thần Cẩm Lương', 'Suối trong, cá lớn.'],
        ['Vườn quốc gia Bến En', 'Hồ, rừng, nghỉ dưỡng.'],
        ['Đền Bà Triệu', 'Di tích tưởng niệm Bà Triệu.']
      ],
      checkins: ['Ruộng bậc thang Pù Luông', 'Cổng thành nhà Hồ', 'Biển Sầm Sơn lúc bình minh', 'Hồ Bến En'],
      foods: ['Nem chua Thanh Hóa', 'Chè lam Phủ Quảng', 'Bánh gai Tứ Trụ', 'Chả tôm', 'Mắm tép', 'Hải sản Sầm Sơn'],
      bestTime: 'Tháng 5 – 8 đi biển; tháng 5 – 6 và 9 – 10 lúa Pù Luông đẹp nhất.',
      tips: 'Sầm Sơn rất đông vào mùa hè, nên đặt phòng sớm. Pù Luông đường nhỏ, cần đi cẩn thận.',
      tags: ['biển', 'núi', 'di sản']
    },
    'nghe-an': {
      no: 17, name: 'Nghệ An', type: 'Tỉnh', region: 'trung',
      formedFrom: ['Nghệ An (giữ nguyên)'],
      paths: ['VN-22'],
      stamp: 'Làng Sen · Cửa Lò',
      intro: 'Quê hương Chủ tịch Hồ Chí Minh, có Cửa Lò, Vườn quốc gia Pù Mát và nhiều cảnh đẹp miền núi phía Tây.',
      highlights: [
        ['Khu di tích Kim Liên (Nam Đàn)', 'Quê nội Bác Hồ, làng Sen và làng Hoàng Trù.'],
        ['Biển Cửa Lò', 'Bãi biển được nhiều gia đình lựa chọn.'],
        ['Đảo Ngư', 'Đảo nhỏ, cảnh đẹp.'],
        ['Vườn quốc gia Pù Mát, Khu dự trữ sinh quyển Tây Nghệ An', 'Rừng nguyên sinh, thác, đa dạng sinh học.'],
        ['Thác Khe Kèm', 'Thác nước giữa rừng.'],
        ['Đền Cuông', 'Điểm tâm linh nổi tiếng.']
      ],
      checkins: ['Làng Sen', 'Biển Cửa Lò', 'Rừng Pù Mát', 'Thác Khe Kèm'],
      foods: ['Cháo lươn', 'Súp lươn', 'Nhút Thanh Chương', 'Tương Nam Đàn', 'Bánh mướt', 'Cam Xã Đoài', 'Mực', 'Hải sản Cửa Lò'],
      bestTime: 'Tháng 5 – 8 đi biển; tránh mùa bão tháng 9 – 11.',
      tips: 'Mùa nóng ở miền Trung gió Lào khá gay gắt vào tháng 6 – 7.',
      tags: ['biển', 'di sản', 'ẩm thực']
    },
    'ha-tinh': {
      no: 18, name: 'Hà Tĩnh', type: 'Tỉnh', region: 'trung',
      formedFrom: ['Hà Tĩnh (giữ nguyên)'],
      paths: ['VN-23'],
      stamp: 'Thiên Cầm',
      intro: 'Vùng đất có nhiều di tích lịch sử, danh nhân và bờ biển còn yên tĩnh, điểm dừng chân giữa Hà Nội và miền Trung.',
      highlights: [
        ['Biển Thiên Cầm', 'Bãi biển nhỏ, yên tĩnh.'],
        ['Ngã ba Đồng Lộc', 'Di tích lịch sử, nơi hy sinh của 10 cô gái thanh niên xung phong.'],
        ['Khu lưu niệm Nguyễn Du (Tiên Điền)', 'Quê hương Đại thi hào Nguyễn Du.'],
        ['Chùa Hương Tích (Hương Sơn)', 'Điểm hành hương nổi tiếng.'],
        ['Vườn quốc gia Vũ Quang, hồ Kẻ Gỗ', 'Rừng, hồ, thiên nhiên.']
      ],
      checkins: ['Biển Thiên Cầm', 'Hồ Kẻ Gỗ', 'Chùa Hương Tích'],
      foods: ['Kẹo cu đơ', 'Bưởi Phúc Trạch', 'Nhút', 'Cam bù', 'Các món hải sản'],
      bestTime: 'Tháng 5 – 8 đi biển; tháng 1 – 3 lễ hội đầu năm.',
      tips: 'Nên kết hợp tham quan di tích khi đi tuyến Bắc – Nam.',
      tags: ['biển', 'di sản']
    },
    'quang-tri': {
      no: 19, name: 'Quảng Trị', type: 'Tỉnh', region: 'trung',
      formedFrom: ['Quảng Bình', 'Quảng Trị'],
      paths: ['VN-24', 'VN-25'],
      stamp: 'Phong Nha · Sơn Đoòng',
      intro: 'Vùng hang động lớn nhất thế giới và những di tích chiến tranh gắn với vĩ tuyến 17, đồng thời có bãi biển dài và các đảo xa bờ.',
      highlights: [
        ['Phong Nha – Kẻ Bàng', 'Di sản thiên nhiên thế giới UNESCO, hệ thống hang động đỗi sộ.'],
        ['Hang Sơn Đoòng', 'Hang động tự nhiên lớn nhất thế giới, chỉ đi theo tour có giấy phép.'],
        ['Động Thiên Đường, động Phong Nha, suối Nước Moọc', 'Các điểm tham quan phổ biến.'],
        ['Biển Nhật Lệ, Bảo Ninh', 'Bãi biển ở thành phố Đồng Hới.'],
        ['Cầu Hiền Lương – sông Bến Hải', 'Di tích lịch sử chia cắt đất nước.'],
        ['Thành cổ Quảng Trị', 'Nơi diễn ra trận đánh 81 ngày đêm năm 1972.'],
        ['Địa đạo Vịnh Mốc', 'Hệ thống địa đạo trong lòng đất.'],
        ['Khe Sanh, nghĩa trang Trường Sơn', 'Di tích chiến tranh.'],
        ['Đảo Cồn Cỏ', 'Đảo xa bờ.']
      ],
      checkins: ['Động Thiên Đường', 'Cầu Hiền Lương', 'Thành cổ Quảng Trị', 'Biển Nhật Lệ', 'Bàu Tró'],
      foods: ['Cháo canh', 'Bánh lọc', 'Bánh bèo', 'Bánh xèo', 'Ram cuốn cải', 'Bánh ướt', 'Cá nướng', 'Hải sản'],
      bestTime: 'Tháng 3 – 8 thời tiết thuận lợi để đi hang động và biển; mùa mưa lũ thường vào tháng 9 – 11.',
      tips: 'Các tour Sơn Đoòng rất hạn chế, cần đặt sớm. Phong Nha có thể ngập khi mưa lớn.',
      tags: ['hang động', 'di sản', 'biển']
    },
    'hue': {
      no: 20, name: 'Huế', type: 'Thành phố trực thuộc trung ương', region: 'trung',
      formedFrom: ['Huế (giữ nguyên)'],
      paths: ['VN-26'],
      stamp: 'Đại Nội · sông Hương',
      intro: 'Cố đô triều Nguyễn với quần thể di tích được UNESCO công nhận, sông Hương, ẩm thực cung đình và biển, đầm phá, đèo Hải Vân.',
      highlights: [
        ['Đại Nội (Hoàng thành Huế)', 'Trung tâm quần thể di tích Cố đô.'],
        ['Lăng Tự Đức, Khải Định, Minh Mạng', 'Các lăng tẩm đẹp nhất xung quanh thành phố.'],
        ['Chùa Thiên Mụ', 'Ngôi chùa cổ bên sông Hương.'],
        ['Sông Hương, cầu Trường Tiền', 'Biểu tượng của thành phố.'],
        ['Đầm Lập An, Lăng Cô', 'Đầm phá, biển, cảnh quan đẹp.'],
        ['Vườn quốc gia Bạch Mã', 'Rừng, thác, núi.'],
        ['Làng hương Thủy Xuân, nhà vườn Kim Long', 'Làng nghề, nhà vườn truyền thống.']
      ],
      checkins: ['Đại Nội', 'Cầu Trường Tiền về đêm', 'Chùa Thiên Mụ', 'Lăng Khải Định', 'Đầm Lập An lúc hoàng hôn'],
      foods: ['Bún bò Huế', 'Cơm hến', 'Bánh bèo – nậm – lọc', 'Bánh khoái', 'Nem lụi', 'Chè Huế', 'Thanh trà', 'Cơm cung đình'],
      bestTime: 'Tháng 2 – 4 ít mưa; mùa mưa dài từ tháng 9 – 12. Festival Huế thường tổ chức định kỳ.',
      tips: 'Nên mặc áo dài hoặc trang phục lịch sự để chụp ảnh ở các lăng tẩm. Huế có nhiều điểm xa nhau, cần thuê xe hoặc tour.',
      tags: ['di sản', 'ẩm thực', 'check-in', 'thành phố']
    },
    'da-nang': {
      no: 21, name: 'Đà Nẵng', type: 'Thành phố trực thuộc trung ương', region: 'trung',
      formedFrom: ['Quảng Nam', 'Đà Nẵng'],
      paths: ['VN-27', 'VN-DN'],
      stamp: 'Cầu Vàng · Hội An',
      intro: 'Thành phố biển hiện đại và đô thị cổ Hội An, Thánh địa Mỹ Sơn, cùng nhiều bãi biển và núi nằm trong cùng thành phố mới.',
      highlights: [
        ['Bà Nà Hills và Cầu Vàng', 'Khu du lịch trên núi, cầu nổi tiếng với đôi bàn tay.'],
        ['Bán đảo Sơn Trà', 'Rừng, hải sản, chùa Linh Ứng, voọc chà vá chân nâu.'],
        ['Ngũ Hành Sơn', 'Quần thể núi đá vôi và chùa, động.'],
        ['Biển Mỹ Khê, An Bàng', 'Các bãi biển đẹp, sạch.'],
        ['Cầu Rồng, cầu sông Hàn', 'Biểu tượng thành phố, cầu Rồng phun lửa, nước cuối tuần.'],
        ['Phố cổ Hội An', 'Di sản thế giới UNESCO, đèn lồng, nhà cổ.'],
        ['Thánh địa Mỹ Sơn', 'Di sản thế giới, tháp Chăm.'],
        ['Cù Lao Chàm', 'Khu dự trữ sinh quyển, lặn biển.'],
        ['Rừng dừa Bảy Mẫu, làng bích họa Tam Thanh', 'Điểm trải nghiệm.'],
        ['Đèo Hải Vân', 'Cung đường đèo nổi tiếng giữa Đà Nẵng và Huế.']
      ],
      checkins: ['Cầu Vàng', 'Phố cổ Hội An về đêm', 'Bán đảo Sơn Trà', 'Biển Mỹ Khê', 'Cầu Rồng', 'Làng bích họa Tam Thanh'],
      foods: ['Mì Quảng', 'Cao lầu', 'Cơm gà Hội An', 'Bánh mì Phượng', 'Bún mắm nêm', 'Bê thui Cầu Mống', 'Bánh xèo', 'Bánh tráng cuốn thịt heo', 'Chè bắp'],
      bestTime: 'Tháng 2 – 5 nắng đẹp; tháng 9 – 12 có thể mưa, bão. Đêm rằm ở Hội An có lễ hội đèn lồng.',
      tips: 'Hội An thu vé tham quan khu phố cổ. Nên đặt phòng sớm vào mùa cao điểm.',
      tags: ['biển', 'di sản', 'ẩm thực', 'thành phố']
    },
    'quang-ngai': {
      no: 22, name: 'Quảng Ngãi', type: 'Tỉnh', region: 'trung',
      formedFrom: ['Kon Tum', 'Quảng Ngãi'],
      paths: ['VN-28', 'VN-29'],
      stamp: 'Lý Sơn · Măng Đen',
      intro: 'Vùng có đảo Lý Sơn nổi tiếng, ruộng muối Sa Huỳnh, vùng cao nguyên Măng Đen và văn hóa Tây Nguyên của Kon Tum cũ.',
      highlights: [
        ['Đảo Lý Sơn', 'Cổng Tò Vò, hang Câu, chùa Hang, cánh đồng tỏi.'],
        ['Sa Huỳnh', 'Ruộng muối, bãi biển, văn hóa Sa Huỳnh.'],
        ['Khu di tích Sơn Mỹ', 'Di tích lịch sử chiến tranh.'],
        ['Măng Đen (Kon Plông)', 'Cao nguyên mát mẻ, thông, hồ, thác Pa Sỹ.'],
        ['Nhà thờ gỗ Kon Tum', 'Kiến trúc Roman kết hợp nhà rông.'],
        ['Nhà rông Kon Klor, cầu treo Kon Klor', 'Văn hóa Ba Na.'],
        ['Ngục Kon Tum', 'Di tích lịch sử.']
      ],
      checkins: ['Cổng Tò Vò', 'Cánh đồng tỏi Lý Sơn', 'Ruộng muối Sa Huỳnh', 'Nhà thờ gỗ Kon Tum', 'Cầu treo Kon Klor'],
      foods: ['Tỏi Lý Sơn', 'Gỏi tỏi', 'Cá bống sông Trà', 'Don Sa Huỳnh', 'Kẹo gương', 'Mạch nha', 'Bánh xèo', 'Sâm Ngọc Linh'],
      bestTime: 'Tháng 3 – 8 đi Lý Sơn; Măng Đen tháng 1 – 4 mát mẻ.',
      tips: 'Cần kiểm tra lịch tàu ra Lý Sơn vì biển có thể động. Măng Đen sương lạnh nên mang áo ấm.',
      tags: ['biển', 'núi', 'chữa lành']
    },
    'khanh-hoa': {
      no: 23, name: 'Khánh Hòa', type: 'Tỉnh', region: 'trung',
      formedFrom: ['Ninh Thuận', 'Khánh Hòa'],
      paths: ['VN-36', 'VN-34'],
      stamp: 'Vịnh Nha Trang',
      intro: 'Nha Trang là trung tâm du lịch biển lớn, kết hợp tháp Chăm, đồng nho và bờ biển hoang sơ của Ninh Thuận cũ.',
      highlights: [
        ['Nha Trang', 'Bãi biển, Vinpearl, tháp Bà Ponagar, hòn Chồng.'],
        ['Hòn Mun, vịnh Nha Trang', 'Lặn biển, tắm biển.'],
        ['Bãi Dài Cam Ranh', 'Bãi biển dài, đẹp.'],
        ['Vịnh Vân Phong, Đại Lãnh', 'Cảnh biển đẹp phía Bắc.'],
        ['Vịnh Vĩnh Hy (Ninh Thuận cũ)', 'Một trong những vịnh đẹp của miền Trung.'],
        ['Tháp Po Klong Garai, làng gốm Bàu Trúc', 'Văn hóa Chăm.'],
        ['Vườn nho Ninh Thuận, đồi cát Nam Cương', 'Nông nghiệp, cảnh quan khô nóng.'],
        ['Hang Rái, Mũi Dinh', 'Cảnh đẹp ven biển.']
      ],
      checkins: ['Tháp Bà Ponagar', 'Hòn Chồng', 'Vịnh Vĩnh Hy', 'Đồi cát Nam Cương', 'Cánh đồng điện gió', 'Làng gốm Bàu Trúc'],
      foods: ['Bún sứa', 'Nem nướng Ninh Hòa', 'Bánh căn', 'Bún cá', 'Hải sản Nha Trang', 'Thịt cừu', 'Nho và táo Ninh Thuận', 'Tỏi Ninh Thuận'],
      bestTime: 'Tháng 2 – 8 biển đẹp; mùa mưa thường vào tháng 10 – 12.',
      tips: 'Nha Trang đông du khách quốc tế, nên đặt phòng sớm. Ninh Thuận nắng nóng, nên mang đồ chống nắng.',
      tags: ['biển', 'di sản', 'ẩm thực']
    },

    /* ═════════════════════════ IV. TÂY NGUYÊN ═════════════════════════ */
    'gia-lai': {
      no: 24, name: 'Gia Lai', type: 'Tỉnh', region: 'trung',
      formedFrom: ['Bình Định', 'Gia Lai'],
      paths: ['VN-31', 'VN-30'],
      stamp: 'Eo Gió · Biển Hồ',
      intro: 'Tỉnh mới nối Tây Nguyên với biển: Quy Nhơn và các bãi biển, tháp Chăm của Bình Định cũ, cùng Biển Hồ, núi lửa Chư Đăng Ya của Pleiku.',
      highlights: [
        ['Quy Nhơn, Eo Gió, Kỳ Co, Hòn Khô', 'Những bãi biển và mũi đá đẹp của Quy Nhơn.'],
        ['Ghềnh Ráng, mộ Hàn Mặc Tử', 'Điểm đến văn hóa.'],
        ['Tháp Đôi, Tháp Bánh Ít', 'Các tháp Chăm cổ.'],
        ['Bảo tàng Quang Trung', 'Quê hương Tây Sơn.'],
        ['Biển Hồ (Pleiku)', 'Hồ nước ngọt trên cao nguyên.'],
        ['Núi lửa Chư Đăng Ya', 'Núi lửa đã tắt, hoa dã quỳ vào mùa.'],
        ['Vườn quốc gia Kon Ka Kinh', 'Rừng nguyên sinh.'],
        ['Thác Phú Cường', 'Thác nước trong khu vực.']
      ],
      checkins: ['Eo Gió', 'Kỳ Co', 'Núi lửa Chư Đăng Ya', 'Biển Hồ', 'Hoa dã quỳ tháng 11'],
      foods: ['Bánh xèo tôm nhảy', 'Bún chả cá Quy Nhơn', 'Bánh ít lá gai', 'Rượu Bàu Đá', 'Phở khô Pleiku', 'Bò một nắng', 'Cơm lam', 'Gà nướng'],
      bestTime: 'Tháng 3 – 8 đi biển Quy Nhơn; tháng 11 – 12 hoa dã quỳ ở Gia Lai.',
      tips: 'Từ Quy Nhơn lên Pleiku khá xa, nên lên kế hoạch di chuyển.',
      tags: ['biển', 'núi', 'check-in']
    },
    'dak-lak': {
      no: 25, name: 'Đắk Lắk', type: 'Tỉnh', region: 'trung',
      formedFrom: ['Phú Yên', 'Đắk Lắk'],
      paths: ['VN-32', 'VN-33'],
      stamp: 'Gành Đá Đĩa · Buôn Ma Thuột',
      intro: 'Thủ phủ cà phê Buôn Ma Thuột kết hợp bờ biển Phú Yên với Gành Đá Đĩa, Mũi Điện — cực Đông của đất liền Việt Nam.',
      highlights: [
        ['Buôn Ma Thuột', 'Bảo tàng Thế giới Cà phê, biệt điện Bảo Đại, quảng trường.'],
        ['Buôn Đôn và Vườn quốc gia Yok Đôn', 'Voi, rừng, văn hóa M’nông.'],
        ['Hồ Lắk', 'Hồ nước ngọt lớn, buôn M’nông.'],
        ['Thác Dray Nur, Dray Sáp', 'Thác nước nổi tiếng.'],
        ['Gành Đá Đĩa (Phú Yên)', 'Cột đá bazan hình lục giác.'],
        ['Mũi Điện (Đại Lãnh)', 'Điểm cực Đông đất liền.'],
        ['Vịnh Xuân Đài, bãi Xép', 'Cảnh biển đẹp, từng làm phim.'],
        ['Tháp Nhạn, Vũng Rô', 'Điểm tham quan ở Phú Yên.']
      ],
      checkins: ['Gành Đá Đĩa', 'Bãi Xép', 'Mũi Điện lúc bình minh', 'Đồi cà phê Buôn Ma Thuột', 'Hồ Lắk'],
      foods: ['Cà phê Buôn Ma Thuột', 'Phở khô', 'Bún đỏ', 'Gà nướng cơm lam', 'Cá ngừ đại dương Phú Yên', 'Sò huyết Ô Loan', 'Bánh canh hẹ', 'Mắt cá ngừ'],
      bestTime: 'Mùa khô tháng 11 – 4; hoa cà phê tháng 2 – 3; biển Phú Yên đẹp tháng 3 – 8.',
      tips: 'Phú Yên và Buôn Ma Thuột cách nhau khoảng vài giờ lái xe. Lễ hội Cà phê Buôn Ma Thuột tổ chức định kỳ.',
      tags: ['biển', 'núi', 'ẩm thực']
    },
    'lam-dong': {
      no: 26, name: 'Lâm Đồng', type: 'Tỉnh', region: 'trung',
      formedFrom: ['Đắk Nông', 'Bình Thuận', 'Lâm Đồng'],
      paths: ['VN-72', 'VN-40', 'VN-35'],
      stamp: 'Đà Lạt · Mũi Né',
      intro: 'Gồm Đà Lạt xứ sương mù, Mũi Né với đồi cát và biển, cùng công viên địa chất núi lửa Đắk Nông của Đắk Nông cũ.',
      highlights: [
        ['Đà Lạt', 'Hồ Xuân Hương, quảng trường Lâm Viên, ga Đà Lạt, chợ Đà Lạt, dinh Bảo Đại, thiền viện Trúc Lâm.'],
        ['Núi Langbiang', 'Điểm ngắm cảnh, văn hóa K’Ho.'],
        ['Thác Datanla, thác Pongour', 'Các thác nổi tiếng.'],
        ['Hồ Tuyền Lâm, đồi chè Cầu Đất', 'Cảnh hồ, đồi chè.'],
        ['Mũi Né, đồi cát bay, suối Tiên', 'Biển và đồi cát nổi tiếng.'],
        ['Phan Thiết, hòn Rơm, bàu Trắng', 'Bãi biển, hồ và đồi cát trắng.'],
        ['Kê Gà, Tà Cú', 'Hải đăng cổ, núi Tà Cú.'],
        ['Công viên địa chất Đắk Nông', 'Hang động núi lửa Krông Nô.']
      ],
      checkins: ['Đồi chè Cầu Đất lúc sáng sớm', 'Hồ Xuân Hương', 'Đồi cát Mũi Né lúc bình minh', 'Bàu Trắng', 'Hoa dã quỳ, hoa anh đào mùa xuân'],
      foods: ['Bánh tráng nướng', 'Kem bơ', 'Lẩu gà lá é', 'Sữa đậu nành nóng', 'Dâu tây', 'Atiso', 'Rượu vang Đà Lạt', 'Nước mắm Phan Thiết', 'Bánh căn', 'Hải sản'],
      bestTime: 'Đà Lạt đẹp nhất tháng 11 – 3 (mùa khô); Mũi Né đẹp tháng 11 – 4; mùa mưa tháng 5 – 10.',
      tips: 'Đà Lạt trời lạnh buổi tối và sáng, nên mang áo khoác. Cuối tuần và dịp lễ thường kẹt xe ở các đèo.',
      tags: ['núi', 'biển', 'check-in', 'chữa lành']
    }
  };
  Object.assign(window.UNITS, U);
})();
