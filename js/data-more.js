/* ==========================================================================
   My VIETNAM — DỮ LIỆU PHỦ TOÀN QUỐC (Giai đoạn 2)
   Bộ khung rút gọn: định danh + top 5 địa danh + 4 món đặc sản.
   Bingo được sinh tự động từ địa danh/món ăn. Toạ độ ghim tự xếp theo khung tỉnh.
   ========================================================================== */
(function () {
  // [tên, vùng, biệt danh, [3 từ khoá], nhiệt độ, âm thanh,
  //  [[địa danh, loại, mô tả ngắn]...], [[món, vị, giá, địa chỉ]...]]
  const B = {
    'VN-01': ['Lai Châu', 'bac', 'Nóc nhà Đông Dương', ['Fansipan', 'Đèo', 'Hoa'], 22, 'wind', [
      ['Đỉnh Fansipan', 'thien-nhien', 'Mái nhà Đông Dương 3.147 m, đi cáp treo hoặc trekking 2 ngày.'],
      ['Đèo Ô Quy Hồ', 'checkin', 'Cung đèo dài nhất Việt Nam nối Lào Cai, sương phủ quanh năm.'],
      ['Bản Sìn Chải', 'checkin', 'Làng người Mông dưới chân Fansipan, ruộng bậc thang đẹp tháng 9.'],
      ['Suối khoáng nóng Bình Lư', 'chua-lanh', 'Suối nước nóng tự nhiên giữa thung lũng.'],
      ['Chợ Tam Đường', 'am-thuc', 'Chợ vùng cao họp sáng sớm, nhiều món núi rừng.']
    ], [
      ['Thắng cố', 'Đậm thảo mộc, thịt bò tươi', '50.000đ', 'Chợ Tam Đường'],
      ['Cơm lam', 'Nếp nướng ống tre, dẻo thơm', '20.000đ', 'Bản Sìn Chải'],
      ['Rượu ngô', 'Nồng, hậu ngọt', '30.000đ/chén', 'Quán bản địa'],
      ['Bánh chưng đen', 'Gạo nếp nhuộm tro, nhân đỗ', '25.000đ', 'Chợ phiên']
    ]],

    'VN-02': ['Lào Cai', 'bac', 'Thành phố trong sương', ['Sa Pa', 'Ruộng bậc thang', 'Tuyết'], 15, 'wind', [
      ['Sa Pa', 'checkin', 'Thị trấn trong mây, chợ tình và những homestay nhìn thung lũng Mường Hoa.'],
      ['Bản Cát Cát', 'checkin', 'Làng H,Mông gần trung tâm, thác nước và cầu tre.'],
      ['Thung lũng Mường Hoa', 'thien-nhien', 'Ruộng bậc thang lớn nhất vùng, đẹp nhất tháng 9.'],
      ['Y Tý', 'thien-nhien', 'Huyện biên giới mù sương, săn mây và hoa đỗ quyên.'],
      ['Bắc Hà', 'am-thuc', 'Cao nguyên trắng với chợ phiên Chủ nhật nổi tiếng.']
    ], [
      ['Lẩu cá hồi Sa Pa', 'Cá hồi tươi nước lạnh, lẩu chua cay', '300.000đ/nồi', 'Nhà hàng Sa Pa'],
      ['Thắng cố', 'Nước dùng đậm, thịt ngựa', '50.000đ', 'Chợ Bắc Hà'],
      ['Bánh mì Sapa', 'Vỏ giòn nhân pate, thịt nướng', '25.000đ', 'Phố Cầu Mây'],
      ['Rượu táo mèo', 'Chua ngọt, thơm trái rừng', '80.000đ/chai', 'Chợ Sa Pa']
    ]],

    'VN-04': ['Cao Bằng', 'bac', 'Xứ sở thác Bản Giốc', ['Thác', 'Công viên địa chất', 'Pác Bó'], 23, 'gong', [
      ['Thác Bản Giốc', 'thien-nhien', 'Thác nước hùng vĩ nhất Việt Nam, nằm trên biên giới Việt – Trung.'],
      ['Động Ngườm Ngao', 'thien-nhien', 'Hang động dài 2 km với nhũ đá lung linh.'],
      ['Pác Bó', 'di-san', 'Suối Lê-nin, núi Các Mác – nơi Bác Hồ từng sống.'],
      ['Làng đá Khuổi Ky', 'checkin', 'Làng người Tày với nhà đá cổ bên dòng suối.'],
      ['Núi Mắt Thần', 'checkin', 'Hồ nước trong vắt giữa vòng núi đá.']
    ], [
      ['Vịt quay 7 vị', 'Vỏ giòn, tẩm 7 loại gia vị', '280.000đ/con', 'Phố Cao Bằng'],
      ['Bánh cuốn Cao Bằng', 'Vỏ mỏng, nhân thịt, mộc nhĩ', '25.000đ', 'Chợ Cao Bằng'],
      ['Hạt dẻ Trùng Khánh', 'Bùi, ngọt, luộc nóng', '50.000đ/kg', 'Trùng Khánh'],
      ['Phở chua', 'Chua ngọt, thịt heo quay, khoai lang', '40.000đ', 'Quán phở chua']
    ]],

    'VN-05': ['Sơn La', 'bac', 'Cao nguyên Mộc Châu', ['Đồi chè', 'Mộc Châu', 'Hoa mận'], 20, 'wind', [
      ['Mộc Châu', 'checkin', 'Cao nguyên xanh với đồi chè, đồi hoa và nông trại bò sữa.'],
      ['Thác Dải Yếm', 'thien-nhien', 'Thác hai tầng nước trắng xoá giữa rừng.'],
      ['Hang Sơn Mộc Hương', 'thien-nhien', 'Hang động nguyên sơ ít người biết.'],
      ['Rừng thông Bản Áng', 'chua-lanh', 'Rừng thông và hồ nước yên tĩnh để cắm trại.'],
      ['Cầu Pá Uôn', 'checkin', 'Cây cầu dài vắt qua hồ thuỷ điện, view rất rộng.']
    ], [
      ['Bê chao Mộc Châu', 'Bê vàng chao mềm, thơm gừng', '150.000đ', 'Nhà hàng Mộc Châu'],
      ['Pịa', 'Món nội tạng lên men đặc trưng Tây Bắc', '60.000đ', 'Bản địa'],
      ['Sữa chua Mộc Châu', 'Sánh mịn, chua dịu', '15.000đ/hộp', 'Trại bò sữa'],
      ['Xôi nếp nương', 'Dẻo thơm, ăn cùng chẩm chéo', '20.000đ', 'Chợ Mộc Châu']
    ]],

    'VN-06': ['Yên Bái', 'bac', 'Miền sơn cước Tây Bắc', ['Mù Cang Chải', 'Ruộng bậc thang', 'Hồ'], 24, 'wind', [
      ['Mù Cang Chải', 'checkin', 'Ruộng bậc thang kỳ vĩ, mùa lúa chín tháng 9 rực vàng.'],
      ['Đèo Khau Phạ', 'checkin', 'Một trong tứ đại đỉnh đèo, điểm dù lượn nổi tiếng.'],
      ['Hồ Thác Bà', 'chua-lanh', 'Hồ thuỷ điện với hàng trăm đảo nhỏ, đi thuyền rất yên.'],
      ['Suối Giàng', 'chua-lanh', 'Vùng chè shan tuyết cổ thụ, khí hậu mát lạnh.'],
      ['Đồng Khám', 'am-thuc', 'Bản người Thái, ẩm thực núi rừng đặc sắc.']
    ], [
      ['Cá hồi Thác Bà', 'Cá hồi nước ngọt, thịt chắc', '250.000đ', 'Nhà hàng hồ Thác Bà'],
      ['Xôi ngũ sắc', 'Nhuộm lá rừng, dẻo thơm', '25.000đ', 'Chợ Mù Cang Chải'],
      ['Bánh lỗ', 'Bánh gạo nếp có lỗ, ăn cùng mật', '15.000đ', 'Bản Thái'],
      ['Rau sắng', 'Rau rừng nấu canh, ngọt mát', '40.000đ', 'Quán địa phương']
    ]],

    'VN-07': ['Tuyên Quang', 'bac', 'Thủ đô kháng chiến', ['Na Hang', 'Hồ thuỷ điện', 'Lễ hội'], 25, 'river', [
      ['Hồ Na Hang', 'thien-nhien', 'Hồ nước xanh ngọc giữa núi đá vôi, du thuyền ngắm cảnh.'],
      ['Thác Mơ Khuôn Hà', 'thien-nhien', 'Thác nhiều tầng, nước mát lạnh.'],
      ['Khu di tích Tân Trào', 'di-san', 'Thủ đô kháng chiến, mái đình Hồng Thái lịch sử.'],
      ['Động Tiên', 'thien-nhien', 'Hang động có nhũ đá màu trắng như mây.'],
      ['Làng văn hoá Thái Hải', 'checkin', 'Làng Thái cổ với nhà sàn và lễ hội then.']
    ], [
      ['Thịt trâu gác bếp', 'Khô, thơm mùi khói', '180.000đ', 'Chợ Tuyên Quang'],
      ['Bánh gai', 'Dẻo, nhân đỗ ngọt', '15.000đ', 'Làng bánh gai'],
      ['Cơm lam', 'Nếp nướng ống tre', '20.000đ', 'Hồ Na Hang'],
      ['Măng đắng', 'Đắng nhẹ, ăn với thịt nướng', '40.000đ', 'Quán địa phương']
    ]],

    'VN-09': ['Lạng Sơn', 'bac', 'Xứ Lạng', ['Ải Chi Lăng', 'Mẫu Sơn', 'Phở chua'], 23, 'wind', [
      ['Động Tam Thanh', 'thien-nhien', 'Hang động trong lòng thành phố, có nhũ đá đẹp.'],
      ['Núi Mẫu Sơn', 'thien-nhien', 'Đỉnh núi lạnh nhất miền Bắc, có tuyết mùa đông.'],
      ['Ải Chi Lăng', 'di-san', 'Cửa ải lịch sử chắn giữ biên giới phía bắc.'],
      ['Chợ Đông Kinh', 'am-thuc', 'Chợ lớn nhất xứ Lạng, đặc sản và vải thiều.'],
      ['Làng Lợi', 'checkin', 'Làng đá cổ yên bình, tường đá xếp tay.']
    ], [
      ['Phở chua', 'Chua ngọt, khoai lang chiên, thịt quay', '40.000đ', 'Phố phở chua'],
      ['Vịt quay Lạng Sơn', 'Vỏ giòn, thơm hồi', '280.000đ/con', 'Chợ Đông Kinh'],
      ['Bánh cuốn trứng', 'Bánh mỏng, trứng lòng đào', '25.000đ', 'Quán sáng'],
      ['Na Chi Lăng', 'Ngọt, hạt nhỏ', '60.000đ/kg', 'Chợ Chi Lăng']
    ]],

    'VN-13': ['Quảng Ninh', 'bac', 'Kỳ quan Hạ Long', ['Vịnh Hạ Long', 'Du thuyền', 'Yên Tử'], 24, 'wave', [
      ['Vịnh Hạ Long', 'thien-nhien', 'Di sản thiên nhiên thế giới với gần 2.000 đảo đá vôi trên biển.'],
      ['Hang Sửng Sốt', 'thien-nhien', 'Hang lớn nhất vịnh, nhũ đá cao như thánh đường.'],
      ['Đảo Tuần Châu', 'bien-dao', 'Bãi biển nhân tạo, giải trí và hải sản.'],
      ['Yên Tử', 'di-san', 'Non thiêng Phật giáo, cáp treo lên chùa Đồng.'],
      ['Cô Tô', 'bien-dao', 'Đảo nhỏ nước trong, bình minh trên bãi Vàn Chảy.']
    ], [
      ['Chả mực Hạ Long', 'Mực tươi giã tay, dai ngọt', '120.000đ', 'Nhà hàng Bãi Cháy'],
      ['Sam biển', 'Trứng sam béo, thịt dai', '200.000đ', 'Quán hải sản'],
      ['Bún bề bề', 'Bề bề tươi, nước dùng ngọt', '60.000đ', 'Hòn Gai'],
      ['Bánh gật gù', 'Bánh gạo mềm, chấm mắm', '10.000đ', 'Chợ Hạ Long']
    ]],

    'VN-14': ['Hoà Bình', 'bac', 'Cửa ngõ Tây Bắc', ['Thung Nai', 'Mai Châu', 'Hồ'], 25, 'gong', [
      ['Mai Châu', 'chua-lanh', 'Thung lũng người Thái với ruộng lúa, nhà sàn và đi xe đạp.'],
      ['Thung Nai', 'chua-lanh', 'Hồ thuỷ điện với đảo nhỏ, thuyền và homestay ven nước.'],
      ['Động Đá Bạc', 'thien-nhien', 'Hang đá dài 300 m với nhũ đá lấp lánh.'],
      ['Bản Lác', 'checkin', 'Làng du lịch cộng đồng người Thái lâu đời.'],
      ['Suối khoáng Kim Bôi', 'chua-lanh', 'Suối nước nóng tự nhiên, tốt cho sức khoẻ.']
    ], [
      ['Cơm lam thịt nướng', 'Nếp ống tre, thịt heo mường nướng', '120.000đ', 'Mai Châu'],
      ['Rượu cần', 'Rượu nếp lên men trong ché, uống bằng cần', '100.000đ', 'Bản Lác'],
      ['Cá nướng sông Đà', 'Cá sông nướng than, chấm muối chanh', '150.000đ', 'Thung Nai'],
      ['Xôi nếp nương', 'Dẻo thơm, hạt đều', '20.000đ', 'Bản Thái']
    ]],

    'VN-15': ['Hà Tây (Hà Nội)', 'bac', 'Xứ Đoài', ['Chùa Hương', 'Ba Vì', 'Làng cổ'], 26, 'city', [
      ['Chùa Hương', 'di-san', 'Quần thể chùa trong núi, lễ hội xuân lớn nhất miền Bắc.'],
      ['Vườn quốc gia Ba Vì', 'thien-nhien', 'Núi Ba Vì, rừng thông và nhà thờ cổ trên đỉnh.'],
      ['Đường Lâm', 'di-san', 'Làng cổ đá ong, quê hương Ngô Quyền.'],
      ['Đồi chè Ba Trại', 'checkin', 'Đồi chè xanh mướt với những luống cong mềm.'],
      ['Thác Ao Vua', 'thien-nhien', 'Thác nước nổi tiếng gần Hà Nội, có hồ bơi tự nhiên.']
    ], [
      ['Gà đồi Ba Vì', 'Gà thả đồi, thịt dai ngọt', '280.000đ/con', 'Nhà hàng Ba Vì'],
      ['Sữa tươi Ba Vì', 'Sữa bò tươi nguyên chất', '20.000đ/hộp', 'Trang trại Ba Vì'],
      ['Bánh tẻ Phú Nhi', 'Bánh gạo mềm, nhân thịt', '10.000đ', 'Phú Nhi'],
      ['Chè lam', 'Ngọt dẻo, thơm gừng', '15.000đ', 'Đường Lâm']
    ]],

    'VN-18': ['Ninh Bình', 'bac', 'Di sản Tràng An', ['Tràng An', 'Bái Đính', 'Núi đá'], 25, 'river', [
      ['Tràng An', 'thien-nhien', 'Di sản kép: thuyền nan xuyên hang đá, phim Kong từng quay tại đây.'],
      ['Tam Cốc – Bích Động', 'thien-nhien', 'Đi thuyền giữa ruộng lúa và vách núi đá.'],
      ['Chùa Bái Đính', 'di-san', 'Quần thể chùa lớn nhất Việt Nam, hành lang La Hán 500 tượng.'],
      ['Hang Múa', 'checkin', '500 bậc đá lên đỉnh nhìn toàn cảnh Tam Cốc.'],
      ['Cố đô Hoa Lư', 'di-san', 'Kinh đô đầu tiên của nhà nước phong kiến Việt Nam.']
    ], [
      ['Thịt dê núi', 'Dê núi chắc thịt, tái chanh, nướng', '300.000đ', 'Nhà hàng Tam Cốc'],
      ['Cơm cháy', 'Giòn rụm, ăn cùng thịt mắm', '60.000đ', 'Đặc sản Ninh Bình'],
      ['Ốc luộc', 'Ốc nhồi thịt, sả ớt', '50.000đ', 'Quán địa phương'],
      ['Rượu Kim Sơn', 'Nồng, thơm men lá', '60.000đ/chai', 'Kim Sơn']
    ]],

    'VN-20': ['Thái Bình', 'bac', 'Quê lúa', ['Biển Quỳnh', 'Đền Trần', 'Cà phê muối'], 26, 'city', [
      ['Biển Quỳnh Côi', 'bien-dao', 'Bãi biển hoang sơ, ngắm bình minh trên bãi triều.'],
      ['Đền Trần Thái Bình', 'di-san', 'Khu di tích nhà Trần, lễ hội tháng 8 âm lịch.'],
      ['Chùa Keo', 'di-san', 'Ngôi chùa gỗ cổ thế kỷ 17, kiến trúc đẹp bậc nhất.'],
      ['Đồng Chùa', 'checkin', 'Vùng chiếu cói truyền thống, hoàng hôn trên đồng.'],
      ['Vườn quốc gia Thái Thuỵ', 'thien-nhien', 'Vùng đất ngập nước, nhiều loài chim di cư.']
    ], [
      ['Gỏi cá mè', 'Cá mè tươi, chua cay đặc trưng', '80.000đ', 'Quán địa phương'],
      ['Bánh giò Thái Bình', 'Bánh nóng, nhân thịt nấm', '15.000đ', 'Chợ Thái Bình'],
      ['Sứa đỏ', 'Sứa tươi, giòn, ăn cùng mắm', '70.000đ', 'Vùng biển Quỳnh'],
      ['Khoai lang nướng', 'Bùi ngọt, nướng than', '15.000đ', 'Ven đường']
    ]],

    'VN-21': ['Thanh Hoá', 'bac', 'Đất địa linh', ['Sầm Sơn', 'Pù Luông', 'Thành Nhà Hồ'], 26, 'wave', [
      ['Thành Nhà Hồ', 'di-san', 'Di sản thế giới, thành đá cổ duy nhất còn nguyên vẹn ở Đông Nam Á.'],
      ['Pù Luông', 'thien-nhien', 'Ruộng bậc thang và bản Thái yên bình, trekking nhẹ.'],
      ['Sầm Sơn', 'bien-dao', 'Bãi biển dài, hải sản tươi, gần Hà Nội nhất.'],
      ['Suối cá thần Cẩm Lương', 'thien-nhien', 'Dòng suối đầy cá, người dân coi là cá thiêng.'],
      ['Thác Mây', 'chua-lanh', 'Thác nhiều tầng xanh mát giữa rừng.']
    ], [
      ['Nem chua Thanh Hoá', 'Chua, giòn, thơm lá chuối', '10.000đ/chiếc', 'Chợ Thanh Hoá'],
      ['Bánh cuốn', 'Mỏng, nhân thịt, nước mắm chua ngọt', '25.000đ', 'Quán sáng'],
      ['Chả tôm Sầm Sơn', 'Tôm giã, chiên vàng', '80.000đ', 'Sầm Sơn'],
      ['Cơm lam chấm muối vừng', 'Dẻo thơm, ăn cùng muối vừng', '20.000đ', 'Pù Luông']
    ]],

    'VN-22': ['Nghệ An', 'bac', 'Quê Bác', ['Cửa Lò', 'Đảo chè', 'Miến lươn'], 25, 'river', [
      ['Làng Sen quê Bác', 'di-san', 'Khu di tích làng Sen – làng Hoàng Trù, nhà Bác Hồ thuở nhỏ.'],
      ['Đảo chè Thanh Chương', 'checkin', 'Ốc đảo chè giữa hồ nước, sáng sớm phủ sương.'],
      ['Biển Cửa Lò', 'bien-dao', 'Bãi biển dài, hải sản và sóng nhẹ.'],
      ['Thác Khe Kèm', 'thien-nhien', 'Thác nước trong rừng quốc gia Pù Mát.'],
      ['Động Thẩm Ồm', 'thien-nhien', 'Hang động hoang sơ, sông ngầm bên trong.']
    ], [
      ['Miến lươn trộn', 'Lươn chiên giòn, miến dong dai', '55.000đ', 'Quán phố Nghệ An'],
      ['Nhút Thanh Chương', 'Mít non muối, chua, ăn với thịt luộc', '40.000đ', 'Chợ Vinh'],
      ['Bánh mướt', 'Bánh gạo mỏng cuốn thịt, nước dùng', '25.000đ', 'Quán sáng'],
      ['Hải sản Cửa Lò', 'Tôm, mực, ghẹ nướng', '250.000đ/người', 'Cửa Lò']
    ]],

    'VN-23': ['Hà Tĩnh', 'bac', 'Miền đất hát ví', ['Thiên Cầm', 'Chùa Hương Tích', 'Ví giặm'], 25, 'wave', [
      ['Biển Thiên Cầm', 'bien-dao', 'Bãi biển cong hình cánh cung dưới chân núi.'],
      ['Chùa Hương Tích', 'di-san', 'Ngôi chùa trên núi Hồng Lĩnh, cáp treo và view rộng.'],
      ['Kẻ Gỗ', 'chua-lanh', 'Hồ chứa nước lớn với rừng thông xung quanh.'],
      ['Làng Trường Lưu', 'di-san', 'Làng văn hoá cổ với nhà thờ họ và giếng cổ.'],
      ['Đèo Ngang', 'checkin', 'Ranh giới Hà Tĩnh – Quảng Bình, hoàng hôn trên biển rất đẹp.']
    ], [
      ['Kẹo cu đơ', 'Ngọt dẻo lạc, thơm gừng', '15.000đ/chiếc', 'Cửa hàng đặc sản'],
      ['Bánh đa đỏ', 'Dai, ăn với cua đồng', '30.000đ', 'Quán địa phương'],
      ['Mực nhảy', 'Mực tươi nhảy, hấp sả', '200.000đ', 'Thiên Cầm'],
      ['Bánh bèo Hà Tĩnh', 'Mềm, tôm chấy', '20.000đ', 'Chợ Hà Tĩnh']
    ]],

    'VN-24': ['Quảng Bình', 'trung', 'Vương quốc hang động', ['Sơn Đoòng', 'Phong Nha', 'Biển'], 26, 'river', [
      ['Động Phong Nha', 'thien-nhien', 'Hang động có sông ngầm dài nhất, di sản thế giới.'],
      ['Hang Sơn Đoòng', 'thien-nhien', 'Hang lớn nhất thế giới, tour khám phá 4 ngày.'],
      ['Động Thiên Đường', 'thien-nhien', 'Hang khô dài 31 km, nhũ đá như cung điện.'],
      ['Suối Nước Moọc', 'chua-lanh', 'Nước xanh ngắt, tắm và chèo kayak giữa rừng.'],
      ['Biển Nhật Lệ', 'bien-dao', 'Bãi biển cát mịn cạnh cửa sông, hải sản rẻ.']
    ], [
      ['Bánh canh cá lóc', 'Nước dùng ngọt cá, sợi bột dai', '30.000đ', 'Đồng Hới'],
      ['Khoai gạo', 'Bánh khoai chiên giòn, nhân tôm', '15.000đ', 'Chợ Đồng Hới'],
      ['Hải sản Nhật Lệ', 'Tôm, cá, mực nướng', '220.000đ/người', 'Nhật Lệ'],
      ['Cháo canh Quảng Bình', 'Sợi bột to, nước dùng đậm', '35.000đ', 'Quán địa phương']
    ]],

    'VN-25': ['Quảng Trị', 'trung', 'Đất lửa', ['Địa đạo Vịnh Mốc', 'Cửa Tùng', 'Lịch sử'], 26, 'bell', [
      ['Địa đạo Vịnh Mốc', 'di-san', 'Hệ thống địa đạo dưới lòng đất, chứng tích chiến tranh.'],
      ['Thành cổ Quảng Trị', 'di-san', 'Di tích lịch sử 81 ngày đêm, không gian tưởng niệm.'],
      ['Biển Cửa Tùng', 'bien-dao', 'Bãi biển được mệnh danh "Nữ hoàng của các bãi tắm".'],
      ['Đảo Cồn Cỏ', 'bien-dao', 'Đảo tiền tiêu, nước trong, ít người đến.'],
      ['Làng Vây', 'di-san', 'Căn cứ lịch sử trên đường Trường Sơn.']
    ], [
      ['Cháo bột cá', 'Nước dùng cá đậm, bột mịn', '30.000đ', 'Quán Đông Hà'],
      ['Bánh ướt', 'Bánh gạo mỏng, nhân tôm thịt', '25.000đ', 'Chợ Đông Hà'],
      ['Hải sản Cửa Tùng', 'Tôm, mực, cá tươi', '200.000đ/người', 'Cửa Tùng'],
      ['Khoai lang mật', 'Ngọt bùi, nướng than', '15.000đ', 'Gio Linh']
    ]],

    'VN-28': ['Kon Tum', 'trung', 'Cao nguyên đại ngàn', ['Ngã ba Đông Dương', 'Cồng chiêng', 'Gỗ'], 23, 'gong', [
      ['Nhà thờ gỗ Kon Tum', 'di-san', 'Nhà thờ gỗ thế kỷ 19, kiến trúc độc đáo bên dòng Đăk Bla.'],
      ['Ngã ba Đông Dương', 'checkin', 'Điểm giao ba nước Việt – Lào – Campuchia.'],
      ['Măng Đen', 'chua-lanh', 'Thị trấn sương mù, thác và rừng thông.'],
      ['Làng Kon Kơ Tu', 'checkin', 'Làng Bahnar với nhà rông cao và cồng chiêng.'],
      ['Suối Đắk Ke', 'thien-nhien', 'Suối nước trong, đá phủ rêu xanh.']
    ], [
      ['Gỏi lá', 'Rau rừng cuốn thịt, chấm nước sốt đậm', '120.000đ', 'Nhà hàng Kon Tum'],
      ['Cơm lam ống tre', 'Nếp nướng, dẻo thơm', '20.000đ', 'Măng Đen'],
      ['Rượu ghè', 'Rượu cần truyền thống Bahnar', '100.000đ', 'Làng Kon Kơ Tu'],
      ['Cá tầm Măng Đen', 'Cá hồi/cá tầm nước lạnh', '300.000đ', 'Măng Đen']
    ]],

    'VN-29': ['Quảng Ngãi', 'trung', 'Quê hương núi Ấn', ['Lý Sơn', 'Sa Huỳnh', 'Mì Quảng'], 27, 'wave', [
      ['Đảo Lý Sơn', 'bien-dao', 'Đảo tỏi giữa biển, hang Câu, cổng Tò Vò đẹp lạ.'],
      ['Mũi Sa Huỳnh', 'checkin', 'Bãi biển hoang sơ với đá đen và nước xanh.'],
      ['Thiên Ấn Niêm Hà', 'thien-nhien', 'Núi Ấn – sông Trà, biểu tượng của Quảng Ngãi.'],
      ['Làng gốm Mỹ Thiện', 'checkin', 'Làng gốm cổ với lò nung truyền thống.'],
      ['Ba Tơ', 'thien-nhien', 'Thác nước và rừng nguyên sinh ít người biết.']
    ], [
      ['Mì Quảng', 'Sợi vàng, nước dùng nghệ, đậu phộng', '35.000đ', 'Quán mì Quảng'],
      ['Bánh xèo tôm nhảy', 'Vỏ giòn, tôm tươi', '25.000đ', 'Quán địa phương'],
      ['Tỏi Lý Sơn', 'Thơm nồng, củ chắc', '40.000đ/chùm', 'Cảng Sa Kỳ'],
      ['Don Lý Sơn', 'Don biển nấu canh, ngọt mát', '150.000đ', 'Lý Sơn']
    ]],

    'VN-30': ['Gia Lai', 'trung', 'Phố núi Pleiku', ['Biển Hồ', 'Cồng chiêng', 'Cà phê'], 22, 'gong', [
      ['Biển Hồ', 'thien-nhien', 'Hồ nước miệng núi lửa trong xanh, rừng thông bao quanh.'],
      ['Núi lửa Chư Đăng Ya', 'checkin', 'Miệng núi lửa phủ cỏ, mùa hoa dã quỳ rực rỡ.'],
      ['Thác Phú Cường', 'thien-nhien', 'Thác 45 m hùng vĩ giữa rừng.'],
      ['Chùa Minh Thành', 'di-san', 'Ngôi chùa kiến trúc Ấn – Nhật nổi bật.'],
      ['Làng Plei Ốp', 'checkin', 'Làng Jrai với nhà rông và không gian cồng chiêng.']
    ], [
      ['Phở khô Gia Lai', 'Sợi phở khô, nước dùng đậm', '35.000đ', 'Quán phở khô Pleiku'],
      ['Gà nướng cơm lam', 'Gà lá é nướng, cơm ống tre', '200.000đ', 'Biển Hồ'],
      ['Cà phê Pleiku', 'Robusta đậm, hậu ngọt', '25.000đ', 'Quán cà phê phố núi'],
      ['Bò một nắng', 'Bò phơi khô, nướng muối ớt', '200.000đ', 'Chợ Pleiku']
    ]],

    'VN-31': ['Bình Định', 'trung', 'Đất võ trời văn', ['Quy Nhơn', 'Eo Gió', 'Bánh xèo'], 27, 'wave', [
      ['Eo Gió', 'checkin', 'Vòng cung đá ôm biển xanh, con đường ven biển đẹp nhất miền Trung.'],
      ['Tháp Bánh Ít', 'di-san', 'Cụm tháp Chăm ngàn năm tuổi trên đồi.'],
      ['Kỳ Co', 'bien-dao', 'Nước xanh ngọc, bãi cát trắng, phải đi thuyền hoặc xe máy.'],
      ['Đầm Thị Nại', 'chua-lanh', 'Đầm nước lớn với cầu vượt biển dài nhất Việt Nam.'],
      ['Ghềnh Ráng Tiên Sa', 'checkin', 'Đá trầm tích và mộ Hàn Mặc Tử.']
    ], [
      ['Bánh xèo tôm nhảy', 'Vỏ giòn, tôm tươi, giá đỗ', '25.000đ', 'Quán Gia Vỹ'],
      ['Bún chả cá Quy Nhơn', 'Chả cá thu dai, nước dùng ngọt', '35.000đ', 'Quán bún chả cá'],
      ['Tré rơm', 'Thịt heo lên men lá ổi', '80.000đ', 'Chợ Quy Nhơn'],
      ['Nem chợ Huyện', 'Chua, dai, thơm', '10.000đ/chiếc', 'Tuy Phước']
    ]],

    'VN-32': ['Phú Yên', 'trung', 'Xứ hoa vàng cỏ xanh', ['Gành Đá Đĩa', 'Mũi Điện', 'Bãi Xép'], 27, 'wave', [
      ['Gành Đá Đĩa', 'thien-nhien', 'Đá bazan hình lăng trụ xếp khít như tổ ong, độc nhất Việt Nam.'],
      ['Mũi Điện', 'checkin', 'Điểm cực Đông trên đất liền, đón bình minh sớm nhất.'],
      ['Bãi Xép', 'checkin', 'Bãi đá nhỏ nổi tiếng sau bộ phim Tôi thấy hoa vàng.'],
      ['Đầm Ô Loan', 'am-thuc', 'Đầm nước lớn với sò huyết và mực nổi tiếng.'],
      ['Tháp Nhạn', 'di-san', 'Tháp Chăm trên núi Nhạn giữa thành phố Tuy Hoà.']
    ], [
      ['Sò huyết Ô Loan', 'Béo, ngọt, hấp sả', '120.000đ', 'Ven đầm Ô Loan'],
      ['Mắt cá ngừ đại dương', 'Béo, giàu dinh dưỡng', '150.000đ', 'Quán địa phương'],
      ['Bánh canh hẹ', 'Nước dùng cá, bánh bột gạo', '30.000đ', 'Quán sáng'],
      ['Nem nướng', 'Thơm sả, cuốn bánh tráng', '40.000đ', 'Chợ Tuy Hoà']
    ]],

    'VN-33': ['Đắk Lắk', 'trung', 'Thủ phủ cà phê', ['Buôn Ma Thuột', 'Thác', 'Voi'], 24, 'gong', [
      ['Thác Dray Nur', 'thien-nhien', 'Thác rộng 250 m trên sông Sêrêpốk, hùng vĩ.'],
      ['Buôn Đôn', 'checkin', 'Làng du lịch cộng đồng, cầu treo và rừng quốc gia Yok Đôn.'],
      ['Bảo tàng Thế giới Cà phê', 'checkin', 'Kiến trúc độc đáo, không gian cà phê toàn cầu.'],
      ['Hồ Lắk', 'chua-lanh', 'Hồ nước ngọt lớn nhất Tây Nguyên, buôn làng M’Nông ven hồ.'],
      ['Thác Gia Long', 'thien-nhien', 'Thác 7 tầng giữa rừng, nước trắng xoá.']
    ], [
      ['Cà phê Buôn Ma Thuột', 'Robusta đậm, đắng hậu ngọt', '25.000đ', 'Quán cà phê'],
      ['Bún đỏ', 'Nước dùng đỏ, bún, thịt, trứng', '30.000đ', 'Quán bún đỏ'],
      ['Gà nướng Bản Đôn', 'Gà thả rừng nướng lá é', '220.000đ', 'Buôn Đôn'],
      ['Rượu cần Êđê', 'Rượu ghè truyền thống', '100.000đ', 'Buôn làng']
    ]],

    'VN-34': ['Khánh Hoà', 'trung', 'Xứ Trầm Hương', ['Nha Trang', 'Vịnh', 'Lặn biển'], 28, 'wave', [
      ['Vịnh Nha Trang', 'bien-dao', 'Một trong những vịnh đẹp nhất thế giới, lặn ngắm san hô.'],
      ['Tháp Bà Ponagar', 'di-san', 'Tháp Chăm thế kỷ 8 bên sông Cái.'],
      ['Hòn Mun', 'bien-dao', 'Khu bảo tồn biển, san hô dày và nước trong.'],
      ['Bãi Dài Cam Ranh', 'bien-dao', 'Cát trắng mịn, ít sóng, hoàng hôn đẹp.'],
      ['Suối Hoa Lan', 'chua-lanh', 'Suối nước mát trong rừng, gần thành phố.']
    ], [
      ['Bún chả cá Nha Trang', 'Chả cá thu dai, nước dùng ngọt', '40.000đ', 'Bún chả cá Ninh Hoà'],
      ['Nem nướng Ninh Hoà', 'Thơm sả, cuốn bánh tráng chiên', '40.000đ', 'Nem nướng Đặng Văn Quyên'],
      ['Hải sản', 'Tôm hùm, mực, ghẹ tươi sống', '300.000đ/người', 'Chợ Xóm Mới'],
      ['Bánh căn', 'Bánh gạo nướng, tôm, mực', '20.000đ', 'Quán bánh căn']
    ]],

    'VN-36': ['Ninh Thuận', 'trung', 'Vùng đất nắng gió', ['Vĩnh Hy', 'Nho', 'Biển xanh'], 29, 'wind', [
      ['Vịnh Vĩnh Hy', 'bien-dao', 'Vịnh nhỏ nước xanh ngọc, lặn ống thở và hải sản tươi.'],
      ['Bàu Trúc', 'checkin', 'Làng gốm Chăm cổ nhất Đông Nam Á, nặn tay không bàn xoay.'],
      ['Tháp Poklong Garai', 'di-san', 'Cụm tháp Chăm trên đồi, lễ hội Kate tháng 7.'],
      ['Đồi cát Nam Cương', 'checkin', 'Đồi cát đỏ – trắng mênh mông, trượt cát.'],
      ['Hòn Cò', 'thien-nhien', 'Bãi đá san hô hoá thạch, nước trong vắt.']
    ], [
      ['Bánh canh chả cá', 'Nước dùng cá, sợi bột mềm', '30.000đ', 'Quán Phan Rang'],
      ['Dê nướng', 'Dê núi nướng, chấm muối kiến vàng', '250.000đ', 'Nhà hàng Phan Rang'],
      ['Nho Ninh Thuận', 'Ngọt đậm, giòn', '50.000đ/kg', 'Vườn nho'],
      ['Mực một nắng', 'Mực phơi khô, nướng than', '200.000đ', 'Vĩnh Hy']
    ]],

    'VN-37': ['Tây Ninh', 'nam', 'Đất thánh', ['Núi Bà Đen', 'Toà thánh', 'Bánh tráng'], 29, 'bell', [
      ['Toà thánh Cao Đài', 'di-san', 'Kiến trúc độc đáo của đạo Cao Đài, lễ cúng trưa rất trang nghiêm.'],
      ['Núi Bà Đen', 'checkin', 'Nóc nhà Nam Bộ 986 m, cáp treo và tượng Phật trên đỉnh.'],
      ['Hồ Dầu Tiếng', 'chua-lanh', 'Hồ nhân tạo lớn nhất Việt Nam, rừng và nước mênh mông.'],
      ['Ma Thiên Lãnh', 'thien-nhien', 'Cung trekking nổi tiếng với suối và rừng.'],
      ['Làng bánh tráng Trảng Bàng', 'am-thuc', 'Làng nghề tráng bánh hơn trăm năm.']
    ], [
      ['Bánh tráng phơi sương', 'Dẻo, cuốn thịt luộc', '40.000đ/chục', 'Trảng Bàng'],
      ['Bò tơ Tây Ninh', 'Bò non mềm, luộc/nướng', '280.000đ', 'Nhà hàng Tây Ninh'],
      ['Gỏi bò bóp thấu', 'Chua ngọt, thơm rau rừng', '150.000đ', 'Quán địa phương'],
      ['Thằn lằn núi', 'Đặc sản núi Bà Đen', '200.000đ', 'Nhà hàng núi Bà']
    ]],

    'VN-39': ['Đồng Nai', 'nam', 'Rừng và kim loại', ['Nam Cát Tiên', 'Thác', 'Hồ Trị An'], 28, 'river', [
      ['Vườn quốc gia Cát Tiên', 'thien-nhien', 'Rừng nhiệt đới với gấu chó, vượn và tour đạp xe.'],
      ['Thác Giang Điền', 'chua-lanh', 'Khu du lịch sinh thái với thác xanh giữa rừng.'],
      ['Hồ Trị An', 'chua-lanh', 'Hồ lớn với đảo nhỏ, cắm trại ven nước.'],
      ['Mã Đà', 'thien-nhien', 'Rừng ngập nước bình yên, ít người biết.'],
      ['Biên Hoà', 'am-thuc', 'Thành phố gốm và ẩm thực miền Đông đặc sắc.']
    ], [
      ['Gỏi cá mai', 'Cá mát lạnh, chua cay', '80.000đ', 'Nhà hàng Biên Hoà'],
      ['Bánh xèo Biên Hoà', 'To, giòn, nhân tôm thịt', '30.000đ', 'Quán địa phương'],
      ['Bưởi Tân Triều', 'Ngọt mọng nước', '50.000đ/kg', 'Vĩnh Cửu'],
      ['Gà nướng Cát Tiên', 'Gà thả vườn nướng mật ong', '250.000đ', 'Cát Tiên']
    ]],

    'VN-40': ['Bình Thuận', 'trung', 'Thủ phủ resort', ['Mũi Né', 'Đồi cát', 'Nước mắm'], 28, 'wave', [
      ['Đồi cát Mũi Né', 'checkin', 'Đồi cát vàng và trắng mênh mông, trượt cát lúc bình minh.'],
      ['Làng chài Mũi Né', 'checkin', 'Thuyền thúng đầy màu, ngư dân về bờ buổi sáng.'],
      ['Suối Tiên', 'thien-nhien', 'Dòng suối đỏ chảy qua vách đất sét đỏ.'],
      ['Hòn Rơm', 'bien-dao', 'Bãi biển hoang sơ, nước xanh, ít người.'],
      ['Tháp Chàm Poshanư', 'di-san', 'Tháp Chăm trên đồi, nhìn ra vịnh Phan Thiết.']
    ], [
      ['Bánh căn', 'Bánh gạo nướng, tôm, mực', '25.000đ', 'Quán bánh căn Phan Thiết'],
      ['Gỏi cá mai', 'Chua ngọt, rau thơm', '80.000đ', 'Quán địa phương'],
      ['Mực một nắng', 'Nướng than, dai ngọt', '200.000đ', 'Mũi Né'],
      ['Thanh long', 'Ngọt mát, ruột đỏ', '30.000đ/kg', 'Chợ Phan Thiết']
    ]],

    'VN-41': ['Long An', 'nam', 'Cửa ngõ đồng bằng', ['Đồng Tháp Mười', 'Lúa', 'Nước mắm'], 28, 'river', [
      ['Khu bảo tồn Đồng Tháp Mười', 'thien-nhien', 'Đồng ngập nước, sen và chim nước mùa nước nổi.'],
      ['Làng cổ Phước Lộc Thọ', 'checkin', 'Làng cổ với nhà rường trăm năm bên sông.'],
      ['Cù lao Long Hậu', 'chua-lanh', 'Cù lao yên bình, hái trái và đạp xe.'],
      ['Chợ Tân An', 'am-thuc', 'Chợ sông với ẩm thực miền Tây phong phú.'],
      ['Kênh Nước Mặn', 'checkin', 'Hoàng hôn trên kênh, thuyền xuồng qua lại.']
    ], [
      ['Cơm tấm Long An', 'Cơm tấm sườn nướng, mỡ hành', '35.000đ', 'Quán Tân An'],
      ['Bánh xèo', 'Giòn, nhân giá đỗ, tôm', '20.000đ', 'Quán địa phương'],
      ['Chả lụi', 'Thịt xiên nướng sả', '15.000đ/xiên', 'Chợ Tân An'],
      ['Nhãn Hưng Yên', 'Ngọt lịm, hạt nhỏ', '40.000đ/kg', 'Vườn nhãn']
    ]],

    'VN-43': ['Bà Rịa – Vũng Tàu', 'nam', 'Thành phố biển gần Sài Gòn', ['Vũng Tàu', 'Hải đăng', 'Hải sản'], 29, 'wave', [
      ['Hải đăng Vũng Tàu', 'checkin', 'Ngọn hải đăng trăm tuổi, view toàn cảnh biển.'],
      ['Bãi Sau', 'bien-dao', 'Bãi biển dài nhất thành phố, sóng êm.'],
      ['Tượng Chúa Kitô Vua', 'di-san', 'Tượng trên núi Nhỏ, 1.000 bậc lên đỉnh.'],
      ['Côn Đảo', 'di-san', 'Quần đảo với nhà tù lịch sử và biển xanh hoang sơ.'],
      ['Hồ Mây', 'chua-lanh', 'Khu du lịch trên núi với hồ nước và cáp treo.']
    ], [
      ['Bánh khọt', 'Vỏ giòn, tôm, nước mắm chua ngọt', '25.000đ', 'Bánh khọt Gốc Vú Sữa'],
      ['Lẩu cá đuối', 'Chua cay, cá đuối tươi', '300.000đ/nồi', 'Quán hải sản Vũng Tàu'],
      ['Hải sản', 'Tôm, mực, ghẹ tươi sống', '300.000đ/người', 'Bãi Sau'],
      ['Sò huyết', 'Nướng mỡ hành, béo ngọt', '120.000đ', 'Quán hải sản']
    ]],

    'VN-44': ['An Giang', 'nam', 'Xứ sở núi Sam', ['Miếu Bà', 'Rừng tràm', 'Châu Đốc'], 29, 'river', [
      ['Miếu Bà Chúa Xứ', 'di-san', 'Miếu linh thiêng nhất miền Tây, lễ hội tháng 4 âm lịch.'],
      ['Rừng tràm Trà Sư', 'thien-nhien', 'Rừng tràm ngập nước với đường mòn trên mặt nước.'],
      ['Núi Sam', 'chua-lanh', 'Núi nhỏ với chùa, tượng Phật và view đồng bằng.'],
      ['Hồ Tà Pạ', 'thien-nhien', 'Hồ nước trong trên núi Cấm, view rất đẹp.'],
      ['Chợ Châu Đốc', 'am-thuc', 'Chợ biên giới với mắm và đặc sản miền Tây.']
    ], [
      ['Bún cá Châu Đốc', 'Nước dùng mắm đậm, cá tươi', '40.000đ', 'Quán Châu Đốc'],
      ['Mắm cá linh', 'Mặn đậm, ăn với cơm nguội', '60.000đ/hũ', 'Chợ Châu Đốc'],
      ['Tung lò mò', 'Lạp xưởng bò, dai thơm', '200.000đ/kg', 'Chợ Châu Đốc'],
      ['Cá lóc nướng trui', 'Cá đồng nướng rơm, chấm mắm me', '150.000đ', 'Quán ven sông']
    ]],

    'VN-45': ['Đồng Tháp', 'nam', 'Đất sen hồng', ['Sen', 'Tràm chim', 'Gạo'], 29, 'river', [
      ['Đồng sen Tháp Mười', 'checkin', 'Đồng sen bạt ngàn, đi xuồng hái sen lúc sáng sớm.'],
      ['Vườn quốc gia Tràm Chim', 'thien-nhien', 'Nơi trú ngụ của sếu đầu đỏ, mùa khô đẹp nhất.'],
      ['Khu di tích Gò Tháp', 'di-san', 'Di tích văn hoá Óc Eo cổ, tháp cổ giữa đồng.'],
      ['Làng hoa Sa Đéc', 'checkin', 'Làng hoa trăm năm, rực rỡ dịp Tết.'],
      ['Cù lao Tân Thuận', 'chua-lanh', 'Cù lao yên bình, vườn trái và homestay.']
    ], [
      ['Lẩu cá linh bông điên điển', 'Chua nhẹ, cá đồng tươi', '200.000đ/nồi', 'Quán Sa Đéc'],
      ['Bánh xèo Cao Lãnh', 'To, giòn, nhiều nhân', '25.000đ', 'Quán Cao Lãnh'],
      ['Hủ tiếu Sa Đéc', 'Sợi dai, nước dùng ngọt', '35.000đ', 'Quán Sa Đéc'],
      ['Nem Lai Vung', 'Chua, thơm tiêu', '10.000đ/chiếc', 'Lai Vung']
    ]],

    'VN-46': ['Tiền Giang', 'nam', 'Vương quốc trái cây', ['Mỹ Tho', 'Cù lao', 'Chợ nổi'], 29, 'river', [
      ['Chợ nổi Cái Bè', 'checkin', 'Chợ nổi lớn miền Tây, thuyền đầy trái cây buổi sáng.'],
      ['Cù lao Thới Sơn', 'chua-lanh', 'Cù lao với vườn trái, xe ngựa và đờn ca tài tử.'],
      ['Chùa Vĩnh Tràng', 'di-san', 'Ngôi chùa kiến trúc Á – Âu độc đáo.'],
      ['Trại rắn Đồng Tâm', 'checkin', 'Trại rắn lớn nhất Việt Nam, xem xiếc rắn.'],
      ['Biển Tân Thành', 'bien-dao', 'Bãi biển gần Sài Gòn, nghêu và gió mát.']
    ], [
      ['Hủ tiếu Mỹ Tho', 'Sợi dai, nước dùng ngọt xương', '35.000đ', 'Hủ tiếu Mỹ Tho'],
      ['Bánh xèo miền Tây', 'Vỏ nghệ giòn, nhân tôm thịt', '20.000đ', 'Quán địa phương'],
      ['Ốc gạo nướng', 'Ốc sông nướng tiêu', '50.000đ', 'Quán ven sông'],
      ['Vú sữa Vĩnh Kim', 'Ngọt, mềm, thơm', '50.000đ/kg', 'Vườn Vĩnh Kim']
    ]],

    'VN-49': ['Vĩnh Long', 'nam', 'Miệt vườn sông nước', ['Cù lao', 'Vườn trái', 'Homestay'], 29, 'river', [
      ['Cù lao An Bình', 'chua-lanh', 'Cù lao với homestay, vườn trái và đạp xe đường làng.'],
      ['Chợ nổi Trà Ôn', 'checkin', 'Chợ nổi nhỏ, ít khách, rất thật.'],
      ['Văn Thánh Miếu', 'di-san', 'Di tích Nho học cổ nhất miền Tây.'],
      ['Làng gốm Mang Thít', 'checkin', 'Lò gốm đỏ trăm năm bên sông.'],
      ['Cù lao Mây', 'am-thuc', 'Cù lao nhỏ với đặc sản cá lóc nướng.']
    ], [
      ['Cá lóc nướng trui', 'Cá đồng nướng rơm, chấm mắm', '150.000đ', 'Cù lao Mây'],
      ['Bánh tét Trà Cuôn', 'Nếp dẻo, nhân thịt đậu', '40.000đ/đòn', 'Trà Vinh giáp ranh'],
      ['Bún nước lèo', 'Nước dùng mắm, tôm thịt', '35.000đ', 'Quán Vĩnh Long'],
      ['Chôm chôm', 'Ngọt, giòn', '30.000đ/kg', 'Vườn trái']
    ]],

    'VN-50': ['Bến Tre', 'nam', 'Xứ dừa', ['Dừa', 'Sông', 'Kẹo dừa'], 29, 'river', [
      ['Cồn Phụng', 'checkin', 'Cồn dừa với lò kẹo dừa, đờn ca tài tử trên sông.'],
      ['Sân chim Vàm Hồ', 'thien-nhien', 'Sân chim tự nhiên với hàng nghìn con chim nước.'],
      ['Cồn Sơn', 'chua-lanh', 'Cồn nhỏ với homestay cá lóc, trải nghiệm vườn.'],
      ['Làng hoa Chợ Lách', 'checkin', 'Vựa hoa kiểng lớn nhất miền Nam.'],
      ['Thạnh Phú', 'bien-dao', 'Bãi biển hoang sơ mới nổi, rừng phòng hộ.']
    ], [
      ['Kẹo dừa Bến Tre', 'Dẻo, béo, thơm dừa', '20.000đ/gói', 'Lò kẹo Cồn Phụng'],
      ['Bánh xèo dừa', 'Giòn, nhân tôm thịt', '25.000đ', 'Quán địa phương'],
      ['Cá lóc nướng lá chuối', 'Thơm, ngọt, chấm mắm me', '150.000đ', 'Cồn Sơn'],
      ['Dừa xiêm', 'Nước ngọt mát', '20.000đ/quả', 'Vườn dừa']
    ]],

    'VN-51': ['Trà Vinh', 'nam', 'Xứ chùa tháp Khmer', ['Chùa Khmer', 'Ao Bà Om', 'Cồng chiêng'], 29, 'gong', [
      ['Chùa Âng', 'di-san', 'Ngôi chùa Khmer cổ với kiến trúc rực rỡ.'],
      ['Ao Bà Om', 'chua-lanh', 'Hồ nước trong với hàng cây cổ thụ trăm năm.'],
      ['Bãi biển Ba Động', 'bien-dao', 'Bãi biển hoang sơ, rừng phi lao và hải sản rẻ.'],
      ['Làng nghề Cầu Kè', 'checkin', 'Làng bánh tét, bánh tráng truyền thống.'],
      ['Chùa Hang', 'di-san', 'Chùa Khmer với kiến trúc độc đáo.']
    ], [
      ['Bánh tét Trà Cuôn', 'Dẻo, nhân đậu thịt', '40.000đ/đòn', 'Cầu Kè'],
      ['Bún nước lèo', 'Mắm bò hóc, nước dùng đậm', '35.000đ', 'Quán Trà Vinh'],
      ['Bánh canh Bến Có', 'Sợi bột dai, nước dùng tôm', '30.000đ', 'Bến Có'],
      ['Dừa sáp', 'Béo, sánh đặc', '60.000đ/quả', 'Cầu Kè']
    ]],

    'VN-52': ['Sóc Trăng', 'nam', 'Xứ chùa vàng', ['Chùa Khmer', 'Bánh pía', 'Cồng chiêng'], 29, 'gong', [
      ['Chùa Dơi', 'di-san', 'Ngôi chùa Khmer với đàn dơi ngựa quý hiếm.'],
      ['Chùa Som Rong', 'checkin', 'Tượng Phật nằm khổng lồ, kiến trúc Khmer rực rỡ.'],
      ['Cù lao Tân Phước', 'chua-lanh', 'Cù lao yên bình với vườn trái và homestay.'],
      ['Chợ nổi Ngã Năm', 'checkin', 'Chợ nổi giao năm con sông, rất đặc trưng.'],
      ['Bãi biển Mỹ Thanh', 'bien-dao', 'Bãi biển hoang sơ, rừng ngập mặn.']
    ], [
      ['Bánh pía Sóc Trăng', 'Vỏ mềm, nhân đậu xanh sầu riêng', '25.000đ/chiếc', 'Lò bánh pía'],
      ['Bún nước lèo', 'Mắm bò hóc, cá, tôm', '35.000đ', 'Quán Sóc Trăng'],
      ['Bánh cống', 'Giòn, nhân tôm thịt', '20.000đ', 'Chợ Sóc Trăng'],
      ['Gỏi cuốn tôm thịt', 'Tươi mát, cuốn bánh tráng', '20.000đ', 'Quán địa phương']
    ]],

    'VN-53': ['Bắc Kạn', 'bac', 'Hồ Ba Bể', ['Ba Bể', 'Thác', 'Người Tày'], 24, 'river', [
      ['Hồ Ba Bể', 'thien-nhien', 'Hồ nước ngọt lớn nhất Việt Nam, đi thuyền qua hang và thác.'],
      ['Động Puông', 'thien-nhien', 'Hang dài 300 m trên sông Năng, dơi hàng vạn con.'],
      ['Thác Đầu Đẳng', 'thien-nhien', 'Thác nước chia dòng đá, nghe như sấm.'],
      ['Bản Pác Ngòi', 'checkin', 'Làng Tày ven hồ với homestay nhà sàn.'],
      ['Suối Nà Khoang', 'chua-lanh', 'Suối nước ấm tự nhiên.']
    ], [
      ['Cá hồ Ba Bể', 'Cá hồ tươi, thịt chắc', '200.000đ', 'Nhà hàng ven hồ'],
      ['Bánh chưng Bắc Kạn', 'Nếp dẻo, nhân đậu thịt', '40.000đ', 'Chợ Bắc Kạn'],
      ['Xôi ngũ sắc', 'Nhuộm lá rừng, dẻo thơm', '25.000đ', 'Bản Tày'],
      ['Rượu ngô Ba Bể', 'Nồng, thơm', '60.000đ/chai', 'Bản Pác Ngòi']
    ]],

    'VN-54': ['Bắc Giang', 'bac', 'Vương quốc vải', ['Vải thiều', 'Tây Yên Tử', 'Chùa'], 25, 'wind', [
      ['Vườn vải Lục Ngạn', 'checkin', 'Vải thiều trĩu quả, mùa tháng 6 hái tại vườn.'],
      ['Tây Yên Tử', 'di-san', 'Hệ thống chùa trên núi Yên Tử phía tây, rừng thông.'],
      ['Chùa Vĩnh Nghiêm', 'di-san', 'Trung tâm Phật giáo Trúc Lâm, mộc bản cổ.'],
      ['Đồng Cao', 'chua-lanh', 'Đồng cỏ và hồ nhỏ, cắm trại cuối tuần.'],
      ['Suối Mỡ', 'thien-nhien', 'Khu du lịch sinh thái với thác và đền cổ.']
    ], [
      ['Vải thiều Lục Ngạn', 'Ngọt đậm, hạt nhỏ', '40.000đ/kg', 'Lục Ngạn'],
      ['Bánh đa kế', 'Giòn, ngọt', '20.000đ', 'Chợ Bắc Giang'],
      ['Gà đồi', 'Gà thả đồi, thịt dai', '250.000đ/con', 'Quán địa phương'],
      ['Chè sen', 'Thanh mát, hạt sen bùi', '20.000đ', 'Quán chè']
    ]],

    'VN-55': ['Bạc Liêu', 'nam', 'Công tử Bạc Liêu', ['Nhà công tử', 'Quán âm', 'Biển'], 29, 'river', [
      ['Nhà công tử Bạc Liêu', 'di-san', 'Dinh thự của công tử nổi tiếng nhất miền Tây.'],
      ['Quán âm Nam Hải', 'di-san', 'Ngôi chùa linh thiêng bên biển.'],
      ['Vườn chim Bạc Liêu', 'thien-nhien', 'Vườn chim trong thành phố, nhiều loài quý.'],
      ['Biển Nhà Mát', 'bien-dao', 'Bãi biển với rừng ngập mặn và hải sản rẻ.'],
      ['Điện gió Bạc Liêu', 'checkin', 'Cánh đồng tuabin gió trên biển, hoàng hôn rất đẹp.']
    ], [
      ['Bánh xèo', 'Giòn, nhân tôm thịt giá', '20.000đ', 'Quán Bạc Liêu'],
      ['Bún bò Nam Bộ', 'Bún trộn, thịt bò xào', '35.000đ', 'Quán địa phương'],
      ['Hải sản Nhà Mát', 'Tôm, cua, mực tươi', '250.000đ/người', 'Nhà Mát'],
      ['Muối Bạc Liêu', 'Tinh khiết, vị mặn dịu', '15.000đ/kg', 'Đồng muối']
    ]],

    'VN-56': ['Bắc Ninh', 'bac', 'Kinh Bắc', ['Quan họ', 'Chùa Dâu', 'Đình làng'], 26, 'bell', [
      ['Chùa Dâu', 'di-san', 'Ngôi chùa cổ nhất Việt Nam, trung tâm Phật giáo cổ.'],
      ['Đền Đô', 'di-san', 'Đền thờ 8 vị vua nhà Lý.'],
      ['Làng tranh Đông Hồ', 'checkin', 'Làng tranh dân gian nổi tiếng, in mộc bản.'],
      ['Hội Lim', 'di-san', 'Lễ hội quan họ tháng Giêng, hát trên đồi.'],
      ['Làng gốm Phù Lãng', 'checkin', 'Làng gốm cổ với lò nung củi.']
    ], [
      ['Bánh cuốn Bắc Ninh', 'Mỏng, nhân thịt, nước mắm', '25.000đ', 'Quán Bắc Ninh'],
      ['Chè lam', 'Dẻo, thơm gừng', '15.000đ', 'Chợ Đình Bảng'],
      ['Nem Bùi', 'Chua, dai, thơm lá', '10.000đ/chiếc', 'Chợ Bắc Ninh'],
      ['Bánh tẻ Phú Nhi', 'Mềm, nhân thịt', '10.000đ', 'Phú Nhi']
    ]],

    'VN-57': ['Bình Dương', 'nam', 'Đất mới', ['Khu du lịch', 'Làng gốm', 'Vườn trái'], 28, 'city', [
      ['Làng gốm Lái Thiêu', 'checkin', 'Làng gốm trăm năm với sản phẩm thủ công tinh xảo.'],
      ['Chùa Hội Khánh', 'di-san', 'Ngôi chùa cổ với tượng Phật nằm dài nhất Việt Nam.'],
      ['Phú An', 'chua-lanh', 'Vườn trái và homestay ven sông Sài Gòn.'],
      ['Thủ Dầu Một', 'am-thuc', 'Thành phố cổ với ẩm thực miền Đông đặc sắc.'],
      ['Hồ Dầu Tiếng', 'thien-nhien', 'Hồ nước lớn, cắm trại ven bờ.']
    ], [
      ['Bánh xèo', 'Giòn, nhân tôm thịt', '25.000đ', 'Quán Thủ Dầu Một'],
      ['Gà nướng lá chanh', 'Thơm, da giòn', '250.000đ/con', 'Quán địa phương'],
      ['Trái cây Lái Thiêu', 'Măng cầu, mận, chôm chôm', '50.000đ/kg', 'Vườn Lái Thiêu'],
      ['Bánh bèo', 'Mềm, tôm chấy', '20.000đ', 'Quán địa phương']
    ]],

    'VN-58': ['Bình Phước', 'nam', 'Cao nguyên miền Đông', ['Thác', 'Hồ', 'Điều'], 28, 'wind', [
      ['Thác Voi', 'thien-nhien', 'Thác nước hùng vĩ giữa rừng, tắm được mùa khô.'],
      ['Hồ Suối Lam', 'chua-lanh', 'Hồ nước xanh giữa rừng, cắm trại yên tĩnh.'],
      ['Núi Bà Rá', 'checkin', 'Đỉnh núi nhìn toàn cảnh thị xã Phước Long.'],
      ['Vườn quốc gia Bù Gia Mập', 'thien-nhien', 'Rừng nguyên sinh với thác và suối.'],
      ['Làng nghề hạt điều', 'am-thuc', 'Vùng điều lớn nhất Việt Nam.']
    ], [
      ['Hạt điều rang muối', 'Bùi, giòn, thơm', '200.000đ/kg', 'Chợ Phước Long'],
      ['Cơm lam', 'Nếp ống tre nướng', '20.000đ', 'Ven thác'],
      ['Gà nướng', 'Gà thả vườn nướng mật ong', '250.000đ/con', 'Quán địa phương'],
      ['Bò tơ', 'Bò non nướng/luộc', '250.000đ', 'Nhà hàng Bình Phước']
    ]],

    'VN-59': ['Cà Mau', 'nam', 'Mũi tàu Tổ quốc', ['Mũi Cà Mau', 'Rừng ngập mặn', 'Cua'], 29, 'wave', [
      ['Mũi Cà Mau', 'checkin', 'Điểm cực Nam Tổ quốc, mốc toạ độ và biểu tượng con tàu.'],
      ['Rừng U Minh Hạ', 'thien-nhien', 'Rừng tràm ngập nước, đi xuồng xuyên rừng.'],
      ['Đảo Hòn Khoai', 'bien-dao', 'Đảo xa bờ với hải đăng cổ và biển trong.'],
      ['Chợ nổi Cà Mau', 'checkin', 'Chợ nổi sớm trên sông Gành Hào.'],
      ['Sân chim Cà Mau', 'thien-nhien', 'Sân chim tự nhiên với nhiều loài quý.']
    ], [
      ['Cua Cà Mau', 'Chắc thịt, ngọt, hấp nước dừa', '400.000đ/kg', 'Chợ Cà Mau'],
      ['Tôm khô', 'Ngọt đậm, chắc thịt', '900.000đ/kg', 'Chợ Cà Mau'],
      ['Bánh tằm', 'Sợi bột mềm, nước cốt dừa', '25.000đ', 'Quán Cà Mau'],
      ['Cá thòi lòi nướng', 'Ngọt, thơm, ăn cùng mắm', '120.000đ', 'Mũi Cà Mau']
    ]],

    'VN-61': ['Hải Dương', 'bac', 'Xứ Đông', ['Bánh đậu xanh', 'Chùa Côn Sơn', 'Vải'], 26, 'city', [
      ['Chùa Côn Sơn', 'di-san', 'Chùa cổ gắn với Nguyễn Trãi, rừng thông cổ.'],
      ['Đền Kiếp Bạc', 'di-san', 'Đền thờ Trần Hưng Đạo, lễ hội tháng 8 âm lịch.'],
      ['Bán đảo Cửa Càn', 'bien-dao', 'Bãi biển nhỏ, rừng ngập mặn và hải sản.'],
      ['Làng gốm Chu Đậu', 'checkin', 'Gốm cổ Chu Đậu từng xuất khẩu khắp thế giới.'],
      ['Hồ Bến Tắm', 'chua-lanh', 'Hồ nước trong rừng thông Chí Linh.']
    ], [
      ['Bánh đậu xanh', 'Bùi, ngọt thanh', '25.000đ/hộp', 'Chợ Hải Dương'],
      ['Bánh gai', 'Dẻo, nhân đậu', '15.000đ', 'Làng bánh gai'],
      ['Rươi', 'Chả rươi, mắm rươi', '200.000đ', 'Vùng Tứ Kỳ'],
      ['Vải thiều Thanh Hà', 'Ngọt đậm', '50.000đ/kg', 'Thanh Hà']
    ]],

    'VN-63': ['Hà Nam', 'bac', 'Đất Phật Tam Chúc', ['Chùa Tam Chúc', 'Hang Luồn', 'Lụa'], 26, 'bell', [
      ['Chùa Tam Chúc', 'di-san', 'Ngôi chùa lớn nhất Việt Nam, hồ nước và núi đá bao quanh.'],
      ['Hang Luồn', 'thien-nhien', 'Hang nước nhỏ, đi thuyền qua núi đá.'],
      ['Chùa Bà Đanh', 'di-san', 'Chùa cổ yên tĩnh bên sông Đáy.'],
      ['Làng lụa Nha Xá', 'checkin', 'Làng dệt lụa truyền thống.'],
      ['Hồ Tam Chúc', 'chua-lanh', 'Hồ rộng với 1.000 đảo nhỏ.']
    ], [
      ['Bánh đúc', 'Mềm, nhân thịt mộc nhĩ', '20.000đ', 'Quán Hà Nam'],
      ['Cá trắm đen', 'Cá lớn, thịt chắc', '250.000đ', 'Nhà hàng Tam Chúc'],
      ['Bánh cuốn', 'Mỏng, nhân thịt', '20.000đ', 'Quán sáng'],
      ['Rượu Vọc', 'Rượu nếp thơm', '60.000đ/chai', 'Bình Lục']
    ]],

    'VN-66': ['Hưng Yên', 'bac', 'Phố Hiến', ['Nhãn lồng', 'Phố Hiến', 'Đền'], 26, 'city', [
      ['Phố Hiến', 'di-san', 'Đô thị cổ thế kỷ 17, chùa Chuông và đền Thiên Hậu.'],
      ['Vườn nhãn Hưng Yên', 'checkin', 'Nhãn lồng cổ, mùa tháng 7 hái tại vườn.'],
      ['Chùa Nôm', 'di-san', 'Chùa cổ với 122 tượng đất, rất độc đáo.'],
      ['Đền Mẫu Hưng Yên', 'di-san', 'Đền thờ mẫu, kiến trúc cổ bên sông Hồng.'],
      ['Bãi bồi cồn Vạn', 'chua-lanh', 'Bãi giữa sông Hồng, cỏ xanh và view sông.']
    ], [
      ['Nhãn lồng', 'Ngọt lịm, thơm', '60.000đ/kg', 'Vườn nhãn'],
      ['Bánh gai', 'Dẻo, nhân đậu', '15.000đ', 'Chợ Hưng Yên'],
      ['Chả hến', 'Hến giã, chiên thơm', '60.000đ', 'Phố Hiến'],
      ['Bún thang', 'Nước dùng thanh, trứng, giò lụa', '40.000đ', 'Quán phố Hiến']
    ]],

    'VN-67': ['Nam Định', 'bac', 'Đất Thành Nam', ['Phở bò', 'Tháp Phổ Minh', 'Biển'], 26, 'bell', [
      ['Tháp Phổ Minh', 'di-san', 'Tháp cổ 14 tầng thế kỷ 13, biểu tượng Nam Định.'],
      ['Vườn quốc gia Xuân Thuỷ', 'thien-nhien', 'Vùng đất ngập nước Ramsar, chim di cư.'],
      ['Biển Quất Lâm', 'bien-dao', 'Bãi biển và hải sản tươi.'],
      ['Chùa Keo Hành Thiện', 'di-san', 'Chùa cổ với kiến trúc gỗ đẹp.'],
      ['Cồn Ngạn', 'bien-dao', 'Bãi biển hoang sơ, cát vàng.']
    ], [
      ['Phở bò Nam Định', 'Nước dùng thanh, bánh mỏng', '40.000đ', 'Phở Vân Cù'],
      ['Gỏi nhệch', 'Chua cay, thơm rau mùi', '80.000đ', 'Giao Thuỷ'],
      ['Bánh cuốn', 'Mỏng, nhân thịt', '20.000đ', 'Quán sáng'],
      ['Kẹo sìu châu', 'Dẻo, thơm lạc', '30.000đ', 'Làng nghề']
    ]],

    'VN-68': ['Phú Thọ', 'bac', 'Đất Tổ', ['Đền Hùng', 'Vườn chè', 'Hát xoan'], 25, 'bell', [
      ['Đền Hùng', 'di-san', 'Khu di tích quốc gia đặc biệt, lễ hội Giỗ Tổ tháng 3 âm lịch.'],
      ['Đồi chè Long Cốc', 'checkin', 'Đồi chè uốn lượn như sóng, sáng sớm phủ sương.'],
      ['Suối khoáng Thanh Thuỷ', 'chua-lanh', 'Suối nước nóng tự nhiên.'],
      ['Vườn quốc gia Xuân Sơn', 'thien-nhien', 'Rừng nguyên sinh với hang và thác.'],
      ['Làng cổ Hùng Lô', 'checkin', 'Làng cổ bên sông Lô, đình cổ hát xoan.']
    ], [
      ['Bánh tai', 'Dẻo, nhân thịt', '15.000đ', 'Chợ Phú Thọ'],
      ['Thịt chua Thanh Sơn', 'Lên men, chua nhẹ', '150.000đ', 'Thanh Sơn'],
      ['Chè Phú Thọ', 'Chè xanh thơm, đậm', '30.000đ', 'Đồi chè'],
      ['Cá thính', 'Cá đồng lên men, chua thơm', '120.000đ', 'Quán địa phương']
    ]],

    'VN-69': ['Thái Nguyên', 'bac', 'Đệ nhất danh trà', ['Chè Thái', 'Hồ Núi Cốc', 'ATK'], 24, 'wind', [
      ['Đồi chè Tân Cương', 'checkin', 'Vùng chè nổi tiếng nhất Việt Nam, xanh mướt từng luống.'],
      ['Hồ Núi Cốc', 'chua-lanh', 'Hồ nước lớn với huyền thoại nàng Cốc và núi đá.'],
      ['ATK Định Hoá', 'di-san', 'An toàn khu kháng chiến, nơi Bác Hồ làm việc.'],
      ['Thác Mơ', 'thien-nhien', 'Thác nước 7 tầng, nước trong xanh.'],
      ['Làng văn hoá Tày', 'checkin', 'Bản Tày với nhà sàn và hát then.']
    ], [
      ['Chè Thái nguyên', 'Xanh, thơm cốm, hậu ngọt', '30.000đ/gói', 'Tân Cương'],
      ['Bánh chưng gù', 'Nếp dẻo, gói thành gù', '40.000đ', 'Chợ Thái Nguyên'],
      ['Cơm lam', 'Nếp ống tre nướng', '20.000đ', 'Hồ Núi Cốc'],
      ['Bún bò', 'Nước dùng đậm', '35.000đ', 'Quán Thái Nguyên']
    ]],

    'VN-70': ['Vĩnh Phúc', 'bac', 'Tam Đảo mờ sương', ['Tam Đảo', 'Hồ', 'Đại Lải'], 23, 'pine', [
      ['Tam Đảo', 'checkin', 'Thị trấn trên núi mát lạnh, sương phủ quanh năm.'],
      ['Hồ Đại Lải', 'chua-lanh', 'Hồ nước lớn với du thuyền và resort ven hồ.'],
      ['Thác Bản Long', 'thien-nhien', 'Thác nước trong rừng Tam Đảo.'],
      ['Tây Thiên', 'di-san', 'Khu di tích Phật giáo trên núi, cáp treo.'],
      ['Làng gốm Hương Canh', 'checkin', 'Làng gốm cổ truyền thống.']
    ], [
      ['Gà đồi Tam Đảo', 'Gà thả đồi, thịt dai ngọt', '250.000đ/con', 'Quán Tam Đảo'],
      ['Sữa bò Vĩnh Phúc', 'Sữa tươi nguyên chất', '20.000đ/hộp', 'Trang trại bò sữa'],
      ['Bánh tráng', 'Giòn, ăn cùng nước chấm', '20.000đ', 'Chợ Vĩnh Yên'],
      ['Cá lăng hồ Đại Lải', 'Chắc thịt, ít xương', '250.000đ', 'Nhà hàng ven hồ']
    ]],

    'VN-71': ['Điện Biên', 'bac', 'Chiến thắng lịch sử', ['Đồi A1', 'Mường Phăng', 'Hoa ban'], 20, 'gong', [
      ['Đồi A1', 'di-san', 'Cứ điểm lịch sử, hầm chỉ huy Lê Trọng Tấn.'],
      ['Tượng đài Chiến thắng', 'di-san', 'Tượng đài bằng đồng lớn, view toàn cảnh Điện Biên Phủ.'],
      ['Mường Phăng', 'checkin', 'Hầm chỉ huy của Đại tướng Võ Nguyên Giáp trong rừng.'],
      ['Cao nguyên Tà Phìn', 'thien-nhien', 'Cao nguyên đá với ruộng bậc thang.'],
      ['Chợ Mường Thanh', 'am-thuc', 'Chợ vùng cao với nhiều đặc sản núi rừng.']
    ], [
      ['Cá trôn nướng', 'Cá sông Đà nướng, thơm ngọt', '150.000đ', 'Nhà hàng Điện Biên'],
      ['Thịt trâu gác bếp', 'Khô, thơm khói', '200.000đ', 'Chợ Mường Thanh'],
      ['Cơm lam', 'Nếp ống tre', '20.000đ', 'Bản Tày'],
      ['Hoa ban', 'Món hoa ban nấu canh', '40.000đ', 'Quán địa phương']
    ]],

    'VN-72': ['Đắk Nông', 'trung', 'Vùng đất bazan', ['Thác', 'Hồ', 'Cà phê'], 23, 'gong', [
      ['Thác Dray Sáp', 'thien-nhien', 'Thác lớn trên sông Sêrêpốk, nước trắng xoá.'],
      ['Hồ Tà Đùng', 'checkin', 'Hồ nước xanh như "vịnh Hạ Long trên cạn".'],
      ['Địa đạo Củ Chi Tây Nguyên', 'di-san', 'Hầm trú ẩn lịch sử trong lòng đất đỏ.'],
      ['Núi lửa Nâm Kar', 'checkin', 'Miệng núi lửa cổ với hồ nước trong.'],
      ['Đồi chè Đắk Nông', 'chua-lanh', 'Đồi chè xanh mát, sương sớm.']
    ], [
      ['Cà phê Đắk Nông', 'Robusta đậm, thơm', '25.000đ', 'Quán cà phê'],
      ['Cá lăng Tà Đùng', 'Cá hồ chắc thịt, thơm', '250.000đ', 'Nhà hàng ven hồ'],
      ['Bơ sáp', 'Béo, dẻo', '50.000đ/kg', 'Chợ Gia Nghĩa'],
      ['Bún đỏ', 'Nước dùng đỏ, thịt trứng', '30.000đ', 'Quán Gia Nghĩa']
    ]],

    'VN-73': ['Hậu Giang', 'nam', 'Quê hương gạo trắng', ['Chợ nổi', 'Vườn trái', 'Kênh'], 29, 'river', [
      ['Chợ nổi Phong Điền', 'checkin', 'Chợ nổi miền Tây với thuyền trái cây buổi sáng.'],
      ['Khu di tích Long Mỹ', 'di-san', 'Di tích lịch sử trong kháng chiến.'],
      ['Vườn trái Long Trị', 'chua-lanh', 'Vườn trái và du thuyền kênh rạch.'],
      ['Làng khóm Cầu Đúc', 'checkin', 'Cánh đồng khóm bạt ngàn.'],
      ['Chợ Vị Thanh', 'am-thuc', 'Chợ sông với ẩm thực miền Tây.']
    ], [
      ['Chuột đồng nướng', 'Thịt chắc, nướng sả', '150.000đ', 'Quán Vị Thanh'],
      ['Bánh xèo', 'Giòn, nhân tôm thịt', '20.000đ', 'Quán địa phương'],
      ['Khóm Cầu Đúc', 'Ngọt, thơm', '15.000đ/quả', 'Cầu Đúc'],
      ['Bún nước lèo', 'Mắm, cá, tôm', '35.000đ', 'Quán Vị Thanh']
    ]],

    'VN-CT': ['Cần Thơ', 'nam', 'Tây Đô', ['Chợ nổi Cái Răng', 'Bến Ninh Kiều', 'Gạo'], 29, 'river', [
      ['Chợ nổi Cái Răng', 'checkin', 'Chợ nổi nổi tiếng nhất miền Tây, thuyền xuồng buổi bình minh.'],
      ['Bến Ninh Kiều', 'checkin', 'Bờ kè sông Hậu, hoàng hôn và thuyền du lịch.'],
      ['Nhà cổ Bình Thuỷ', 'di-san', 'Nhà cổ 150 năm với kiến trúc Đông – Tây kết hợp.'],
      ['Cồn Sơn', 'chua-lanh', 'Cù lao nhỏ với homestay, bánh xèo cá lóc.'],
      ['Chùa Ông', 'di-san', 'Chùa người Hoa với kiến trúc rực rỡ.']
    ], [
      ['Bánh xèo Cần Thơ', 'Vỏ nghệ giòn, nhân tôm thịt', '25.000đ', 'Quán Cần Thơ'],
      ['Lẩu mắm', 'Đậm mắm, rau đồng', '250.000đ/nồi', 'Nhà hàng miền Tây'],
      ['Bánh tằm', 'Sợi bột mềm, nước cốt dừa', '25.000đ', 'Quán Cần Thơ'],
      ['Trái cây miệt vườn', 'Chôm chôm, măng cầu, sầu riêng', '50.000đ/kg', 'Cồn Sơn']
    ]],

    'VN-HP': ['Hải Phòng', 'bac', 'Thành phố hoa phượng đỏ', ['Đồ Sơn', 'Hải sản', 'Cà phê'], 26, 'wave', [
      ['Đồ Sơn', 'bien-dao', 'Bãi biển gần thành phố, hải sản và casino.'],
      ['Cát Bà', 'bien-dao', 'Đảo lớn trong vịnh Hạ Long, vườn quốc gia và biển xanh.'],
      ['Nhà hát lớn Hải Phòng', 'checkin', 'Kiến trúc Pháp cổ giữa trung tâm phố.'],
      ['Chợ Sắt', 'am-thuc', 'Khu chợ lâu đời, ẩm thực đường phố đặc sắc.'],
      ['Bạch Đằng Giang', 'di-san', 'Khu di tích chiến thắng Bạch Đằng.']
    ], [
      ['Bánh đa cua', 'Nước dùng cua đồng, bánh đa đỏ', '40.000đ', 'Quán bánh đa cua'],
      ['Bánh mì cay', 'Pate, tương ớt cay nồng', '15.000đ', 'Phố Hải Phòng'],
      ['Hải sản Đồ Sơn', 'Tôm, cua, ghẹ tươi', '250.000đ/người', 'Đồ Sơn'],
      ['Nem cua bể', 'Chả nem cua thịt, giòn', '60.000đ', 'Quán nem cua']
    ]],

    'VN-SG': ['Hồ Chí Minh', 'nam', 'Thành phố không ngủ', ['Chợ Bến Thành', 'Cà phê', 'Nhà thờ'], 29, 'city', [
      ['Chợ Bến Thành', 'am-thuc', 'Biểu tượng thành phố, ẩm thực và hàng hoá.'],
      ['Dinh Độc Lập', 'di-san', 'Di tích lịch sử với kiến trúc thập niên 60.'],
      ['Nhà thờ Đức Bà', 'di-san', 'Nhà thờ lớn với hai tháp chuông, khu phố sang trọng.'],
      ['Bình Thạnh', 'checkin', 'Khu hẻm ẩm thực và cà phê hiện đại.'],
      ['Chợ Lớn', 'checkin', 'Khu người Hoa với chùa Thiên Hậu và đèn đỏ.']
    ], [
      ['Phở Lệ', 'Nước dùng đậm, bò mềm', '60.000đ', 'Phở Lệ Nguyễn Trãi'],
      ['Cơm tấm', 'Sườn nướng, bì, trứng', '40.000đ', 'Cơm tấm Ba Ghiền'],
      ['Bánh mì Huỳnh Hoa', 'Pate, thịt, giò nguội', '60.000đ', 'Huỳnh Hoa Lê Thị Riêng'],
      ['Cà phê sữa đá', 'Đậm, ngọt, đá nhiều', '25.000đ', 'Quán hẻm Sài Gòn']
    ]]
  };

  /* Ghép dữ liệu rút gọn thành cùng một schema với data-core.js */
  const PINS = [[0.5, 0.5], [0.32, 0.3], [0.68, 0.3], [0.34, 0.7], [0.7, 0.68]];
  const SOUNDS = ['wind', 'wave', 'gong', 'pine', 'bell', 'city', 'lantern', 'river'];

  Object.keys(B).forEach(function (id) {
    const r = B[id];
    const destinations = r[6].map(function (d, i) {
      const p = PINS[i % PINS.length];
      return {
        name: d[0], cat: d[1], rx: p[0], ry: p[1],
        story: d[2],
        open: '07:00 – 17:30', ticket: 'Từ 20.000đ', duration: '1 – 2 tiếng',
        dress: 'Trang phục lịch sự, thoải mái đi bộ',
        spots: [{ time: 'Sáng sớm', place: d[0], note: 'Ít khách, ánh sáng đẹp nhất' }],
        outfit: 'Áo dài hoặc đồ tông trung tính',
        quiet: 'Sáng sớm hoặc chiều muộn',
        foods: r[7].slice(0, 2).map(function (f) {
          return { name: f[0], taste: f[1], price: f[2], where: f[3] };
        })
      };
    });
    const bingo = destinations.slice(0, 5).map(function (d) { return 'Đến ' + d.name; })
      .concat(r[7].slice(0, 4).map(function (f) { return 'Thử ' + f[0]; }));

    // bộ lọc suy ra từ danh mục địa danh + từ khoá của tỉnh
    const filters = Array.from(new Set(destinations.map(function (x) { return x.cat; })));
    const kw = r[3].join(' ').toLowerCase();
    if (/mây|núi|đèo|sapa|cực/.test(kw)) filters.push('san-may');
    if (/biển|đảo|bãi/.test(kw)) filters.push('bien-dao');
    if (filters.indexOf('di-san') < 0) filters.push('checkin');
    window.PROVINCES[id] = {
      name: r[0], region: r[1], nickname: r[2], slogan: r[3].join(' · '),
      keywords: r[3], temp: r[4], filters: filters,
      sound: SOUNDS.indexOf(r[5]) >= 0 ? r[5] : 'river',
      stamp: { icon: '📍', label: r[2] },
      quick: {
        best: 'Tháng 9 – 11 (mát, ít mưa)',
        transport: 'Xe khách/xe máy, hoặc bay tới sân bay gần nhất',
        budget: '600.000 – 1.000.000đ/người/ngày',
        days: '1 – 2 ngày'
      },
      intro: r[0] + ' — ' + r[2] + '. ' + destinations.map(function (d) { return d.name; }).join(', ') + ' là những điểm đáng dừng chân nhất.',
      destinations: destinations,
      bingo: bingo
    };
  });
})();
