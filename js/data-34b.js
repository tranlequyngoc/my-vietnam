/* My VIETNAM — Cẩm nang 34 đơn vị hành chính · phần 2 (đơn vị 7–15) */
(function () {
  const U = {
    'phu-tho': {
      no: 7, name: 'Phú Thọ', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Vĩnh Phúc', 'Hoà Bình', 'Phú Thọ'],
      paths: ['VN-70', 'VN-14', 'VN-68'],
      stamp: 'Đền Hùng · Tam Đảo',
      intro: 'Vùng đất Tổ gắn với Đền Hùng, đồng thời có Tam Đảo, hồ Đại Lải, thung lũng Mai Châu và nhiều khu nghỉ dưỡng gần Hà Nội.',
      highlights: [
        ['Khu di tích Đền Hùng', 'Nơi thờ các Vua Hùng, lễ Giỗ Tổ vào ngày 10 tháng 3 âm lịch.'],
        ['Tam Đảo', 'Thị trấn nghỉ dưỡng mát mẻ trên núi, nhiều mây.'],
        ['Hồ Đại Lải', 'Khu nghỉ dưỡng ven hồ, gần Hà Nội.'],
        ['Tây Thiên', 'Khu du lịch tâm linh, Thiền viện Trúc Lâm Tây Thiên.'],
        ['Vườn quốc gia Xuân Sơn', 'Rừng nguyên sinh, suối, thác.'],
        ['Thung lũng Mai Châu', 'Bản Lác, bản Pom Coong, nhà sàn Thái trắng.'],
        ['Hồ Hòa Bình, Thung Nai', 'Hồ thủy điện lớn, du thuyền ngắm cảnh.'],
        ['Suối khoáng Kim Bôi', 'Khu tắm khoáng nóng nổi tiếng.'],
        ['Đồi chè Long Cốc', 'Đồi chè rộng đẹp ở Tân Sơn.']
      ],
      checkins: ['Đền Hùng', 'Tam Đảo trong mây', 'Hồ Đại Lải', 'Bản Lác Mai Châu', 'Đồi chè Long Cốc'],
      foods: ['Thịt chua Thanh Sơn', 'Bưởi Đoan Hùng', 'Rau su su Tam Đảo', 'Cá thính', 'Cơm lam', 'Rượu cần', 'Xôi', 'Gà đồi', 'Cá nướng'],
      bestTime: 'Tháng 3 âm lịch lễ hội Đền Hùng; tháng 9 – 11 và tháng 2 – 4 là mùa dễ chịu; Tam Đảo mát vào mùa hè.',
      tips: 'Dịp Giỗ Tổ rất đông, nên đi sớm hoặc tránh giờ cao điểm. Mai Châu thích hợp nghỉ nhà sàn, nên đặt trước vào cuối tuần.',
      tags: ['di sản', 'núi', 'chữa lành']
    },
    'thai-nguyen': {
      no: 8, name: 'Thái Nguyên', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Bắc Kạn', 'Thái Nguyên'],
      paths: ['VN-53', 'VN-69'],
      stamp: 'Chè Tân Cương · Ba Bể',
      intro: 'Vùng trà nổi tiếng với đồi chè Tân Cương, hồ Núi Cốc và hồ Ba Bể, vườn quốc gia có hồ nước ngọt tự nhiên lớn nhất Việt Nam.',
      highlights: [
        ['Đồi chè Tân Cương', 'Vùng chè nổi tiếng nhất nước.'],
        ['Hồ Núi Cốc', 'Hồ nhân tạo kèm truyền thuyết nàng Công, khu du lịch.'],
        ['Bảo tàng Văn hóa các dân tộc Việt Nam', 'Nhiều hiện vật và nhà truyền thống ngoài trời.'],
        ['Hồ Ba Bể và Vườn quốc gia Ba Bể', 'Hồ nước ngọt lớn, Ao Tiên, thác Đầu Đẳng, động Puông.'],
        ['Khu di tích ATK Định Hóa', 'Căn cứ kháng chiến, di tích lịch sử.']
      ],
      checkins: ['Đồi chè Tân Cương lúc sáng sớm', 'Hồ Ba Bể', 'Thác Đầu Đẳng', 'Hồ Núi Cốc'],
      foods: ['Chè Thái Nguyên', 'Bánh chưng bờ đậu', 'Cốm', 'Cơm lam', 'Cá hồ Ba Bể', 'Bánh cuốn'],
      bestTime: 'Tháng 4 – 5 và tháng 9 – 11 thời tiết dễ chịu; mùa chè xuân và thu cho chất lượng tốt.',
      tips: 'Nên mua chè ở các cơ sở có thương hiệu để đảm bảo chất lượng. Ba Bể thích hợp đi thuyền, nên đặt chỗ homestay trước.',
      tags: ['chữa lành', 'núi', 'hồ']
    },
    'lang-son': {
      no: 9, name: 'Lạng Sơn', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Lạng Sơn (giữ nguyên)'],
      paths: ['VN-09'],
      stamp: 'Mẫu Sơn',
      intro: 'Cửa ngõ phía Đông Bắc với cửa khẩu Hữu Nghị, Mẫu Sơn, hang động Nhị – Tam Thanh và nhiều đặc sản ẩm thực nổi tiếng.',
      highlights: [
        ['Động Nhị Thanh, Tam Thanh', 'Cụm hang động trong thành phố, có chùa và núi Tô Thị gần đó.'],
        ['Núi Tô Thị (Vọng Phu)', 'Biểu tượng truyền thuyết của Lạng Sơn.'],
        ['Mẫu Sơn', 'Núi cao, khí hậu lạnh, đôi khi có băng giá mùa đông.'],
        ['Thành nhà Mạc', 'Di tích lịch sử.'],
        ['Cửa khẩu Hữu Nghị, chợ Đồng Kinh', 'Khu vực biên mậu, chợ buôn bán.'],
        ['Chợ đêm Kỳ Lừa', 'Chợ đêm ẩm thực và đồ lưu niệm.'],
        ['Thung lũng Bắc Sơn', 'Ruộng lúa, núi đá, nhà sàn.']
      ],
      checkins: ['Núi Tô Thị', 'Động Tam Thanh', 'Mẫu Sơn mùa băng giá', 'Thung lũng Bắc Sơn mùa lúa chín'],
      foods: ['Phở chua', 'Vịt quay', 'Lợn quay', 'Khâu nhục', 'Bánh cuốn', 'Na Chi Lăng', 'Hồng', 'Lê', 'Thạch đen'],
      bestTime: 'Mùa thu (tháng 9 – 11) và mùa xuân; Mẫu Sơn tháng 12 – 2 có thể có băng giá.',
      tips: 'Nên mua đặc sản ở những cửa hàng uy tín. Đi cửa khẩu cần giấy tờ tuỳ thân.',
      tags: ['núi', 'ẩm thực']
    },

    /* ══════════════ II. ĐỒNG BẰNG SÔNG HỒNG VÀ VÙNG LÂN CẬN ══════════════ */
    'ha-noi': {
      no: 10, name: 'Hà Nội', type: 'Thành phố trực thuộc trung ương', region: 'bac',
      formedFrom: ['Hà Nội (giữ nguyên)'],
      paths: ['VN-HN', 'VN-15'],
      stamp: 'Hồ Gươm · Phố cổ',
      intro: 'Thủ đô nghìn năm văn hiến với phố cổ, hồ nước, di tích, bảo tàng và ẩm thực đặc sắc. Từ trung tâm có thể đi tiếp tới các điểm ngoại thành như chùa Hương, Ba Vì, Đường Lâm.',
      highlights: [
        ['Hồ Hoàn Kiếm, đền Ngọc Sơn, Tháp Rùa', 'Trái tim của thành phố.'],
        ['Phố cổ Hà Nội (36 phố phường)', 'Khu thương mại truyền thống, đi bộ và ăn uống.'],
        ['Hoàng thành Thăng Long', 'Di sản văn hóa thế giới UNESCO.'],
        ['Văn Miếu – Quốc Tử Giám', 'Trường đại học đầu tiên của Việt Nam.'],
        ['Lăng Chủ tịch Hồ Chí Minh, Chùa Một Cột', 'Quần thể Ba Đình.'],
        ['Hồ Tây, chùa Trấn Quốc', 'Hồ lớn, nhiều quán cà phê, hoàng hôn đẹp.'],
        ['Nhà thờ Lớn, Nhà hát Lớn', 'Kiến trúc Pháp tiêu biểu.'],
        ['Cầu Long Biên', 'Cây cầu lịch sử bắc qua sông Hồng.'],
        ['Làng gốm Bát Tràng, làng lụa Vạn Phúc', 'Các làng nghề gần nội thành.'],
        ['Làng cổ Đường Lâm (Sơn Tây)', 'Làng cổ với nhà đá ong.'],
        ['Vườn quốc gia Ba Vì', 'Rừng, núi, nghỉ dưỡng cuối tuần.'],
        ['Khu danh thắng chùa Hương', 'Hành hương đầu năm, đi thuyền trên suối Yến.'],
        ['Nhà tù Hỏa Lò, các bảo tàng', 'Bảo tàng Dân tộc học, Lịch sử Quân sự, Mỹ thuật.']
      ],
      checkins: ['Cà phê phố cổ nhìn ra hồ Gươm', 'Phố sách Đinh Lễ', 'Cầu Long Biên lúc hoàng hôn', 'Đường hoa loa kèn tháng 4', 'Phố Tạ Hiện về đêm', 'Đường Phan Đình Phùng mùa thu'],
      foods: ['Phở', 'Bún chả', 'Bún thang', 'Bún đậu mắm tôm', 'Chả cá Lã Vọng', 'Bánh cuốn Thanh Trì', 'Nem rán', 'Xôi', 'Cà phê trứng', 'Trà chanh', 'Kem Tràng Tiền', 'Cốm làng Vòng'],
      bestTime: 'Tháng 9 – 11 mùa thu mát mẻ, tháng 3 – 4 mùa xuân. Hoa sưa tháng 2 – 3, hoa loa kèn tháng 4, hoa sen tháng 6 – 7.',
      tips: 'Giao thông đông, nên đi bộ ở khu phố cổ và dùng ứng dụng gọi xe. Khu vực đường tàu có quy định an toàn, nên tuân thủ biển báo và hướng dẫn của địa phương.',
      tags: ['di sản', 'ẩm thực', 'check-in', 'thành phố']
    },
    'bac-ninh': {
      no: 11, name: 'Bắc Ninh', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Bắc Giang', 'Bắc Ninh'],
      paths: ['VN-54', 'VN-56'],
      stamp: 'Chùa Bút Tháp',
      intro: 'Vùng văn hóa Kinh Bắc với dân ca quan họ, chùa cổ, làng nghề và tranh Đông Hồ, cộng với vùng đồi núi Tây Yên Tử của Bắc Giang cũ.',
      highlights: [
        ['Chùa Bút Tháp', 'Một trong những ngôi chùa cổ đẹp nhất miền Bắc.'],
        ['Đền Đô', 'Đền thờ các vua nhà Lý.'],
        ['Chùa Dâu, chùa Phật Tích', 'Những ngôi chùa lâu đời.'],
        ['Làng tranh Đông Hồ', 'Làng nghề tranh dân gian.'],
        ['Làng gốm Phù Lãng', 'Làng nghề gốm truyền thống.'],
        ['Dân ca quan họ', 'Di sản văn hóa phi vật thể, hội Lim vào mùa xuân.'],
        ['Tây Yên Tử, Suối Mỡ, hồ Cấm Sơn', 'Cảnh quan núi, hồ, suối của Bắc Giang cũ.']
      ],
      checkins: ['Chùa Bút Tháp', 'Đền Đô', 'Làng Đông Hồ', 'Hồ Cấm Sơn', 'Vườn vải mùa chín'],
      foods: ['Bánh phu thê Đình Bảng', 'Nem Bùi', 'Bánh tẻ', 'Vải thiều Lục Ngạn (tháng 6)', 'Mì Chũ', 'Bánh đa Kế', 'Gà đồi Yên Thế', 'Rượu làng Vân'],
      bestTime: 'Tháng 1 – 2 âm lịch lễ hội xuân và hội Lim; tháng 6 mùa vải; tháng 9 – 11 trời mát.',
      tips: 'Nhiều điểm nằm gần nhau, có thể đi trong một ngày từ Hà Nội. Hội Lim rất đông, nên đi sớm.',
      tags: ['di sản', 'lễ hội']
    },
    'quang-ninh': {
      no: 12, name: 'Quảng Ninh', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Quảng Ninh (giữ nguyên)'],
      paths: ['VN-13'],
      stamp: 'Vịnh Hạ Long',
      intro: 'Tỉnh có vịnh Hạ Long, vịnh Bái Tử Long, các đảo biển, Yên Tử và vùng biên giới Móng Cái. Đây là một trong những điểm du lịch lớn nhất cả nước.',
      highlights: [
        ['Vịnh Hạ Long', 'Di sản thiên nhiên thế giới UNESCO, thăm hang Sửng Sốt, đảo Titop, làng chài Cửa Vạn.'],
        ['Vịnh Bái Tử Long, Vân Đồn, Quan Lạn, Minh Châu', 'Bãi biển hoang sơ, ít đông hơn Hạ Long.'],
        ['Cô Tô', 'Đảo biển trong xanh, hải đăng, biển cát trắng.'],
        ['Bãi Cháy, Tuần Châu, Sun World Hạ Long', 'Khu giải trí và nghỉ dưỡng.'],
        ['Khu danh thắng Yên Tử', 'Trung tâm Phật giáo Trúc Lâm, núi thiêng, cáp treo. Quần thể Yên Tử – Vĩnh Nghiêm – Côn Sơn, Kiếp Bạc đã được UNESCO ghi danh năm 2025.'],
        ['Bình Liêu, Móng Cái, Trà Cổ', 'Vùng biên giới, núi non, bờ biển dài.'],
        ['Bảo tàng Quảng Ninh', 'Kiến trúc nổi bật, trưng bày về than và văn hóa vùng.']
      ],
      checkins: ['Du thuyền ngắm vịnh lúc hoàng hôn', 'Cầu Bãi Cháy, cầu Bạch Đằng', 'Bãi biển Cô Tô', 'Chùa Yên Tử và cáp treo', 'Bình Liêu mùa lúa chín'],
      foods: ['Chả mực Hạ Long', 'Sá sùng', 'Ngán Vân Đồn', 'Hải sản tươi', 'Bánh gật gù', 'Gà Tiên Yên', 'Rượu ba kích', 'Bánh cuốn', 'Bún bề bề'],
      bestTime: 'Tháng 4 – 6 và tháng 9 – 11. Mùa bão thường tập trung tháng 7 – 9, cần theo dõi dự báo.',
      tips: 'Nên chọn tàu du lịch có giấy phép và áo phao đầy đủ. Chọn công ty uy tín, hỏi rõ lịch trình và chi phí trước khi đặt.',
      tags: ['biển', 'di sản', 'nghỉ dưỡng']
    },
    'hai-phong': {
      no: 13, name: 'Hải Phòng', type: 'Thành phố trực thuộc trung ương', region: 'bac',
      formedFrom: ['Hải Dương', 'Hải Phòng'],
      paths: ['VN-61', 'VN-HP'],
      stamp: 'Cát Bà · Lan Hạ',
      intro: 'Thành phố cảng với đảo Cát Bà, vịnh Lan Hạ, biển Đồ Sơn, ẩm thực đường phố nổi tiếng, cộng với các di tích Côn Sơn – Kiếp Bạc của Hải Dương cũ.',
      highlights: [
        ['Đảo Cát Bà, vịnh Lan Hạ', 'Vịnh Hạ Long – Quần đảo Cát Bà là Di sản thế giới, nhiều hoạt động biển.'],
        ['Vườn quốc gia Cát Bà', 'Rừng và động vật quý, đường mòn đi bộ.'],
        ['Biển Đồ Sơn', 'Bãi biển gần trung tâm, khu nghỉ dưỡng.'],
        ['Đảo Bạch Long Vĩ', 'Đảo xa bờ.'],
        ['Nhà hát Lớn Hải Phòng, các tòa nhà Pháp', 'Kiến trúc thuộc địa.'],
        ['Văn Miếu Mao Điền, Côn Sơn – Kiếp Bạc', 'Di tích văn hóa, lịch sử của Hải Dương cũ.']
      ],
      checkins: ['Hoàng hôn Cát Bà', 'Vịnh Lan Hạ', 'Hoa phượng đỏ tháng 5 trên phố', 'Biển Đồ Sơn'],
      foods: ['Bánh đa cua', 'Bánh mì cay', 'Nem cua bể', 'Bún tôm', 'Bún cá cay', 'Bánh đậu xanh Hải Dương', 'Bánh gai Ninh Giang', 'Vải thiều Thanh Hà'],
      bestTime: 'Tháng 5 – 10 là mùa biển; tháng 5 hoa phượng nở; mùa bão tháng 7 – 9.',
      tips: 'Cát Bà đông cuối tuần và hè, nên đặt phòng sớm và kiểm tra lịch phà, tàu cao tốc.',
      tags: ['biển', 'ẩm thực', 'nghỉ dưỡng']
    },
    'hung-yen': {
      no: 14, name: 'Hưng Yên', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Thái Bình', 'Hưng Yên'],
      paths: ['VN-20', 'VN-66'],
      stamp: 'Phố Hiến',
      intro: 'Vùng đồng bằng với văn hóa làng, phố Hiến cổ, bãi biển Đồng Châu và các chùa, đền nổi tiếng.',
      highlights: [
        ['Phố Hiến', 'Thương cảng cổ, nhiều đền, chùa, đình.'],
        ['Văn Miếu Xích Đằng, chùa Chuông', 'Di tích văn hóa, kiến trúc truyền thống.'],
        ['Chùa Keo (Thái Bình)', 'Kiến trúc gỗ cổ nổi tiếng.'],
        ['Bãi biển Đồng Châu', 'Khu biển của Thái Bình cũ.'],
        ['Đền Trần (Hưng Hà)', 'Quần thể di tích thờ các vua Trần.'],
        ['Đền Đồng Bằng', 'Điểm tâm linh nổi tiếng.']
      ],
      checkins: ['Phố Hiến', 'Chùa Keo', 'Biển Đồng Châu', 'Vườn nhãn mùa chín'],
      foods: ['Nhãn lồng Hưng Yên (tháng 7 – 8)', 'Tương Bần', 'Chè lam Phố Hiến', 'Gà Đông Tảo', 'Bánh cáy làng Nguyễn', 'Các món hải sản'],
      bestTime: 'Mùa nhãn tháng 7 – 8; mùa lễ hội mùa xuân; tháng 5 – 9 đi biển.',
      tips: 'Nhiều điểm gần Hà Nội, thích hợp đi ngắn ngày.',
      tags: ['di sản', 'ẩm thực']
    },
    'ninh-binh': {
      no: 15, name: 'Ninh Bình', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Hà Nam', 'Nam Định', 'Ninh Bình'],
      paths: ['VN-63', 'VN-67', 'VN-18'],
      stamp: 'Tràng An · Tam Cốc',
      intro: 'Quần thể danh thắng Tràng An là Di sản thế giới UNESCO; tỉnh mới còn có Phủ Dầy, chùa Tam Chúc và biển Quất Lâm, đủ cho nhiều lựa chọn du lịch.',
      highlights: [
        ['Tràng An', 'Quần thể danh thắng, đi thuyền qua hang động giữa núi đá vôi.'],
        ['Tam Cốc – Bích Động', 'Thuyền trên sông Ngô Đồng, cánh đồng lúa chín.'],
        ['Hang Múa', 'Leo khoảng 500 bậc để ngắm toàn cảnh.'],
        ['Cố đô Hoa Lư', 'Kinh đô nhà Đinh, nhà Tiền Lê.'],
        ['Chùa Bái Đính', 'Quần thể chùa lớn nhất Việt Nam.'],
        ['Khu bảo tồn đất ngập nước Vân Long', 'Nơi có vọoc mông trắng, đi thuyền ngắm chim.'],
        ['Vườn quốc gia Cúc Phương', 'Rừng nguyên sinh, trung tâm cứu hộ linh trưởng.'],
        ['Nhà thờ đá Phát Diệm', 'Kiến trúc kết hợp Đông – Tây.'],
        ['Chùa Tam Chúc (Hà Nam cũ)', 'Quần thể chùa lớn ven hồ.'],
        ['Phủ Dầy, chùa Cổ Lễ, Đền Trần Nam Định', 'Di tích tâm linh.'],
        ['Vườn quốc gia Xuân Thủy, biển Quất Lâm', 'Vùng ven biển, đất ngập nước.']
      ],
      checkins: ['Cánh đồng lúa vàng Tam Cốc (tháng 5 – 6)', 'Đỉnh Hang Múa', 'Thuyền Tràng An', 'Chùa Bái Đính', 'Hang Múa lúc hoàng hôn'],
      foods: ['Dê núi', 'Cơm cháy', 'Ốc núi', 'Miến lươn', 'Nem chạo Yên Mạc', 'Phở bò Nam Định', 'Bánh nhãn', 'Kẹo siu châu', 'Chuối ngự Đại Hoàng'],
      bestTime: 'Tháng 5 – 6 lúa chín ở Tam Cốc; tháng 9 – 11 trời mát; tháng 1 – 3 lễ hội xuân.',
      tips: 'Cuối tuần và dịp lễ rất đông, nên đi sớm để tránh xếp hàng thuyền.',
      tags: ['di sản', 'núi', 'chữa lành']
    }
  };
  Object.assign(window.UNITS, U);
})();
