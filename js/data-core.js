/* ==========================================================================
   My VIETNAM — DỮ LIỆU CHI TIẾT (Giai đoạn 1: 6 điểm sáng đại diện 3 miền)
   Mỗi tỉnh gồm: định danh · danh mục địa danh · cẩm nang check-in ·
   bản đồ ẩm thực · lịch trình mẫu · bingo bản địa · âm thanh nền.
   Toạ độ ghim (rx, ry) là toạ độ tương đối 0–1 trong khung bao của tỉnh.
   ========================================================================== */
window.PROVINCES = window.PROVINCES || {};

Object.assign(window.PROVINCES, {
  /* ------------------------------------------------------------------ HÀ NỘI */
  'VN-HN': {
    name: 'Hà Nội',
    region: 'bac',
    nickname: 'Thành phố ngàn năm',
    slogan: 'Nơi mỗi góc phố là một tầng ký ức',
    keywords: ['Di sản', 'Cà phê', 'Phố cổ'],
    temp: 26,
    filters: ['di-san', 'am-thuc', 'checkin', 'chua-lanh'],
    sound: 'city',
    stamp: { icon: '🏯', label: 'Khuê Văn Các' },
    quick: {
      best: 'Tháng 10 – 11 (thu vàng, trời se lạnh) hoặc tháng 3 – 4',
      transport: 'Xe buýt + taxi/xe công nghệ, phố cổ nên đi bộ',
      budget: '900.000 – 1.500.000đ/người/ngày',
      days: '2 – 3 ngày'
    },
    intro: 'Hà Nội là lớp trầm tích của nghìn năm: thành quách Lý – Trần nằm dưới những tán sấu, quán cà phê chui trong ngõ nhỏ, và nhịp sống chậm rãi của người Tràng An vẫn giữ nguyên sau bao lần đổi thay.',
    destinations: [
      {
        name: 'Hoàng thành Thăng Long',
        cat: 'di-san',
        rx: 0.5, ry: 0.52,
        story: 'Di sản văn hoá thế giới 1.000 năm tuổi, nơi các triều đại Lý – Trần – Lê đặt nền móng cho kinh đô Thăng Long. Dưới mặt đất là các lớp khảo cổ xếp chồng như một cuốn sử đá.',
        open: '08:00 – 17:00 (đóng thứ Hai)',
        ticket: '30.000đ/lượt',
        duration: '1,5 – 2 tiếng',
        dress: 'Trang phục lịch sự, không mặc quá ngắn',
        spots: [
          { time: '16:30', place: 'Đoan Môn nhìn thẳng về Cột cờ Hà Nội', note: 'Nắng xiên vàng, khung cổng đôi rất cân' },
          { time: '08:00', place: 'Hành lang khảo cổ 18 Hoàng Diệu', note: 'Vắng khách nhất, ánh sáng mềm' }
        ],
        outfit: 'Áo dài ngũ thân hoặc sơ mi trắng – be, tránh gam màu chói',
        quiet: 'Sau 15:30 khách đoàn đã về gần hết',
        foods: [
          { name: 'Bún chả Hương Liên', taste: 'Chả nướng than hoa, nước dùng chua ngọt thanh', price: '50.000đ', where: '24 Lê Văn Hưu, cách 1,2 km' },
          { name: 'Cà phê trứng Giảng', taste: 'Kem trứng béo mịn phủ lên cà phê đặc', price: '35.000đ', where: '39 Nguyễn Hữu Huân' }
        ]
      },
      {
        name: 'Hồ Hoàn Kiếm & Phố cổ',
        cat: 'checkin',
        rx: 0.64, ry: 0.58,
        story: 'Trái tim của Hà Nội: hồ xanh giữa phố, Tháp Bút – Đài Nghiên, cầu Thê Húc sơn đỏ, và 36 phố phường phía bắc vẫn bán đúng thứ mà tên phố đã ghi.',
        open: 'Cả ngày; phố đi bộ tối thứ Sáu – Chủ nhật',
        ticket: 'Miễn phí (đền Ngọc Sơn 30.000đ)',
        duration: '2 – 3 tiếng',
        dress: 'Thoải mái, giày đi bộ',
        spots: [
          { time: '06:00', place: 'Góc hồ phía Hàng Khay', note: 'Sương sớm, người tập thể dục, rất Hà Nội' },
          { time: '19:00', place: 'Cầu Thê Húc lên đèn', note: 'Đỏ son nổi trên nền nước đen' }
        ],
        outfit: 'Sơ mi linen trắng hoặc set đồ be – nâu, mũ mềm',
        quiet: 'Buổi trưa các ngày trong tuần',
        foods: [
          { name: 'Phở Thìn Lò Đúc', taste: 'Nước dùng béo, thịt bò tái lăn hành', price: '60.000đ', where: '13 Lò Đúc' },
          { name: 'Bánh mì phố cổ', taste: 'Vỏ giòn, pate gan và rau thơm', price: '25.000đ', where: 'Hàng Bạc' },
          { name: 'Chè Hàng Cân', taste: 'Chè khúc bạch, chè thập cẩm mát lạnh', price: '20.000đ', where: 'Hàng Cân' }
        ]
      },
      {
        name: 'Văn Miếu – Quốc Tử Giám',
        cat: 'di-san',
        rx: 0.47, ry: 0.62,
        story: 'Trường đại học đầu tiên của Việt Nam (1076), nơi 82 bia đá tiến sĩ ghi tên những người đỗ đạt dưới các triều Lê – Mạc. Một không gian rất tĩnh giữa phố.',
        open: '08:00 – 17:00',
        ticket: '30.000đ',
        duration: '1 – 1,5 tiếng',
        dress: 'Lịch sự, kín vai',
        spots: [
          { time: '09:00', place: 'Sân bia tiến sĩ', note: 'Ánh sáng dịu, ít khách nước ngoài buổi sáng' },
          { time: '16:00', place: 'Khuê Văn Các', note: 'Biểu tượng trên tờ 100.000đ' }
        ],
        outfit: 'Áo dài trắng hoặc áo the khăn xếp nếu muốn concept học trò xưa',
        quiet: 'Đầu giờ chiều (13:00 – 14:00)',
        foods: [
          { name: 'Bún ốc Văn Miếu', taste: 'Nước dùng chua nhẹ, ốc giòn', price: '40.000đ', where: 'Ngõ Văn Chương' },
          { name: 'Trà chanh nhà thờ', taste: 'Trà xanh đá, quất, đường mía', price: '15.000đ', where: 'Phố Nhà Thờ' }
        ]
      },
      {
        name: 'Hồ Tây & Làng hoa Quảng An',
        cat: 'chua-lanh',
        rx: 0.33, ry: 0.3,
        story: 'Vành đai xanh lớn nhất nội thành, nơi người Hà Nội ra ngắm hoàng hôn, đạp xe ven hồ và mua hoa tươi từ chợ đêm Quảng An – chợ hoa lớn nhất thành phố.',
        open: 'Cả ngày; chợ hoa nhóm từ 23:00 – 04:00',
        ticket: 'Miễn phí',
        duration: '2 tiếng',
        dress: 'Thoáng, có thể đi xe đạp',
        spots: [
          { time: '17:30', place: 'Đường Thanh Niên ven hồ', note: 'Hoàng hôn tím trên mặt hồ' },
          { time: '02:00', place: 'Chợ hoa Quảng An', note: 'Một Hà Nội rất khác, đầy hương và tiếng rao' }
        ],
        outfit: 'Đồ thể thao nhẹ hoặc váy hoa nhỏ',
        quiet: 'Sáng sớm các ngày trong tuần',
        foods: [
          { name: 'Bánh tôm Hồ Tây', taste: 'Tôm tươi chiên giòn, ăn cùng rau sống', price: '45.000đ', where: '52 Thanh Niên' },
          { name: 'Kem Tràng Tiền', taste: 'Kem cốm, kem đậu xanh truyền thống', price: '20.000đ', where: '35 Tràng Tiền' }
        ]
      },
      {
        name: 'Lăng Chủ tịch Hồ Chí Minh',
        cat: 'di-san',
        rx: 0.42, ry: 0.33,
        story: 'Quần thể Ba Đình: lăng, nhà sàn, ao cá và vườn cây – nơi lưu giữ một phần ký ức thế kỷ 20 của Việt Nam trong không gian tĩnh lặng nhất Hà Nội.',
        open: '07:30 – 10:30, thứ Ba – thứ Năm, cuối tuần',
        ticket: 'Miễn phí (gửi đồ 10.000đ)',
        duration: '1,5 tiếng',
        dress: 'Kín vai, quần dài quá gối, không đội mũ trong lăng',
        spots: [
          { time: '07:30', place: 'Đường dẫn vào lăng', note: 'Hàng cây rợp, ánh sáng chếch' },
          { time: '10:00', place: 'Nhà sàn Bác Hồ', note: 'Gỗ mộc, vườn cây, rất yên' }
        ],
        outfit: 'Trắng – đen tối giản',
        quiet: 'Ngay 07:30 là lúc ít đoàn nhất',
        foods: [
          { name: 'Bún bò Nam Bộ', taste: 'Bún trộn, thịt bò xào, nước mắm chua ngọt', price: '45.000đ', where: '67 Hàng Điếu' },
          { name: 'Cà phê muối', taste: 'Vị mặn nhẹ của kem muối trên nền robusta', price: '30.000đ', where: 'Ngõ 6 Hàng Bún' }
        ]
      },
      {
        name: 'Làng gốm Bát Tràng',
        cat: 'checkin',
        rx: 0.88, ry: 0.8,
        story: 'Làng gốm 500 năm bên sông Hồng, vẫn nung những lò củi thủ công. Du khách có thể nặn thử một chiếc chén trên bàn xoay trong 20 phút.',
        open: '08:00 – 18:00',
        ticket: 'Miễn phí; lớp nặn thử 50.000 – 80.000đ',
        duration: 'Nửa ngày',
        dress: 'Đồ dễ bẩn/đeo tạp dề khi nặn',
        spots: [
          { time: '15:00', place: 'Ngõ gốm cổ', note: 'Tường gạch, chum sành xếp lớp rất đẹp' },
          { time: '16:30', place: 'Bến sông Hồng', note: 'Nắng chiều trên mặt nước' }
        ],
        outfit: 'Đồ bụi, tông đất nung',
        quiet: 'Ngày thường',
        foods: [
          { name: 'Bánh tẻ làng', taste: 'Bánh gạo mềm, nhân thịt mộc nhĩ', price: '15.000đ', where: 'Chợ Bát Tràng' }
        ]
      }
    ],
    bingo: [
      'Uống cà phê trứng ở ngõ nhỏ',
      'Đi bộ quanh hồ Hoàn Kiếm lúc 6h sáng',
      'Ăn bún chả trưa',
      'Ngắm hoàng hôn Hồ Tây',
      'Xem ca trù trong đêm',
      'Đi chợ hoa Quảng An ban đêm',
      'Thử một món trong ngõ không tên',
      'Bắt xe buýt một chuyến',
      'Nặn thử gốm Bát Tràng'
    ]
  },

  /* ---------------------------------------------------------------- HÀ GIANG */
  'VN-03': {
    name: 'Hà Giang',
    region: 'bac',
    nickname: 'Cao nguyên đá',
    slogan: 'Đi để thấy mình nhỏ lại trước núi',
    keywords: ['Cực Bắc', 'Đèo hiểm', 'Hoa tam giác mạch'],
    temp: 19,
    filters: ['san-may', 'thien-nhien', 'checkin', 'phieu-luu'],
    sound: 'wind',
    stamp: { icon: '⛰️', label: 'Cột cờ Lũng Cú' },
    quick: {
      best: 'Tháng 9 – 11 (tam giác mạch) hoặc tháng 2 – 3 (mận nở)',
      transport: 'Xe máy hoặc ô tô tự lái; thường xuất phát từ Hà Nội 6–7 tiếng',
      budget: '700.000 – 1.100.000đ/người/ngày',
      days: '3 – 4 ngày'
    },
    intro: 'Hà Giang là mảnh đất của đá: đá xếp thành tường rào, đá chia ruộng, và cả những căn nhà trình tường. Nhưng giữa đá vẫn có mận nở trắng, có sông Nho Quế xanh ngắt và những cung đèo khiến người ta nhớ mãi.',
    destinations: [
      {
        name: 'Đèo Mã Pí Lèng & Hẻm Tu Sản',
        cat: 'thien-nhien',
        rx: 0.55, ry: 0.5,
        story: 'Một trong tứ đại đỉnh đèo của Việt Nam, đổ xuống vực sông Nho Quế sâu hàng trăm mét. Hẻm Tu Sản là hẻm vực sâu nhất Đông Nam Á – chỉ có thể hiểu khi đứng đó.',
        open: 'Cả ngày (không nên đi khi trời mưa lớn)',
        ticket: 'Miễn phí; thuyền hẻm Tu Sản 100.000đ',
        duration: '2 – 3 tiếng',
        dress: 'Áo gió, mũ bảo hiểm khi chạy xe',
        spots: [
          { time: '06:30', place: 'Điểm dừng Mã Pí Lèng', note: 'Biển mây dưới chân, ít khách' },
          { time: '15:00', place: 'Bến thuyền hẻm Tu Sản', note: 'Ánh nắng đổ đáy vực, nước xanh ngọc' }
        ],
        outfit: 'Áo khoác màu ấm (đỏ/ố vàng) nổi bật trên đá xám',
        quiet: 'Sáng sớm trước 7h',
        foods: [
          { name: 'Cháo ấu tẩu', taste: 'Béo nhẹ, hơi đắng, ấm bụng', price: '35.000đ', where: 'Đồng Văn' },
          { name: 'Mèn mén', taste: 'Bột ngô hấp mịn ăn cùng thắng cố', price: '20.000đ', where: 'Chợ Mèo Vạc' }
        ]
      },
      {
        name: 'Cột cờ Lũng Cú',
        cat: 'di-san',
        rx: 0.62, ry: 0.08,
        story: 'Điểm cực Bắc thiêng liêng của Tổ quốc, nơi lá cờ rộng 54 m² – mỗi m² tượng trưng cho một dân tộc anh em – tung bay trên đỉnh Rồng.',
        open: '07:00 – 17:30',
        ticket: '25.000đ (xe điện 20.000đ)',
        duration: '1 – 1,5 tiếng',
        dress: 'Giày bám tốt, lịch sự',
        spots: [
          { time: '16:00', place: 'Chân cột cờ', note: 'Nắng chếch, ít đoàn' },
          { time: '07:30', place: 'Bậc thang 300 bậc', note: 'Sương sớm và yên tĩnh' }
        ],
        outfit: 'Sơ mi trắng – quần jean',
        quiet: 'Sáng sớm',
        foods: [
          { name: 'Cơm lam', taste: 'Gạo nếp nướng trong ống tre, dẻo thơm', price: '25.000đ', where: 'Lũng Cú' }
        ]
      },
      {
        name: 'Dinh thự họ Vương',
        cat: 'di-san',
        rx: 0.6, ry: 0.22,
        story: 'Dinh thự của vua Mèo Vương Chí Sình, kiến trúc H,K,Mông – Pháp – Hán trộn lẫn, nhìn được cả thung lũng Sà Phìn từ sân thượng.',
        open: '07:00 – 17:00',
        ticket: '20.000đ',
        duration: '1 tiếng',
        dress: 'Lịch sự',
        spots: [
          { time: '09:00', place: 'Sân thượng dinh', note: 'Nhìn xuống thung lũng đá' }
        ],
        outfit: 'Tông đất, áo dân tộc nếu mua tại chợ đêm Đồng Văn',
        quiet: 'Trưa các ngày trong tuần',
        foods: [
          { name: 'Thắng cố', taste: 'Nước dùng đậm mùi thảo mộc, thịt ngựa', price: '50.000đ', where: 'Chợ Đồng Văn' }
        ]
      },
      {
        name: 'Làng Lô Lô Chải',
        cat: 'checkin',
        rx: 0.66, ry: 0.1,
        story: 'Ngôi làng của người Lô Lô dưới chân cột cờ, tường đất vàng, đá xếp móng, người dân vẫn dệt lanh và nhuộm chàm mỗi ngày.',
        open: 'Cả ngày',
        ticket: 'Miễn phí',
        duration: '1 – 2 tiếng',
        dress: 'Lịch sự, hỏi trước khi chụp ảnh người dân',
        spots: [
          { time: '08:00', place: 'Ngõ tường đất', note: 'Nắng sớm vàng trên tường đất' },
          { time: '17:00', place: 'Đầu làng nhìn về thung lũng', note: 'Hoàng hôn tím' }
        ],
        outfit: 'Áo dân tộc thuê tại homestay, tông be – chàm',
        quiet: 'Mọi thời điểm, làng rất yên',
        foods: [
          { name: 'Bánh ngô', taste: 'Ngô xay hấp, ngọt tự nhiên', price: '10.000đ', where: 'Trong làng' }
        ]
      },
      {
        name: 'Sông Nho Quế',
        cat: 'thien-nhien',
        rx: 0.57, ry: 0.56,
        story: 'Dòng sông màu ngọc bích cắt qua đá núi, đoạn chảy qua hẻm Tu Sản là một trong những khung cảnh ngoạn mục nhất Việt Nam.',
        open: 'Thuyền 07:00 – 17:00',
        ticket: 'Thuyền 100.000 – 150.000đ',
        duration: '2 tiếng',
        dress: 'Áo phao bắt buộc trên thuyền',
        spots: [
          { time: '10:00', place: 'Giữa hẻm Tu Sản', note: 'Vách đá dựng đứng hai bên' }
        ],
        outfit: 'Đồ nhanh khô, áo khoác gió',
        quiet: 'Thuyền chuyến 10h ít khách hơn 8h',
        foods: [
          { name: 'Cá sông nướng', taste: 'Cá tươi nướng than, chấm muối chanh', price: '120.000đ', where: 'Bến thuyền' }
        ]
      }
    ],
    bingo: [
      'Chạy xe qua Mã Pí Lèng',
      'Đi thuyền hẻm Tu Sản',
      'Ngủ homestay nhà trình tường',
      'Ăn cháo ấu tẩu lúc 6h sáng',
      'Chụp ảnh cột cờ Lũng Cú',
      'Uống rượu ngô cùng người bản địa',
      'Đi chợ phiên Đồng Văn',
      'Ngắm tam giác mạch tháng 10',
      'Xin một tấm vải lanh tự nhuộm'
    ]
  },

  /* ---------------------------------------------------------- THỪA THIÊN HUẾ */
  'VN-26': {
    name: 'Thừa Thiên Huế',
    region: 'trung',
    nickname: 'Cố đô trầm mặc',
    slogan: 'Một thành phố đi chậm, để kịp nghe tiếng chuông',
    keywords: ['Di sản', 'Ẩm thực cung đình', 'Áo dài'],
    temp: 27,
    filters: ['di-san', 'am-thuc', 'chua-lanh', 'checkin'],
    sound: 'bell',
    stamp: { icon: '🏛️', label: 'Ngọ Môn Huế' },
    quick: {
      best: 'Tháng 2 – 4 (nắng nhẹ, hoa nở) hoặc tháng 8 – 9',
      transport: 'Máy bay tới Phú Bài; trong phố đi xe đạp hoặc xích lô',
      budget: '700.000 – 1.200.000đ/người/ngày',
      days: '2 – 3 ngày'
    },
    intro: 'Huế không ồn ào. Thành phố nói bằng những tầng mái ngói, bằng mưa, bằng một chén trà cung đình và bằng những món ăn nhỏ xíu cầu kỳ. Đây là nơi duy nhất ở Việt Nam mà cả một triều đại vẫn còn đứng đó, đợi bạn đi bộ qua.',
    destinations: [
      {
        name: 'Đại Nội Huế',
        cat: 'di-san',
        rx: 0.62, ry: 0.42,
        story: 'Kinh thành của 13 đời vua Nguyễn, rộng 520 ha với Ngọ Môn, điện Thái Hoà, Tử Cấm Thành. Sau chiến tranh chỉ còn một phần, nhưng phần còn lại vẫn đủ khiến người ta im lặng.',
        open: '07:00 – 17:30 (bán vé tới 16:30)',
        ticket: '200.000đ người lớn · 40.000đ trẻ em · combo 4 điểm 530.000đ',
        duration: '2 – 3 tiếng',
        dress: 'Không mặc váy ngắn/quần đùi trên 3/4 đùi, kín vai',
        spots: [
          { time: '16:30', place: 'Cổng Ngọ Môn lúc nắng xiên', note: 'Mặt tiền đỏ – vàng bừng sáng nhất trong ngày' },
          { time: '08:00', place: 'Hành lang sơn son tại Cung Diên Thọ', note: 'Dãy cột đỏ lùi dần rất đẹp' },
          { time: '10:00', place: 'Hồ Thái Dịch', note: 'Bóng cây cổ thụ in xuống nước' }
        ],
        outfit: 'Áo dài ngũ thân, cổ phục Việt, hoặc trắng/be trên nền son',
        quiet: '13:00 – 14:00 (đoàn khách về ăn trưa)',
        foods: [
          { name: 'Bánh bèo – Nậm – Lọc bà Đỏ', taste: 'Mềm, tôm chấy đậm, mắm ruốc Huế', price: '25.000đ/phần', where: '71 Nguyễn Bỉnh Khiêm' },
          { name: 'Bún bò Huế Mệ Kéo', taste: 'Nước dùng sả ớt, chả cua', price: '40.000đ', where: '20 Bạch Đằng' },
          { name: 'Chè hẻm Hùng Vương', taste: 'Chè bột lọc, chè hạt sen, ngọt thanh', price: '15.000đ', where: 'Hẻm 45 Hùng Vương' }
        ]
      },
      {
        name: 'Làng hương Thuỷ Xuân',
        cat: 'checkin',
        rx: 0.34, ry: 0.56,
        story: 'Một làng làm hương hơn 500 năm, nơi những bó hương đỏ – hồng – vàng được phơi thành từng bông hoa khổng lồ giữa sân đất. Mùi quế và trầm theo bạn cả buổi.',
        open: '07:00 – 17:00',
        ticket: 'Miễn phí; chụp ảnh cùng dụng cụ 20.000 – 50.000đ',
        duration: '1 – 1,5 tiếng',
        dress: 'Áo dài hoặc đồ tông trầm để không tranh màu với hương',
        spots: [
          { time: '08:00 – 09:00', place: 'Sân phơi hương lớn', note: 'Nắng xiên qua các bó hương rực rỡ nhất' },
          { time: '16:30', place: 'Ngõ làng hẹp', note: 'Hương rợp phía trên, ngược sáng' }
        ],
        outfit: 'Áo dài trắng, khăn voan; tránh gam đỏ – hồng',
        quiet: 'Mọi lúc, làng không đông',
        foods: [
          { name: 'Bánh canh Nam Phổ', taste: 'Sợi bột gạo mềm, nước dùng tôm', price: '20.000đ', where: 'Đường đi làng hương' },
          { name: 'Bánh khoái Hồng Mai', taste: 'Vỏ giòn, nhân tôm, chấm nước lèo', price: '35.000đ', where: '110 Đinh Tiên Hoàng' }
        ]
      },
      {
        name: 'Chùa Thiên Mụ',
        cat: 'di-san',
        rx: 0.42, ry: 0.42,
        story: 'Ngôi chùa cổ nhất Huế (1601) bên sông Hương, nổi tiếng với tháp Phước Duyên 7 tầng. Tiếng chuông chiều ở đây là một phần ký ức của cả thành phố.',
        open: '07:00 – 17:30',
        ticket: 'Miễn phí',
        duration: '45 phút – 1 tiếng',
        dress: 'Kín vai, quần dài (chùa đang tu hành)',
        spots: [
          { time: '17:00', place: 'Bến sông trước chùa', note: 'Hoàng hôn và thuyền rồng neo' },
          { time: '07:30', place: 'Sân tháp Phước Duyên', note: 'Vắng, sương còn trên mái' }
        ],
        outfit: 'Tông trắng – nâu, không hở',
        quiet: 'Sáng sớm và sau 16:30',
        foods: [
          { name: 'Cơm hến', taste: 'Cơm nguội trộn hến, đậu phộng, rau sống', price: '20.000đ', where: 'Cồn Hến' }
        ]
      },
      {
        name: 'Đồi Thiên An',
        cat: 'checkin',
        rx: 0.68, ry: 0.5,
        story: 'Đồi thông nhìn xuống đầm phá Tam Giang, nơi giới trẻ Huế kéo nhau lên ngắm bình minh và hoàng hôn. Một khung cảnh rất rộng, rất lặng.',
        open: 'Cả ngày (đường đất, hạn chế đi khi mưa)',
        ticket: 'Miễn phí',
        duration: '1 – 1,5 tiếng',
        dress: 'Giày thể thao',
        spots: [
          { time: '05:30', place: 'Đỉnh đồi hướng đông', note: 'Mặt trời lên trên phá Tam Giang' },
          { time: '17:00', place: 'Sườn đồi hướng tây', note: 'Nắng vàng rọi qua rừng thông' }
        ],
        outfit: 'Váy trắng hoặc đồ boho, tông pastel',
        quiet: 'Ngày thường, gần như không có ai',
        foods: [
          { name: 'Bánh xèo tôm nhảy', taste: 'Vỏ giòn vàng, tôm tươi còn nhảy', price: '25.000đ', where: 'Làng Chuồn, Thuỷ An' }
        ]
      },
      {
        name: 'Đầm Lập An',
        cat: 'chua-lanh',
        rx: 0.9, ry: 0.92,
        story: 'Đầm nước lợ phẳng lặng dưới chân đèo Hải Vân. Buổi chiều, mặt đầm phản chiếu cả bầu trời; người dân chài vẫn kéo lưới như trăm năm trước.',
        open: 'Cả ngày',
        ticket: 'Miễn phí; thuyền/SUP 100.000đ',
        duration: '2 tiếng',
        dress: 'Đồ nhẹ, mang theo kem chống nắng',
        spots: [
          { time: '17:00', place: 'Bờ đầm phía Lăng Cô', note: 'Hoàng hôn đổ vàng cả mặt nước' }
        ],
        outfit: 'Đồ trắng hoặc hồng nhạt',
        quiet: 'Mọi lúc',
        foods: [
          { name: 'Hải sản Lăng Cô', taste: 'Tôm, mực, hàu tươi hấp', price: '200.000đ/người', where: 'Làng chài Lăng Cô' }
        ]
      },
      {
        name: 'Rừng ngập mặn Rú Chá',
        cat: 'thien-nhien',
        rx: 0.86, ry: 0.64,
        story: 'Khu rừng ngập mặn nguyên sinh duy nhất trên đầm phá Tam Giang, cây chá 500 năm tuổi. Đi thuyền nhỏ xuyên rừng lúc sáng sớm là trải nghiệm rất riêng.',
        open: '06:00 – 17:30',
        ticket: 'Miễn phí; thuyền 150.000đ/thuyền',
        duration: '1,5 tiếng',
        dress: 'Chống muỗi, giày kín',
        spots: [
          { time: '07:00', place: 'Lối mòn gỗ trong rừng', note: 'Ánh sáng xuyên tán, chim sớm' }
        ],
        outfit: 'Đồ nâu – xanh rêu',
        quiet: 'Sáng sớm',
        foods: [
          { name: 'Bánh canh cá lóc', taste: 'Nước dùng ngọt cá đồng', price: '25.000đ', where: 'Phú Mỹ' }
        ]
      }
    ],
    bingo: [
      'Uống cà phê muối lúc 7h sáng',
      'Ngắm hoàng hôn Đầm Lập An',
      'Ăn cơm hến vỉa hè',
      'Mặc cổ phục dạo Đại Nội',
      'Nghe ca Huế trên sông Hương',
      'Thử chè hẻm Hùng Vương',
      'Đi xích lô qua cầu Trường Tiền',
      'Chụp ảnh ở làng hương Thuỷ Xuân',
      'Đi thuyền rừng Rú Chá'
    ]
  },

  /* ----------------------------------------------------------------- ĐÀ NẴNG */
  'VN-DN': {
    name: 'Đà Nẵng',
    region: 'trung',
    nickname: 'Thành phố đáng sống',
    slogan: 'Biển ở ngay cuối phố',
    keywords: ['Biển', 'Cầu Rồng', 'Cà phê view'],
    temp: 29,
    filters: ['bien-dao', 'checkin', 'am-thuc'],
    sound: 'wave',
    stamp: { icon: '🐉', label: 'Cầu Rồng' },
    quick: {
      best: 'Tháng 3 – 8 (biển lặng, nắng đẹp)',
      transport: 'Bay trực tiếp; thuê xe máy hoặc đi xe buýt biển',
      budget: '800.000 – 1.300.000đ/người/ngày',
      days: '2 – 3 ngày'
    },
    intro: 'Đà Nẵng là thành phố biển gọn gàng: bãi cát dài ngay trong thành phố, cầu sông Hàn sáng đèn mỗi tối, và bán đảo Sơn Trà vẫn còn khỉ, còn mây, còn rừng nguyên sinh.',
    destinations: [
      {
        name: 'Bà Nà Hills & Cầu Vàng',
        cat: 'checkin',
        rx: 0.45, ry: 0.25,
        story: 'Khu nghỉ dưỡng trên núi cao 1.487 m, nơi có Cầu Vàng nổi tiếng với đôi bàn tay đá nâng cầu giữa mây. Đi cáp treo dài nhất thế giới lên đây là cả một hành trình.',
        open: '08:00 – 22:00',
        ticket: '900.000đ người lớn (gồm cáp treo)',
        duration: 'Nửa ngày',
        dress: 'Áo khoác (trên núi lạnh hơn 6–8°C)',
        spots: [
          { time: '07:30', place: 'Cầu Vàng', note: 'Chưa đông, mây còn phủ' },
          { time: '16:00', place: 'Khu Làng Pháp', note: 'Nắng chiều trên kiến trúc cổ' }
        ],
        outfit: 'Áo dài hoặc đầm trắng, áo khoác mỏng tông pastel',
        quiet: 'Trước 9h sáng',
        foods: [
          { name: 'Buffet Bà Nà', taste: 'Ẩm thực Á – Âu, hải sản tươi', price: '350.000đ', where: 'Nhà hàng Du Thuyền' }
        ]
      },
      {
        name: 'Bán đảo Sơn Trà & Chùa Linh Ứng',
        cat: 'chua-lanh',
        rx: 0.85, ry: 0.3,
        story: 'Rừng nguyên sinh sát biển, nơi tượng Phật Quán Thế Âm cao 67 m nhìn ra vịnh Đà Nẵng. Đường lên uốn lượn dưới tán rừng, thỉnh thoảng có voọc chà vá chân nâu.',
        open: '06:00 – 21:00',
        ticket: 'Miễn phí',
        duration: '2 – 3 tiếng',
        dress: 'Kín vai khi vào chùa',
        spots: [
          { time: '05:30', place: 'Đỉnh Bàn Cờ', note: 'Bình minh trên biển Đông' },
          { time: '17:00', place: 'Sân chùa Linh Ứng', note: 'Tượng Phật ngược nắng, biển xanh' }
        ],
        outfit: 'Trắng – xanh biển, váy dài bay',
        quiet: 'Sáng sớm',
        foods: [
          { name: 'Bánh xèo tôm nhảy', taste: 'Vỏ giòn rụm, tôm tươi', price: '30.000đ', where: 'Bà Dưỡng, Hoàng Diệu' },
          { name: 'Mì Quảng ếch', taste: 'Sợi mì vàng, nước dùng nghệ, đậu phộng', price: '45.000đ', where: 'Mì Quảng 1A Hải Phòng' }
        ]
      },
      {
        name: 'Biển Mỹ Khê',
        cat: 'bien-dao',
        rx: 0.75, ry: 0.55,
        story: 'Một trong những bãi biển quyến rũ nhất châu Á theo Forbes: cát mịn, sóng vừa, hàng dừa nghiêng và chỉ cách trung tâm vài phút.',
        open: 'Cả ngày; tắm an toàn 05:00 – 19:00',
        ticket: 'Miễn phí; ghế + dù 50.000đ',
        duration: '2 – 4 tiếng',
        dress: 'Đồ bơi, mang dép',
        spots: [
          { time: '05:15', place: 'Bãi đông nam', note: 'Bình minh, ngư dân kéo lưới' },
          { time: '17:30', place: 'Công viên Biển Đông', note: 'Hoàng hôn và dừa nghiêng' }
        ],
        outfit: 'Đầm maxi trắng hoặc đồ bơi tông pastel',
        quiet: 'Sáng sớm trước 7h',
        foods: [
          { name: 'Hải sản bãi biển', taste: 'Ghẹ, tôm, mực nướng than', price: '250.000đ/người', where: 'Quán dọc Võ Nguyên Giáp' },
          { name: 'Chè sầu riêng', taste: 'Kem sầu, thạch, đậu', price: '25.000đ', where: 'Chè Liên, Hoàng Diệu' }
        ]
      },
      {
        name: 'Ngũ Hành Sơn',
        cat: 'di-san',
        rx: 0.62, ry: 0.72,
        story: 'Năm ngọn núi đá cẩm thạch giữa phố, bên trong có động Huyền Không, chùa Linh Ứng và những lối đá dẫn lên đỉnh nhìn ra biển.',
        open: '07:00 – 17:30',
        ticket: '40.000đ (thang máy 15.000đ)',
        duration: '1,5 – 2 tiếng',
        dress: 'Giày bám, kín vai',
        spots: [
          { time: '09:00', place: 'Động Huyền Không', note: 'Ánh sáng rơi qua giếng trời đá' },
          { time: '16:30', place: 'Đỉnh Thuỷ Sơn', note: 'Nhìn ra biển và thành phố' }
        ],
        outfit: 'Tông trung tính, tránh váy ngắn',
        quiet: 'Giữa trưa',
        foods: [
          { name: 'Bánh tráng cuốn thịt heo', taste: 'Thịt luộc, rau rừng, mắm nêm', price: '60.000đ', where: 'Trần, Nguyễn Chí Thanh' }
        ]
      },
      {
        name: 'Cầu Rồng & Sông Hàn',
        cat: 'checkin',
        rx: 0.7, ry: 0.6,
        story: 'Cầu Rồng phun lửa và nước vào 21:00 thứ Bảy, Chủ nhật – biểu tượng mới của Đà Nẵng. Cả bờ sông Hàn là một dải đi bộ, bar và ánh đèn.',
        open: 'Đi bộ cả ngày; phun lửa 21:00 T7/CN',
        ticket: 'Miễn phí',
        duration: '1 – 2 tiếng',
        dress: 'Thoải mái',
        spots: [
          { time: '21:00', place: 'Bờ đông sông Hàn', note: 'Rồng phun lửa, cần tới 20:30 giữ chỗ' },
          { time: '18:00', place: 'Cầu Sông Hàn quay', note: 'Cầu xoay 90 độ, đèn lên' }
        ],
        outfit: 'Đồ đêm tông tối, ánh đèn nổi tốt với trắng',
        quiet: 'Buổi sáng',
        foods: [
          { name: 'Bún chả cá', taste: 'Chả cá thu dai, nước dùng ngọt', price: '35.000đ', where: 'Bà Phượng, Nguyễn Chí Thanh' }
        ]
      }
    ],
    bingo: [
      'Tắm biển Mỹ Khê lúc bình minh',
      'Đi cáp treo Bà Nà',
      'Chụp Cầu Vàng',
      'Xem rồng phun lửa tối thứ Bảy',
      'Uống cà phê view biển',
      'Đi thuyền ngắm sông Hàn',
      'Lên chùa Linh Ứng Sơn Trà',
      'Ăn mì Quảng sáng sớm',
      'Đi hết cung đường ven biển Sơn Trà'
    ]
  },

  /* --------------------------------------------------- QUẢNG NAM (HỘI AN) */
  'VN-27': {
    name: 'Quảng Nam',
    region: 'trung',
    nickname: 'Đất di sản',
    slogan: 'Đèn lồng lên là Hội An bắt đầu kể chuyện',
    keywords: ['Hội An', 'Đèn lồng', 'Mỹ Sơn'],
    temp: 28,
    filters: ['di-san', 'am-thuc', 'chua-lanh', 'checkin'],
    sound: 'lantern',
    stamp: { icon: '🏮', label: 'Chùa Cầu' },
    quick: {
      best: 'Tháng 2 – 4 và tháng 8 – 9; tránh 10 – 12 (mưa lũ)',
      transport: 'Bay Đà Nẵng rồi xe 45 phút; trong phố cổ đi bộ/xe đạp',
      budget: '800.000 – 1.400.000đ/người/ngày',
      days: '2 – 3 ngày'
    },
    intro: 'Hội An là thương cảng từ thế kỷ 15 còn nguyên vẹn đến lạ kỳ: nhà gỗ, hội quán, Chùa Cầu và những bức tường vàng đã thành biểu tượng. Ra khỏi phố cổ vài km là rừng dừa, ruộng rau và thánh địa Chăm.',
    destinations: [
      {
        name: 'Phố cổ Hội An',
        cat: 'di-san',
        rx: 0.72, ry: 0.62,
        story: 'Di sản văn hoá thế giới, nơi kiến trúc Việt – Hoa – Nhật – Pháp chồng lên nhau trong từng ô cửa. Buổi tối, đèn lồng lụa lên và cả phố như chìm vào thế kỷ trước.',
        open: 'Cả ngày; bán vé 07:00 – 21:00',
        ticket: '120.000đ (5 điểm tham quan)',
        duration: '3 – 4 tiếng',
        dress: 'Nhẹ, giày bệt (đường đá)',
        spots: [
          { time: '06:00', place: 'Chùa Cầu', note: 'Phố chưa mở cửa, không một bóng người' },
          { time: '17:30', place: 'Bến sông Hoài', note: 'Đèn lồng lên, thả hoa đăng' },
          { time: '15:00', place: 'Tường vàng Trần Phú', note: 'Nắng chiều vàng rất đặc trưng' }
        ],
        outfit: 'Áo dài, đầm linen vàng – trắng, guốc mộc',
        quiet: '06:00 – 07:30',
        foods: [
          { name: 'Cao lầu', taste: 'Sợi mì nước tro, thịt xá xíu, da heo giòn', price: '40.000đ', where: 'Cao lầu Thanh, Thái Phiên' },
          { name: 'Cơm gà Phố Hội', taste: 'Cơm nghệ, gà xé, nước mắm gừng', price: '45.000đ', where: 'Cơm gà Bà Buội, Phan Chu Trinh' },
          { name: 'Bánh mì Phượng', taste: 'Vỏ giòn, pate, thịt nướng, rau thơm', price: '30.000đ', where: '2B Phan Chu Trinh' }
        ]
      },
      {
        name: 'Rừng dừa Bảy Mẫu',
        cat: 'chua-lanh',
        rx: 0.82, ry: 0.7,
        story: 'Rừng dừa nước rợp bóng, nơi người dân chèo thuyền thúng len lỏi qua các rạch nhỏ. Một buổi chiều ở đây rất mát và rất vui nhờ các màn quay thuyền thúng.',
        open: '07:00 – 17:30',
        ticket: 'Thuyền thúng 100.000 – 150.000đ',
        duration: '1,5 tiếng',
        dress: 'Đồ thoáng, có thể ướt',
        spots: [
          { time: '15:30', place: 'Rạch dừa phía đông', note: 'Nắng xuyên tàu dừa, nước xanh' }
        ],
        outfit: 'Đồ boho, nón lá',
        quiet: 'Sáng sớm',
        foods: [
          { name: 'Bánh xèo Hội An', taste: 'Vỏ mỏng giòn, nhân tôm thịt giá', price: '25.000đ', where: 'Bale Well' }
        ]
      },
      {
        name: 'Thánh địa Mỹ Sơn',
        cat: 'di-san',
        rx: 0.4, ry: 0.55,
        story: 'Quần thể đền tháp Chăm Pa từ thế kỷ 4–13, ẩn trong thung lũng. Gạch Chăm vẫn giữ được màu đỏ nâu sau nghìn năm và cách người xưa nung gạch đến nay còn là câu hỏi.',
        open: '06:00 – 17:00',
        ticket: '150.000đ',
        duration: '2 tiếng',
        dress: 'Giày bám, kín vai',
        spots: [
          { time: '06:30', place: 'Tháp B C D', note: 'Sương sớm, không khách' },
          { time: '15:30', place: 'Khu tháp chính nhìn từ đồi', note: 'Nắng chiều đỏ gạch' }
        ],
        outfit: 'Tông đất, đỏ gạch, đầm maxi',
        quiet: '06:00 – 08:00',
        foods: [
          { name: 'Bánh căn', taste: 'Bánh gạo nướng khuôn đất, nhân tôm', price: '20.000đ', where: 'Quán ven đường Duy Xuyên' }
        ]
      },
      {
        name: 'Làng rau Trà Quế',
        cat: 'chua-lanh',
        rx: 0.75, ry: 0.55,
        story: 'Làng rau 400 năm với hơn 20 loại rau thơm, canh tác bằng rong sông và không thuốc hoá học. Du khách có thể xuống ruộng cùng nông dân và ăn một bữa rau vừa hái.',
        open: '07:00 – 17:00',
        ticket: '30.000đ (lớp trải nghiệm 150.000đ)',
        duration: '1,5 tiếng',
        dress: 'Nón, áo dài nếu chụp ảnh',
        spots: [
          { time: '07:00', place: 'Ruộng rau hình quạt', note: 'Sương, nắng nhẹ, người hái rau' }
        ],
        outfit: 'Áo bà ba, nón lá',
        quiet: 'Sáng sớm',
        foods: [
          { name: 'Tam hữu', taste: 'Rau Trà Quế luộc chấm nước tương', price: '40.000đ', where: 'Trong làng' }
        ]
      },
      {
        name: 'Bãi biển An Bàng',
        cat: 'bien-dao',
        rx: 0.9, ry: 0.5,
        story: 'Bãi biển nhỏ yên tĩnh, nơi các gia đình Hội An ra tắm chiều và hàng quán mở nhạc nhẹ. Hoàng hôn ở An Bàng đẹp nhất khi thuỷ triều xuống.',
        open: 'Cả ngày',
        ticket: 'Miễn phí',
        duration: '2 tiếng',
        dress: 'Đồ bơi, khăn',
        spots: [
          { time: '17:30', place: 'Bãi chính', note: 'Mặt trời lặn thẳng trên biển' }
        ],
        outfit: 'Đầm maxi trắng, tông pastel',
        quiet: 'Sáng sớm',
        foods: [
          { name: 'Hải sản An Bàng', taste: 'Tôm hùm, mực nướng, cá mú hấp', price: '300.000đ/người', where: 'Quán ven biển' }
        ]
      }
    ],
    bingo: [
      'Đi bộ phố cổ lúc 6h sáng',
      'Thả hoa đăng sông Hoài',
      'Chụp tường vàng Trần Phú',
      'Ăn cao lầu Thanh',
      'Đi thuyền thúng rừng dừa',
      'Nghe hô hát bài chòi',
      'May một bộ áo dài trong 24h',
      'Đạp xe ra An Bàng ngắm hoàng hôn',
      'Hái rau ở Trà Quế'
    ]
  },

  /* ------------------------------------------------------- LÂM ĐỒNG (ĐÀ LẠT) */
  'VN-35': {
    name: 'Lâm Đồng',
    region: 'nam',
    nickname: 'Thành phố ngàn hoa',
    slogan: 'Một chút se lạnh, một chút lãng mạn',
    keywords: ['Đà Lạt', 'Săn mây', 'Cà phê'],
    temp: 18,
    filters: ['san-may', 'chua-lanh', 'checkin'],
    sound: 'pine',
    stamp: { icon: '🌲', label: 'Đồi chè Cầu Đất' },
    quick: {
      best: 'Tháng 11 – 3 (khô, trời trong); mùa mưa 5 – 10, sương mù đẹp nhưng hay mưa chiều',
      transport: 'Bay Liên Khương hoặc xe giường nằm từ Sài Gòn 6 tiếng',
      budget: '700.000 – 1.200.000đ/người/ngày',
      days: '3 ngày'
    },
    intro: 'Đà Lạt ở cao độ 1.500 m nên có bốn mùa trong một ngày: sáng sương, trưa nắng, chiều mưa, tối se lạnh. Quanh thành phố là đồi thông, đồi chè, thác và những nông trại cà phê đang lên.',
    destinations: [
      {
        name: 'Đồi chè Cầu Đất',
        cat: 'checkin',
        rx: 0.62, ry: 0.72,
        story: 'Những luống chè uốn theo triền đồi, sáng sớm có biển mây tràn qua. Cách trung tâm 20 km, đây là nơi săn mây gần nhất và dễ nhất.',
        open: '05:00 – 17:00',
        ticket: 'Miễn phí (cà phê trong đồi 30.000đ)',
        duration: '2 – 3 tiếng',
        dress: 'Áo khoác mỏng, giày bệt',
        spots: [
          { time: '05:30 – 06:30', place: 'Điểm ngắm mây trên đồi', note: 'Mây tràn qua luống chè, cần tới trước 5h45' },
          { time: '16:00', place: 'Luống chè bậc thang', note: 'Nắng chiều viền lá chè' }
        ],
        outfit: 'Áo len be – nâu, khăn choàng; tránh đen khi mây trắng',
        quiet: 'Ngày thường',
        foods: [
          { name: 'Bánh căn Đà Lạt', taste: 'Bánh gạo nướng, trứng, xíu mại', price: '30.000đ', where: 'Bánh căn Nhà Chung' },
          { name: 'Sữa đậu nành nóng', taste: 'Đậu nành xay, ngọt nhẹ', price: '10.000đ', where: 'Chợ Đà Lạt' }
        ]
      },
      {
        name: 'Hồ Tuyền Lâm',
        cat: 'chua-lanh',
        rx: 0.55, ry: 0.62,
        story: 'Hồ lớn giữa rừng thông, nước trong và yên. Quanh hồ có đường đạp xe, quán cà phê ven nước và Thiền viện Trúc Lâm trên đồi.',
        open: 'Cả ngày',
        ticket: 'Miễn phí',
        duration: '2 tiếng',
        dress: 'Thoáng, có thể lạnh',
        spots: [
          { time: '07:00', place: 'Bến thuyền hồ', note: 'Sương trên mặt hồ' },
          { time: '16:30', place: 'Dốc ven hồ', note: 'Thông nghiêng, nắng vàng' }
        ],
        outfit: 'Đồ trắng, cardigan mỏng',
        quiet: 'Sáng sớm',
        foods: [
          { name: 'Cơm lam gà nướng', taste: 'Cơm nếp ống tre, gà lá chanh', price: '120.000đ', where: 'Quán ven hồ' }
        ]
      },
      {
        name: 'Thác Datanla',
        cat: 'thien-nhien',
        rx: 0.6, ry: 0.66,
        story: 'Thác nhiều tầng giữa rừng, có máng trượt dài 2,4 km xuyên rừng – trò chơi khiến người lớn cũng hét. Nước lạnh và trong.',
        open: '07:00 – 17:00',
        ticket: 'Vào cổng 50.000đ; máng trượt 150.000đ',
        duration: '2 tiếng',
        dress: 'Giày bám, quần dễ vận động',
        spots: [
          { time: '09:00', place: 'Chân thác tầng 2', note: 'Ánh sáng xanh, ít khách' }
        ],
        outfit: 'Đồ thể thao, tông xanh rêu',
        quiet: 'Sáng sớm',
        foods: [
          { name: 'Bắp nướng', taste: 'Bắp ngọt nướng than, bơ', price: '20.000đ', where: 'Ven thác' }
        ]
      },
      {
        name: 'Chợ đêm & Quảng trường Lâm Viên',
        cat: 'am-thuc',
        rx: 0.42, ry: 0.55,
        story: 'Trung tâm đời sống đêm Đà Lạt: sữa đậu nành, bánh tráng nướng, áo len và những quầy hoa. Quảng trường có biểu tượng hoa dã quỳ khổng lồ.',
        open: '17:00 – 23:00',
        ticket: 'Miễn phí',
        duration: '2 tiếng',
        dress: 'Áo ấm (đêm 12–15°C)',
        spots: [
          { time: '19:00', place: 'Khu ẩm thực chợ đêm', note: 'Đèn vàng, khói nướng' }
        ],
        outfit: 'Áo len, mũ beanie',
        quiet: 'Sau 22h',
        foods: [
          { name: 'Bánh tráng nướng', taste: 'Giòn, trứng, phô mai, khô bò', price: '25.000đ', where: 'Chợ đêm' },
          { name: 'Kem bơ', taste: 'Bơ sáp dẻo, kem tươi', price: '25.000đ', where: 'Thanh Thuỷ, Nguyễn Văn Trỗi' },
          { name: 'Lẩu gà lá é', taste: 'Nước dùng the nồng lá é, gà ta', price: '250.000đ/nồi', where: 'Lẩu gà lá é Tao Ngộ' }
        ]
      },
      {
        name: 'Làng Cù Lần',
        cat: 'chua-lanh',
        rx: 0.32, ry: 0.75,
        story: 'Ngôi làng nhỏ của người Cơ Ho dưới chân Langbiang, nước suối chảy qua từng bậc đá. Rất yên, rất xanh, phù hợp một buổi sáng chậm.',
        open: '07:30 – 16:30',
        ticket: '60.000đ',
        duration: 'Nửa ngày',
        dress: 'Giày bám',
        spots: [
          { time: '08:30', place: 'Suối đá trong làng', note: 'Nước trong, ánh sáng lọc qua lá' }
        ],
        outfit: 'Đồ linen, tông xanh – be',
        quiet: 'Ngày thường',
        foods: [
          { name: 'Gà nướng cơm lam', taste: 'Gà nướng lá é, cơm lam', price: '150.000đ', where: 'Làng Cù Lần' }
        ]
      }
    ],
    bingo: [
      'Săn mây ở Cầu Đất lúc 5h30',
      'Uống cà phê view đồi thông',
      'Đi máng trượt Datanla',
      'Ăn bánh tráng nướng chợ đêm',
      'Ngồi xe ngựa quanh hồ Xuân Hương',
      'Mua một bó hoa ở chợ Đà Lạt',
      'Thử lẩu gà lá é',
      'Đạp xe quanh hồ Tuyền Lâm',
      'Ngủ một đêm trong homestay gỗ'
    ]
  },

  /* ------------------------------------------------------ KIÊN GIANG (PHÚ QUỐC) */
  'VN-47': {
    name: 'Kiên Giang',
    region: 'nam',
    nickname: 'Đảo ngọc phương Nam',
    slogan: 'Nước ở đây có màu riêng',
    keywords: ['Phú Quốc', 'Hoàng hôn', 'Hải sản'],
    temp: 30,
    filters: ['bien-dao', 'chua-lanh', 'am-thuc'],
    sound: 'wave',
    stamp: { icon: '🏝️', label: 'Bãi Sao' },
    quick: {
      best: 'Tháng 11 – 3 (khô, biển lặng); mùa mưa 6 – 9',
      transport: 'Bay trực tiếp tới Phú Quốc; trên đảo thuê xe máy',
      budget: '1.200.000 – 2.000.000đ/người/ngày',
      days: '3 – 4 ngày'
    },
    intro: 'Phú Quốc là hòn đảo lớn nhất Việt Nam: nửa là rừng quốc gia, nửa là biển xanh. Nơi này nổi tiếng với hoàng hôn phía tây, nước mắm ủ trong thùng gỗ và những bãi cát trắng còn khá vắng.',
    destinations: [
      {
        name: 'Bãi Sao',
        cat: 'bien-dao',
        rx: 0.62, ry: 0.85,
        story: 'Bãi cát trắng mịn hình lưỡi liềm, nước trong đến mức thấy chân. Buổi tối, bãi biển là nơi người ta ngồi nghe sóng và ngắm sao – tên bãi cũng từ đó.',
        open: 'Cả ngày',
        ticket: 'Miễn phí',
        duration: 'Nửa ngày',
        dress: 'Đồ bơi, chống nắng',
        spots: [
          { time: '06:00', place: 'Đầu bãi phía bắc', note: 'Nước phẳng như gương, không người' },
          { time: '17:30', place: 'Bãi phía tây', note: 'Hoàng hôn đỏ' }
        ],
        outfit: 'Đầm trắng, kính mát',
        quiet: 'Trước 8h',
        foods: [
          { name: 'Ghẹ Hàm Ninh', taste: 'Ghẹ hấp nước dừa, thịt ngọt', price: '300.000đ/kg', where: 'Làng chài Hàm Ninh' },
          { name: 'Bún quậy', taste: 'Bún tươi, chả cá, mắm ớt chanh tự pha', price: '50.000đ', where: 'Bún quậy Kiến Xây' }
        ]
      },
      {
        name: 'Cáp treo & Hòn Thơm',
        cat: 'checkin',
        rx: 0.55, ry: 0.95,
        story: 'Cáp treo vượt biển dài nhất thế giới (7,9 km) nối An Thới với Hòn Thơm. Từ trên cao, biển chia thành những dải xanh ngọc và trắng.',
        open: '08:30 – 17:00',
        ticket: '600.000đ khứ hồi',
        duration: 'Nửa ngày',
        dress: 'Áo khoác mỏng, đồ bơi',
        spots: [
          { time: '09:00', place: 'Cabin hướng Hòn Thơm', note: 'Biển xanh dưới chân, ít nắng' }
        ],
        outfit: 'Váy trắng bay trong cabin',
        quiet: 'Chuyến đầu ngày',
        foods: [
          { name: 'Hải sản Hòn Thơm', taste: 'Nhum, ốc, cá mú tươi', price: '350.000đ/người', where: 'Nhà hàng bến Hòn Thơm' }
        ]
      },
      {
        name: 'Làng chài Hàm Ninh',
        cat: 'am-thuc',
        rx: 0.8, ry: 1.0,
        story: 'Làng chài phía đông đảo, nơi thuyền về lúc chiều muộn và các quán hải sản bán đúng thứ vừa đánh bắt. Rẻ hơn và tươi hơn trung tâm.',
        open: '06:00 – 21:00',
        ticket: 'Miễn phí',
        duration: '2 tiếng',
        dress: 'Thoải mái',
        spots: [
          { time: '17:00', place: 'Cầu cảng nhỏ', note: 'Thuyền về, nắng chiều trên thuyền gỗ' }
        ],
        outfit: 'Đồ mộc, tông xanh biển',
        quiet: 'Buổi chiều',
        foods: [
          { name: 'Nhum biển nướng', taste: 'Béo, mặn biển, chấm muối tiêu chanh', price: '60.000đ/con', where: 'Quán ven cảng' },
          { name: 'Cá trích khô', taste: 'Cá biển phơi nắng, ngọt đậm', price: '120.000đ/phần', where: 'Chợ Hàm Ninh' }
        ]
      },
      {
        name: 'Chợ đêm Dinh Cậu',
        cat: 'am-thuc',
        rx: 0.45, ry: 0.55,
        story: 'Khu chợ đêm sát biển, cạnh miếu Dinh Cậu – nơi ngư dân cầu an trước mỗi chuyến ra khơi. Hải sản nướng, kem cuộn, hải sản khô làm quà.',
        open: '17:00 – 23:00',
        ticket: 'Miễn phí',
        duration: '1,5 tiếng',
        dress: 'Thoải mái',
        spots: [
          { time: '19:00', place: 'Dãy hải sản nướng', note: 'Khói và đèn vàng' }
        ],
        outfit: 'Đồ mát, dép',
        quiet: 'Sau 22h',
        foods: [
          { name: 'Hải sản nướng', taste: 'Tôm, mực, sò nướng mỡ hành', price: '250.000đ/người', where: 'Chợ đêm' },
          { name: 'Kem cuộn Thái', taste: 'Kem cuộn đá lạnh, topping trái cây', price: '30.000đ', where: 'Chợ đêm' }
        ]
      },
      {
        name: 'Vườn quốc gia Phú Quốc',
        cat: 'thien-nhien',
        rx: 0.5, ry: 0.75,
        story: 'Rừng nguyên sinh chiếm hơn nửa đảo, với suối Tranh, suối Đá Bàn và những tán cây cổ thụ. Nơi trú của nhiều loài chim và thú quý.',
        open: '07:00 – 17:00',
        ticket: 'Miễn phí (suối Tranh 20.000đ)',
        duration: '2 – 3 tiếng',
        dress: 'Giày bám, chống muỗi',
        spots: [
          { time: '08:00', place: 'Suối Tranh', note: 'Nước trong, đá phủ rêu' }
        ],
        outfit: 'Đồ thể thao, tông xanh lá',
        quiet: 'Sáng sớm',
        foods: [
          { name: 'Gỏi cá trích', taste: 'Cá trích sống trộn dừa, rau thơm', price: '120.000đ', where: 'Quán địa phương' }
        ]
      }
    ],
    bingo: [
      'Tắm Bãi Sao lúc 6h sáng',
      'Đi cáp treo Hòn Thơm',
      'Ngắm hoàng hôn ở Dinh Cậu',
      'Ăn bún quậy Kiến Xây',
      'Mua nước mắm nguyên chất',
      'Lặn ngắm san hô',
      'Ăn nhum nướng ở Hàm Ninh',
      'Đi xe máy hết vòng đảo',
      'Thử câu mực đêm'
    ]
  }
});
