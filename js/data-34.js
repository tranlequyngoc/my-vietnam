/* ==========================================================================
   My VIETNAM — CẨM NANG 34 ĐƠN VỊ HÀNH CHÍNH (từ 01/7/2025, NQ 202/2025/QH15)
   Nguồn nội dung: “Cẩm nang du lịch 34 tỉnh thành Việt Nam”.
   Mỗi đơn vị: loại hình · hình thành từ · khu vực & điểm nổi tiếng ·
   gợi ý check-in · ẩm thực · thời điểm nên đi · lưu ý thực tế.
   Bản đồ vẫn dùng 64 đường bao cũ (63 tỉnh + Hà Tây); UNIT_OF ánh xạ
   từng đường bao sang đơn vị mới.
   ========================================================================== */
window.UNITS = {};
window.UNIT_OF = {};

(function () {
  const U = {
    /* ═════════════════ I. TRUNG DU VÀ MIỀN NÚI PHÍA BẮC ═════════════════ */
    'tuyen-quang': {
      no: 1, name: 'Tuyên Quang', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Hà Giang', 'Tuyên Quang'],
      paths: ['VN-03', 'VN-07'],
      stamp: 'Đồng Văn · Mã Pí Lèng',
      intro: 'Tỉnh mới gộp hai vùng rất khác nhau: Hà Giang cũ với cực Bắc, cao nguyên đá và những cung đường đèo nổi tiếng nhất cả nước; Tuyên Quang cũ với hồ Na Hang, rừng núi và vùng căn cứ cách mạng Tân Trào.',
      highlights: [
        ['Cao nguyên đá Đồng Văn', 'Công viên địa chất toàn cầu UNESCO, gồm Quản Bạ, Yên Minh, Đồng Văn, Mèo Vạc.'],
        ['Đèo Mã Pí Lèng và sông Nho Qué', 'Cung đèo hùng vĩ nhìn xuống vực sâu và dòng sông xanh ngọc, có thể đi thuyền trên sông.'],
        ['Cột cờ Lũng Cú', 'Điểm cực Bắc của Tổ quốc, cột cờ trên đỉnh Rồng.'],
        ['Dinh thự họ Vương và phố cổ Đồng Văn', 'Kiến trúc đặc trưng vùng cao, chợ phiên Chủ nhật.'],
        ['Hoàng Su Phì', 'Ruộng bậc thang đẹp bậc nhất miền Bắc.'],
        ['Quản Bạ, Núi Đôi Cô Tiên', 'Cửa ngõ vào cao nguyên đá, cảnh quan đẹp, thích hợp dừng chân chụp ảnh.'],
        ['Khu vực Na Hang – Lâm Bình', 'Hồ thuỷ điện Na Hang, thác Pác Ban, đi thuyền ngắm núi non.'],
        ['Khu di tích Tân Trào', 'Nơi diễn ra Quốc dân Đại hội năm 1945: cây đa Tân Trào, đình Tân Trào.'],
        ['Suối khoáng Mỹ Lâm, Thành nhà Mạc', 'Điểm nghỉ dưỡng và di tích lịch sử của Tuyên Quang cũ.']
      ],
      checkins: ['Điểm ngắm toàn cảnh đèo Mã Pí Lèng', 'Cột cờ Lũng Cú', 'Ruộng bậc thang Hoàng Su Phì', 'Cánh đồng tam giác mạch (tháng 10 – 11)', 'Hoa đào, hoa mận mùa xuân ở Đồng Văn, Mèo Vạc', 'Sông Nho Qué từ trên cao'],
      foods: ['Thắng cố', 'Thịt trâu gác bếp', 'Bánh cuốn', 'Cháo ấu tẩu', 'Mật ong bạc hà', 'Chè Shan tuyết', 'Cam sành Hàm Yên', 'Bánh trứng kiến', 'Rượu ngô'],
      bestTime: 'Tháng 9 – 10 lúa chín ở Hoàng Su Phì; tháng 10 – 11 tam giác mạch; tháng 2 – 4 hoa đào, hoa mận.',
      tips: 'Đường đèo dốc, nhiều khúc cua gấp, cẩn thận khi thuê xe máy. Mang theo giấy tờ tuỳ thân: đây là vùng biên giới, nên tìm hiểu quy định đi lại khu vực biên giới trước chuyến đi.',
      tags: ['núi', 'đèo', 'di sản', 'check-in']
    },
    'cao-bang': {
      no: 2, name: 'Cao Bằng', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Cao Bằng (giữ nguyên)'],
      paths: ['VN-04'],
      stamp: 'Thác Bản Giốc',
      intro: 'Vùng địa đầu có thác Bản Giốc, hang động và công viên địa chất, nơi Bác Hồ trở về Tổ quốc năm 1941 và đặt căn cứ cách mạng ở Pác Bó.',
      highlights: [
        ['Thác Bản Giốc', 'Thác nước trên biên giới Việt – Trung, nhiều tầng, rất đẹp vào mùa nước (khoảng tháng 6 – 9).'],
        ['Động Ngườm Ngao', 'Hang động có nhiều nhũ đá, gần thác Bản Giốc.'],
        ['Hồ Thang Hen', 'Cụm hồ trên núi đá vôi, cảnh đẹp vào mùa nước.'],
        ['Khu di tích Pác Bó', 'Hang Cốc Bó, suối Lê-nin, núi Các Mác.'],
        ['Công viên địa chất Non Nước Cao Bằng', 'Công viên địa chất toàn cầu UNESCO, trải rộng nhiều huyện.'],
        ['Phja Oắc – Phja Bjooc (Nguyên Bình)', 'Vùng núi cao, săn mây, cảnh quan rừng.'],
        ['Thành nhà Mạc, thị xã Cao Bằng', 'Dấu tích lịch sử và đô thị nhỏ ven sông.']
      ],
      checkins: ['Thác Bản Giốc nhìn từ phía Việt Nam', 'Hồ Thang Hen vào mùa nước', 'Cổng vào hang Cốc Bó (Pác Bó)', 'Núi non Trùng Khánh vào mùa hạt dẻ'],
      foods: ['Bánh cuốn canh Trùng Khánh', 'Vịt quay 7 vị', 'Hạt dẻ Trùng Khánh (mùa thu)', 'Bánh áp chao', 'Lạp xưởng', 'Thịt lợn Cao Bằng', 'Rượu ngô'],
      bestTime: 'Tháng 6 – 9 thác Bản Giốc nhiều nước; tháng 9 – 10 mùa hạt dẻ và lúa chín; tháng 10 – 11 tam giác mạch.',
      tips: 'Khu vực thác Bản Giốc sát biên giới, nên đi theo đúng hướng dẫn của địa phương. Nên ghép nhiều điểm trong 2 – 3 ngày vì đường đi xa.',
      tags: ['thác', 'di sản', 'núi']
    },
    'lao-cai': {
      no: 3, name: 'Lào Cai', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Lào Cai', 'Yên Bái'],
      paths: ['VN-02', 'VN-06'],
      stamp: 'Sa Pa · Fansipan',
      intro: 'Tỉnh có Sa Pa, đỉnh Fansipan và những thung lũng ruộng bậc thang nổi tiếng ở Mù Cang Chải, Y Tý, Tú Lệ.',
      highlights: [
        ['Sa Pa', 'Thị trấn trong sương, khí hậu mát quanh năm, nhiều bản làng dân tộc.'],
        ['Đỉnh Fansipan', 'Đỉnh cao nhất Đông Dương (khoảng 3.143 m), có thể đi cáp treo hoặc leo bộ.'],
        ['Bản Cát Cát, Tả Van, Lao Chải', 'Các bản làng nổi tiếng gần Sa Pa.'],
        ['Y Tý (Bát Xát)', 'Ruộng bậc thang, săn mây, mùa lúa chín.'],
        ['Bắc Hà', 'Chợ phiên Chủ nhật nổi tiếng, dinh thự Hoàng A Tưởng.'],
        ['Mù Cang Chải', 'Ruộng bậc thang di tích quốc gia đặc biệt, đèo Khau Phạ.'],
        ['Tú Lệ và Nghĩa Lộ', 'Thung lũng lúa, cốm Tú Lệ.'],
        ['Hồ Thác Bà', 'Hồ lớn có nhiều đảo nhỏ, phù hợp đi thuyền ngắm cảnh.'],
        ['Suối Giàng', 'Vùng chè Shan tuyết cổ thụ.'],
        ['Đền Thượng, đền Bảo Hà', 'Di tích tâm linh nổi tiếng.']
      ],
      checkins: ['Cáp treo và đỉnh Fansipan', 'Ruộng bậc thang Mù Cang Chải, La Pán Tẩn', 'Săn mây Y Tý, Lào Thẩn', 'Thung lũng Mường Hoa', 'Đồi chè Suối Giàng', 'Đèo Khau Phạ'],
      foods: ['Thắng cố', 'Lẩu cá tầm', 'Cá hồi Sa Pa', 'Thịt lợn cắp nách', 'Xôi ngũ sắc', 'Cốm Tú Lệ', 'Rượu ngô Bản Phố', 'Rượu táo mèo', 'Thịt trâu gác bếp'],
      bestTime: 'Tháng 9 – 10 lúa chín; tháng 5 – 6 mùa nước đổ; tháng 12 – 2 rất lạnh, đôi khi có băng giá; tháng 3 – 4 hoa đào, hoa mận.',
      tips: 'Sa Pa rất đông vào dịp lễ, nên đặt chỗ sớm. Mang áo ấm dù đi mùa hè vì thời tiết đổi nhanh.',
      tags: ['núi', 'săn mây', 'check-in', 'chữa lành']
    },
    'lai-chau': {
      no: 4, name: 'Lai Châu', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Lai Châu (giữ nguyên)'],
      paths: ['VN-01'],
      stamp: 'Đèo Ô Quy Hồ',
      intro: 'Vùng núi cao phía Tây Bắc với các đèo hiểm trở, đồi chè, thung lũng và bản làng dân tộc ít người, còn tương đối vắng khách.',
      highlights: [
        ['Đèo Ô Quy Hồ', 'Một trong những đèo dài và đẹp nhất miền Bắc, nối Lai Châu với Lào Cai.'],
        ['Thác Tác Tình, Tam Đường', 'Thác nước và vùng chè Tam Đường.'],
        ['Cao nguyên Sin Hồ', 'Cảnh quan cao nguyên, ruộng bậc thang, nhiều bản dân tộc Dao, Mông.'],
        ['Pu Sam Cáp', 'Đồi thấp cảnh quan gần thành phố Lai Châu.'],
        ['Bản Hon, Tam Đường', 'Làng văn hoá dân tộc Thái, Mông, vùng chè.']
      ],
      checkins: ['Đèo Ô Quy Hồ', 'Đồi chè Tam Đường', 'Thác Tác Tình', 'Mây bồng bềnh ở Sin Hồ'],
      foods: ['Thịt trâu gác bếp', 'Cá suối nướng', 'Xôi nếp', 'Rau rừng', 'Rượu ngô', 'Chè Tam Đường'],
      bestTime: 'Tháng 9 – 11 mùa lúa chín, tháng 3 – 4 hoa ban, hoa đào.',
      tips: 'Đường vùng cao khá khó đi, nên có xe tốt hoặc tài xế quen đường. Nên hỏi thông tin cập nhật về điều kiện đường trước chuyến đi.',
      tags: ['núi', 'đèo', 'săn mây']
    },
    'dien-bien': {
      no: 5, name: 'Điện Biên', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Điện Biên (giữ nguyên)'],
      paths: ['VN-71'],
      stamp: 'Đồi A1',
      intro: 'Nơi diễn ra chiến thắng Điện Biên Phủ năm 1954 với hệ thống di tích lịch sử quan trọng, đồng thời có cánh đồng Mường Thanh và vùng núi Tây Bắc.',
      highlights: [
        ['Di tích chiến trường Điện Biên Phủ', 'Gồm đồi A1, hầm Đờ Cát, sở chỉ huy chiến dịch Mường Phăng.'],
        ['Bảo tàng Chiến thắng Điện Biên Phủ', 'Trưng bày hiện vật và tư liệu.'],
        ['Cánh đồng Mường Thanh', 'Cánh đồng lúa rộng nhất Tây Bắc.'],
        ['Hồ Pá Khoang', 'Hồ lớn giữa rừng, có thể nghỉ lại trong rừng.'],
        ['Đèo Pha Đin', 'Một trong những đèo nổi tiếng của Tây Bắc.'],
        ['Thành Bản Phủ', 'Di tích cổ gần thành phố Điện Biên Phủ.']
      ],
      checkins: ['Đồi A1', 'Hầm Đờ Cát', 'Cánh đồng Mường Thanh mùa lúa', 'Hoa ban trắng đầu xuân'],
      foods: ['Gạo tẻ Mường Thanh', 'Pa pỉnh tộp (cá nướng)', 'Thịt trâu gác bếp', 'Xôi nếp nương', 'Rau rừng', 'Rượu cần'],
      bestTime: 'Tháng 3 mùa hoa ban; tháng 4 – 5 dịp kỷ niệm chiến thắng (7/5); mùa lúa chín tháng 9 – 10.',
      tips: 'Nên dành ít nhất một ngày để thăm các di tích và nghe thuyết minh. Mùa mưa tháng 6 – 8 có thể gây sạt lở trên các cung đèo.',
      tags: ['di sản', 'núi']
    },
    'son-la': {
      no: 6, name: 'Sơn La', type: 'Tỉnh', region: 'bac',
      formedFrom: ['Sơn La (giữ nguyên)'],
      paths: ['VN-05'],
      stamp: 'Mộc Châu',
      intro: 'Vùng đất của cao nguyên Mộc Châu, những đồi chè, vườn hoa mận, hoa cải và địa điểm săn mây Tà Xùa nổi tiếng.',
      highlights: [
        ['Mộc Châu', 'Đồi chè trái tim, thung lũng mận Nà Ka, rừng thông Bản Áng, thác Dải Yếm, cầu kính Bạch Long.'],
        ['Tà Xùa (Bắc Yên)', 'Điểm săn mây nổi tiếng với sống lưng khủng long.'],
        ['Hồ Sông Đà và vùng thuỷ điện', 'Cảnh quan hồ, thuyền ngắm cảnh.'],
        ['Nhà tù Sơn La', 'Di tích lịch sử quan trọng.'],
        ['Thị xã Mộc Châu và các bản dân tộc', 'Bản Pa Phách, bản Áng, các bản nhà sàn.']
      ],
      checkins: ['Đồi chè trái tim', 'Thung lũng mận Nà Ka (hoa mận tháng 1 – 2)', 'Vườn hoa cải trắng (tháng 11 – 12)', 'Săn mây Tà Xùa', 'Cầu kính Bạch Long'],
      foods: ['Thịt trâu gác bếp', 'Cá sông Đà', 'Cơm lam', 'Pa pỉnh tộp', 'Sữa chua Mộc Châu', 'Dâu tây', 'Bò sữa', 'Rau cải', 'Mận hậu'],
      bestTime: 'Tháng 11 – 12 hoa cải; tháng 1 – 3 hoa mận, hoa đào; tháng 10 – 4 săn mây Tà Xùa.',
      tips: 'Mộc Châu đông vào cuối tuần và dịp lễ, nên đặt phòng sớm. Tà Xùa là vùng núi cao, nên mang áo ấm và giày chống trơn.',
      tags: ['săn mây', 'núi', 'chữa lành']
    }
  };

  /* phần 2, 3, 4 được nối thêm trong data-34b/c/d.js */
  Object.assign(window.UNITS, U);
})();
