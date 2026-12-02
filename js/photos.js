/* ==========================================================================
   My VIETNAM — photos.js   (SINH TỰ ĐỘNG bởi tools/fetch-photos.py)
   Ảnh thắng cảnh: img/landmarks/<slug>.jpg (lớn) và <slug>@s.jpg (nhỏ).
   Nguồn & giấy phép: img/CREDITS.md — ảnh đại diện bài viết Wikipedia/Commons.
   ========================================================================== */
(function () {
  'use strict';

  const CAT_ART = {
    'di-san':      { ico: '🏛', tint: '#E8A93C', label: 'Di sản & lịch sử' },
    'thien-nhien': { ico: '⛰', tint: '#2FB58C', label: 'Thiên nhiên & chữa lành' },
    'chua-lanh':   { ico: '⛰', tint: '#2FB58C', label: 'Thiên nhiên & chữa lành' },
    'checkin':     { ico: '📷', tint: '#F0704D', label: 'Góc check-in' },
    'am-thuc':     { ico: '🍜', tint: '#E2543B', label: 'Ẩm thực' },
    'bien-dao':    { ico: '🏖', tint: '#3E9BD1', label: 'Biển đảo' },
    'mac-dinh':    { ico: '✦',  tint: '#8AD7BC', label: 'Điểm đến' }
  };

  // ── Thắng cảnh nổi bật (ghim trên bản đồ, có ảnh) ────────────────────
  const LANDMARKS = [
    { slug: 'vinh-ha-long', name: 'Vịnh Hạ Long', cat: 'bien-dao', region: 'bac', unit: 'quang-ninh', lon: 107.05, lat: 20.9, color: '#95C4D5',
      blurb: 'Di sản thiên nhiên thế giới với gần 2.000 đảo đá vôi.',
      credit: 'NKSTTSSHNVN · CC BY-SA 4.0', aliases: ['Vịnh Hạ Long', 'Hạ Long', 'Vịnh Hạ Long', 'Bái Tử Long'] },
    { slug: 'hoan-kiem', name: 'Hồ Hoàn Kiếm', cat: 'checkin', region: 'bac', unit: 'ha-noi', lon: 105.852, lat: 21.0287, color: '#546468',
      blurb: 'Trái tim Hà Nội: Tháp Bút, cầu Thê Húc, đền Ngọc Sơn.',
      credit: 'Chuhai07 · CC0', aliases: ['Hồ Hoàn Kiếm', 'Hồ Gươm', 'Hồ Hoàn Kiếm', 'Phố cổ Hà Nội', 'Tháp Bút', 'đền Ngọc Sơn'] },
    { slug: 'hoang-thanh-thang-long', name: 'Hoàng thành Thăng Long', cat: 'di-san', region: 'bac', unit: 'ha-noi', lon: 105.8368, lat: 21.0353, color: '#7D7868',
      blurb: 'Di sản văn hoá thế giới — kinh đô của các triều Lý – Trần – Lê.',
      credit: 'Christophe95 · CC BY-SA 4.0', aliases: ['Hoàng thành Thăng Long', 'Hoàng thành', 'Thăng Long', 'Đoan Môn', 'Cột cờ Hà Nội'] },
    { slug: 'van-mieu', name: 'Văn Miếu – Quốc Tử Giám', cat: 'di-san', region: 'bac', unit: 'ha-noi', lon: 105.8355, lat: 21.0273, color: '#59654B',
      blurb: 'Trường đại học đầu tiên của Việt Nam, 82 bia tiến sĩ.',
      credit: 'Christophe95 · CC BY-SA 4.0', aliases: ['Văn Miếu – Quốc Tử Giám', 'Văn Miếu', 'Quốc Tử Giám'] },
    { slug: 'sa-pa', name: 'Sa Pa', cat: 'checkin', region: 'bac', unit: 'lao-cai', lon: 103.844, lat: 22.3364, color: '#788187',
      blurb: 'Thị trấn trong sương, ruộng bậc thang và chợ vùng cao.',
      credit: 'Bùi Thụy Đào Nguyên · Public domain', aliases: ['Sa Pa', 'Sapa', 'Bản Cát Cát', 'Thung lũng Mường Hoa'] },
    { slug: 'fansipan', name: 'Đỉnh Fansipan', cat: 'thien-nhien', region: 'bac', unit: 'lao-cai', lon: 103.775, lat: 22.3033, color: '#7A8566',
      blurb: 'Nóc nhà Đông Dương 3.147 m, chinh phục bằng cáp treo hoặc trekking.',
      credit: 'Christophe95 · CC BY-SA 4.0', aliases: ['Đỉnh Fansipan', 'Phan Xi Păng', 'Fansipan', 'cáp treo Fansipan'] },
    { slug: 'ma-pi-leng', name: 'Đèo Mã Pí Lèng', cat: 'checkin', region: 'bac', unit: 'tuyen-quang', lon: 105.41, lat: 23.24, color: '#4D6A76',
      blurb: 'Tứ đại đỉnh đèo, nhìn xuống hẻm vực sông Nho Quế.',
      credit: 'NKSTTSSHNVN · CC BY-SA 4.0', aliases: ['Đèo Mã Pí Lèng', 'Mã Pí Lèng', 'hẻm vực Nho Quế', 'sông Nho Quế'] },
    { slug: 'lung-cu', name: 'Cột cờ Lũng Cú', cat: 'di-san', region: 'bac', unit: 'tuyen-quang', lon: 105.3155, lat: 23.3636, color: '#648492',
      blurb: 'Điểm cực Bắc của Tổ quốc trên đỉnh núi Rồng.',
      credit: 'Leminhel at Vietnamese Wikipedia · Public domain', aliases: ['Cột cờ Lũng Cú', 'Lũng Cú', 'cột cờ Lũng Cú', 'điểm cực Bắc'] },
    { slug: 'thac-ban-gioc', name: 'Thác Bản Giốc', cat: 'thien-nhien', region: 'bac', unit: 'cao-bang', lon: 106.72, lat: 22.855, color: '#606766',
      blurb: 'Thác nước đẹp nhất Việt Nam, ngay biên giới Việt – Trung.',
      credit: 'Lê  Minh Phát · CC BY 2.0', aliases: ['Thác Bản Giốc', 'Bản Giốc', 'thác Bản Giốc', 'động Ngườm Ngao'] },
    { slug: 'trang-an', name: 'Tràng An – Tam Cốc', cat: 'di-san', region: 'bac', unit: 'ninh-binh', lon: 105.9, lat: 20.25, color: '#436B71',
      blurb: 'Di sản kép UNESCO: núi đá vôi, sông ngầm và hang động.',
      credit: 'Kien1980v (thảo luận) · Public domain', aliases: ['Tràng An – Tam Cốc', 'Tràng An', 'Tam Cốc', 'Bích Động', 'Hang Múa'] },
    { slug: 'chua-bai-dinh', name: 'Chùa Bái Đính', cat: 'di-san', region: 'bac', unit: 'ninh-binh', lon: 105.86, lat: 20.28, color: '#90A690',
      blurb: 'Quần thể chùa lớn nhất Việt Nam, hành lang La Hán dài nhất châu Á.',
      credit: 'Kien1980v (thảo luận) 01:40, ngày 3 tháng 9 năm 2017 (UTC) · Public domain', aliases: ['Chùa Bái Đính', 'Bái Đính', 'chùa Bái Đính'] },
    { slug: 'ho-ba-be', name: 'Hồ Ba Bể', cat: 'thien-nhien', region: 'bac', unit: 'thai-nguyen', lon: 105.62, lat: 22.4, color: '#677878',
      blurb: 'Hồ nước ngọt tự nhiên lớn nhất Việt Nam giữa vườn quốc gia.',
      credit: 'Daniel Vaulot · CC BY-SA 2.5', aliases: ['Hồ Ba Bể', 'Ba Bể', 'hồ Ba Bể', 'động Puông'] },
    { slug: 'mua-cang-chai', name: 'Ruộng bậc thang Mù Cang Chải', cat: 'checkin', region: 'bac', unit: 'lao-cai', lon: 104.09, lat: 21.79, color: '#4B5841',
      blurb: 'Mâm xôi vàng óng giữa tháng 9, "vân du trên mây".',
      credit: 'Khoitran1957 · CC BY-SA 4.0', aliases: ['Ruộng bậc thang Mù Cang Chải', 'Mù Cang Chải', 'đồi mâm xôi', 'La Pán Tẩn'] },
    { slug: 'cat-ba', name: 'Vườn quốc gia Cát Bà', cat: 'bien-dao', region: 'bac', unit: 'hai-phong', lon: 107.05, lat: 20.79, color: '#B1B3AF',
      blurb: 'Đảo đá vôi lớn nhất vịnh Bắc Bộ, vịnh Lan Hạ kề bên.',
      credit: 'Binh Giang · Public domain', aliases: ['Vườn quốc gia Cát Bà', 'Cát Bà', 'vịnh Lan Hạ', 'đảo Cát Bà'] },
    { slug: 'den-hung', name: 'Đền Hùng', cat: 'di-san', region: 'bac', unit: 'phu-tho', lon: 105.21, lat: 21.4, color: '#80775F',
      blurb: 'Đất Tổ Hùng Vương, nơi khởi nguồn dân tộc.',
      credit: 'Viethavvh at vi.wikipedia · Public domain', aliases: ['Đền Hùng', 'Đền Hùng', 'Phú Thọ', 'đất Tổ'] },
    { slug: 'dien-bien-phu', name: 'Di tích Điện Biên Phủ', cat: 'di-san', region: 'bac', unit: 'dien-bien', lon: 103.02, lat: 21.385, color: '#7C7A76',
      blurb: 'Chiến trường "lừng lẫy năm châu" với hầm Đờ Cát và đồi A1.',
      credit: 'Ioe2015 · CC BY-SA 4.0', aliases: ['Di tích Điện Biên Phủ', 'Điện Biên', 'hầm Đờ Cát', 'đồi A1', 'Mường Thanh'] },
    { slug: 'dai-noi-hue', name: 'Đại Nội Huế', cat: 'di-san', region: 'trung', unit: 'hue', lon: 107.5787, lat: 16.4697, color: '#757873',
      blurb: 'Kinh thành của triều Nguyễn, Ngọ Môn và điện Thái Hoà.',
      credit: 'NguyenThanhBac123 · CC0', aliases: ['Đại Nội Huế', 'Đại Nội', 'Hoàng thành Huế', 'Ngọ Môn', 'Đại Nội Huế', 'kinh thành Huế'] },
    { slug: 'chua-thien-mu', name: 'Chùa Thiên Mụ', cat: 'di-san', region: 'trung', unit: 'hue', lon: 107.5453, lat: 16.4536, color: '#6C828A',
      blurb: 'Ngôi chùa cổ bên sông Hương, tháp Phước Duyên 7 tầng.',
      credit: 'Lưu Ly · Public domain', aliases: ['Chùa Thiên Mụ', 'Thiên Mụ', 'chùa Thiên Mụ', 'tháp Phước Duyên'] },
    { slug: 'pho-co-hoi-an', name: 'Phố cổ Hội An', cat: 'di-san', region: 'trung', unit: 'da-nang', lon: 108.3281, lat: 15.877, color: '#887F87',
      blurb: 'Di sản thế giới: phố đèn lồng, Chùa Cầu, sông Hoài.',
      credit: 'Crazy3108 · CC BY-SA 3.0', aliases: ['Phố cổ Hội An', 'Hội An', 'phố cổ Hội An', 'Chùa Cầu', 'sông Hoài'] },
    { slug: 'my-son', name: 'Thánh địa Mỹ Sơn', cat: 'di-san', region: 'trung', unit: 'da-nang', lon: 108.1158, lat: 15.7634, color: '#616A73',
      blurb: 'Tháp Chăm cổ thế kỷ IV–XIII giữa thung lũng kín.',
      credit: 'Chainwit. · CC BY 4.0', aliases: ['Thánh địa Mỹ Sơn', 'Mỹ Sơn', 'thánh địa Mỹ Sơn'] },
    { slug: 'cau-vang', name: 'Cầu Vàng – Bà Nà Hills', cat: 'checkin', region: 'trung', unit: 'da-nang', lon: 107.9965, lat: 15.9975, color: '#848B8A',
      blurb: 'Cây cầu trên mây được bàn tay đá nâng đỡ.',
      credit: '. Ray in Manila · CC BY 2.0', aliases: ['Cầu Vàng – Bà Nà Hills', 'Cầu Vàng', 'Bà Nà', 'Bà Nà Hills'] },
    { slug: 'vinh-nha-trang', name: 'Vịnh Nha Trang', cat: 'bien-dao', region: 'trung', unit: 'khanh-hoa', lon: 109.2, lat: 12.2, color: '#526974',
      blurb: 'Một trong 29 vịnh đẹp nhất thế giới, lặn ngắm san hô.',
      credit: 'bvi4092 · CC BY 2.0', aliases: ['Vịnh Nha Trang', 'Nha Trang', 'vịnh Nha Trang', 'Hòn Mun', 'Hòn Chồng'] },
    { slug: 'ghenh-da-dia', name: 'Ghềnh Đá Đĩa', cat: 'checkin', region: 'trung', unit: 'dak-lak', lon: 109.293, lat: 13.352, color: '#969F97',
      blurb: 'Khối đá bazan hình tổ ong bên biển xanh Phú Yên.',
      credit: 'Đông Hồ · CC BY-SA 2.0', aliases: ['Ghềnh Đá Đĩa', 'Ghềnh Đá Đĩa', 'gành đá đĩa', 'Phú Yên', 'đầm Ô Loan'] },
    { slug: 'eo-gio', name: 'Eo Gió – Kỳ Co', cat: 'bien-dao', region: 'trung', unit: 'gia-lai', lon: 109.304, lat: 13.947, color: '#71705F',
      blurb: 'Vòng cung đá và bãi biển nước xanh ngọc ở Quy Nhơn.',
      credit: 'Hưng Hồ Bá · CC BY 2.0', aliases: ['Eo Gió – Kỳ Co', 'Eo Gió', 'Kỳ Co', 'Quy Nhơn', 'bãi Xếp'] },
    { slug: 'phong-nha', name: 'Phong Nha – Kẻ Bàng', cat: 'thien-nhien', region: 'trung', unit: 'quang-tri', lon: 106.0, lat: 17.5333, color: '#72847E',
      blurb: 'Di sản thiên nhiên thế giới, hệ hang động lớn nhất hành tinh.',
      credit: 'Genghiskhanviet · Public domain', aliases: ['Phong Nha – Kẻ Bàng', 'Phong Nha', 'Kẻ Bàng', 'động Thiên Đường', 'Sơn Đoòng'] },
    { slug: 'bien-ho', name: 'Biển Hồ (Hồ Tơ Nưng)', cat: 'thien-nhien', region: 'trung', unit: 'gia-lai', lon: 107.98, lat: 14.05, color: '#757D7E',
      blurb: '"Đôi mắt Pleiku" — miệng núi lửa ngập nước trong xanh.',
      credit: 'Phó Nháy (talk) · CC BY-SA 3.0', aliases: ['Biển Hồ (Hồ Tơ Nưng)', 'Biển Hồ', 'Hồ Tơ Nưng', 'Pleiku'] },
    { slug: 'da-lat', name: 'Đà Lạt – Hồ Xuân Hương', cat: 'checkin', region: 'trung', unit: 'lam-dong', lon: 108.44, lat: 11.94, color: '#767878',
      blurb: 'Thành phố ngàn hoa, sương sớm và đồi thông.',
      credit: 'Tuong Lam Photos · CC BY-SA 4.0', aliases: ['Đà Lạt – Hồ Xuân Hương', 'Đà Lạt', 'Hồ Xuân Hương', 'đồi chè Cầu Đất', 'Langbiang'] },
    { slug: 'mui-ne', name: 'Đồi cát Mũi Né', cat: 'bien-dao', region: 'trung', unit: 'lam-dong', lon: 108.3, lat: 10.95, color: '#7E838D',
      blurb: 'Đồi cát đỏ – trắng và làng chài nước mắm lâu đời.',
      credit: 'Woong Deewaa · CC BY-SA 4.0', aliases: ['Đồi cát Mũi Né', 'Mũi Né', 'đồi cát', 'làng chài Mũi Né', 'suối Tiên'] },
    { slug: 'nha-tho-go-kon-tum', name: 'Nhà thờ Gỗ Kon Tum', cat: 'di-san', region: 'trung', unit: 'quang-ngai', lon: 108.0, lat: 14.35, color: '#869098',
      blurb: 'Nhà thờ gỗ nguyên khối 1913, không dùng một cây đinh.',
      credit: 'Bùi Thụy Đào Nguyên · CC BY-SA 4.0', aliases: ['Nhà thờ Gỗ Kon Tum', 'Kon Tum', 'nhà thờ gỗ', 'nhà thờ chính toà Kon Tum'] },
    { slug: 'sam-son', name: 'Biển Sầm Sơn', cat: 'bien-dao', region: 'trung', unit: 'thanh-hoa', lon: 106.75, lat: 19.73, color: '#9E9A98',
      blurb: 'Bãi biển đông vui nhất xứ Thanh, hải sản tươi rẻ.',
      credit: 'Kevin Walsh · CC BY 2.0', aliases: ['Biển Sầm Sơn', 'Sầm Sơn', 'biển Sầm Sơn', 'hòn Trống Mái'] },
    { slug: 'buon-don', name: 'Buôn Đôn – Hồ Lắk', cat: 'thien-nhien', region: 'trung', unit: 'dak-lak', lon: 107.86, lat: 12.87, color: '#929B9A',
      blurb: 'Cầu treo dài nhất Việt Nam và hồ nước ngọt lớn nhất Tây Nguyên.',
      credit: 'Đỗ Tuấn Hưng · CC BY-SA 3.0', aliases: ['Buôn Đôn – Hồ Lắk', 'Buôn Đôn', 'hồ Lắk', 'cầu treo Buôn Đôn'] },
    { slug: 'thac-datanla', name: 'Thác Datanla', cat: 'thien-nhien', region: 'trung', unit: 'lam-dong', lon: 108.44, lat: 11.9, color: '#5C5D56',
      blurb: 'Thác nhiều tầng trong rừng thông, có máng trượt xuyên rừng.',
      credit: 'thalling55 · CC BY 2.0', aliases: ['Thác Datanla', 'Datanla', 'thác Datanla', 'máng trượt'] },
    { slug: 'tp-hcm-skyline', name: 'TP. Hồ Chí Minh', cat: 'checkin', region: 'nam', unit: 'tp-hcm', lon: 106.705, lat: 10.777, color: '#303559',
      blurb: 'Đô thị lớn nhất Việt Nam, Sài Gòn không ngủ.',
      credit: 'Tran Van Ngoc · CC0', aliases: ['TP. Hồ Chí Minh', 'Sài Gòn', 'TP. Hồ Chí Minh', 'Hồ Chí Minh', 'phố đi bộ Nguyễn Huệ', 'Bitexco'] },
    { slug: 'dinh-doc-lap', name: 'Dinh Độc Lập', cat: 'di-san', region: 'nam', unit: 'tp-hcm', lon: 106.6955, lat: 10.7772, color: '#6E7D7C',
      blurb: 'Di tích lịch sử đặc biệt, nơi kết thúc chiến tranh 1975.',
      credit: 'Yesvn123 · CC BY-SA 4.0', aliases: ['Dinh Độc Lập', 'Dinh Độc Lập', 'dinh Thống Nhất'] },
    { slug: 'nha-tho-duc-ba', name: 'Nhà thờ Đức Bà Sài Gòn', cat: 'di-san', region: 'nam', unit: 'tp-hcm', lon: 106.6992, lat: 10.7798, color: '#A29C93',
      blurb: 'Nhà thờ gạch đỏ Pháp cổ giữa trung tâm thành phố.',
      credit: 'Diego Delso · CC BY-SA 3.0', aliases: ['Nhà thờ Đức Bà Sài Gòn', 'Nhà thờ Đức Bà', 'nhà thờ chính toà Đức Bà'] },
    { slug: 'cho-ben-thanh', name: 'Chợ Bến Thành', cat: 'am-thuc', region: 'nam', unit: 'tp-hcm', lon: 106.6923, lat: 10.7725, color: '#99A3B6',
      blurb: 'Biểu tượng Sài Gòn, thiên đường ăn vặt và quà mang về.',
      credit: 'Riza · CC BY 2.0', aliases: ['Chợ Bến Thành', 'Bến Thành', 'chợ Bến Thành'] },
    { slug: 'cu-chi', name: 'Địa đạo Củ Chi', cat: 'di-san', region: 'nam', unit: 'tp-hcm', lon: 106.4644, lat: 11.1424, color: '#6C694F',
      blurb: 'Hệ thống địa đạo 250 km dưới lòng đất.',
      credit: 'Adam Jones Adam63 · CC BY-SA 3.0', aliases: ['Địa đạo Củ Chi', 'Củ Chi', 'địa đạo Củ Chi'] },
    { slug: 'con-dao', name: 'Côn Đảo', cat: 'bien-dao', region: 'nam', unit: 'tp-hcm', lon: 106.6, lat: 8.68, color: '#788479',
      blurb: 'Vườn quốc gia biển gắn với di tích nhà tù Côn Đảo.',
      credit: 'Lam Tr Th · CC BY-SA 3.0', aliases: ['Côn Đảo', 'Côn Đảo', 'nhà tù Côn Đảo', 'bãi Đầm Trầu'] },
    { slug: 'vung-tau-chua', name: 'Tượng Chúa Kitô Vua – Vũng Tàu', cat: 'checkin', region: 'nam', unit: 'tp-hcm', lon: 107.06, lat: 10.32, color: '#4D593F',
      blurb: 'Tượng Chúa dang tay trên núi Nhỏ, ngắm toàn cảnh biển.',
      credit: 'Genghiskhanviet · Public domain', aliases: ['Tượng Chúa Kitô Vua – Vũng Tàu', 'Vũng Tàu', 'tượng Chúa', 'núi Nhỏ', 'Bãi Sau'] },
    { slug: 'ben-ninh-kieu', name: 'Bến Ninh Kiều', cat: 'checkin', region: 'nam', unit: 'can-tho', lon: 105.7839, lat: 10.0341, color: '#6F7068',
      blurb: 'Bến phà cổ bên sông Hậu, đẹp nhất lúc hoàng hôn.',
      credit: 'Hung190596 · CC BY-SA 4.0', aliases: ['Bến Ninh Kiều', 'Ninh Kiều', 'bến Ninh Kiều', 'Cần Thơ'] },
    { slug: 'cho-noi-cai-rang', name: 'Chợ nổi Cái Răng', cat: 'am-thuc', region: 'nam', unit: 'can-tho', lon: 105.77, lat: 9.98, color: '#A29CA4',
      blurb: 'Chợ họp trên sông từ 5 giờ sáng, ăn hủ tiếu ngay trên ghe.',
      credit: 'Bùi Thụy Đào Nguyên · CC BY-SA 3.0', aliases: ['Chợ nổi Cái Răng', 'Cái Răng', 'chợ nổi Cái Răng', 'chợ nổi'] },
    { slug: 'nui-ba-den', name: 'Núi Bà Đen', cat: 'thien-nhien', region: 'nam', unit: 'tay-ninh', lon: 106.18, lat: 11.37, color: '#A38667',
      blurb: 'Nóc nhà Nam Bộ 986 m, hệ thống cáp treo hiện đại.',
      credit: 'Cuong Tran · Public domain', aliases: ['Núi Bà Đen', 'Bà Đen', 'núi Bà Đen', 'Tây Ninh'] },
    { slug: 'mui-ca-mau', name: 'Mũi Cà Mau', cat: 'bien-dao', region: 'nam', unit: 'ca-mau', lon: 104.83, lat: 8.6, color: '#60768D',
      blurb: 'Mốc toạ độ quốc gia ở điểm cực Nam Tổ quốc.',
      credit: 'Thanhminh2000 · CC BY-SA 4.0', aliases: ['Mũi Cà Mau', 'Cà Mau', 'mũi Cà Mau', 'đất Mũi', 'rừng U Minh'] },
    { slug: 'phu-quoc', name: 'Phú Quốc', cat: 'bien-dao', region: 'nam', unit: 'an-giang', lon: 104.0, lat: 10.2, color: '#50778B',
      blurb: 'Đảo lớn nhất Việt Nam: bãi Sao, cáp treo Hòn Thơm.',
      credit: '[//commons.wikimedia.org/wiki/User:Trantuonglam Trantuonglam] · CC BY-SA 4.0', aliases: ['Phú Quốc', 'Phú Quốc', 'bãi Sao', 'Hòn Thơm', 'Gành Dầu'] },
    { slug: 'tra-su', name: 'Rừng tràm Trà Sư', cat: 'thien-nhien', region: 'nam', unit: 'an-giang', lon: 105.05, lat: 10.57, color: '#848A68',
      blurb: 'Rừng tràm ngập nước xanh mướt, thuyền nhỏ len giữa bèo.',
      credit: 'Bùi Thụy Đào Nguyên · CC BY-SA 3.0', aliases: ['Rừng tràm Trà Sư', 'Trà Sư', 'rừng tràm Trà Sư', 'Châu Đốc'] },
    { slug: 'tram-chim', name: 'Vườn quốc gia Tràm Chim', cat: 'thien-nhien', region: 'nam', unit: 'dong-thap', lon: 105.7, lat: 10.71, color: '#7E8B83',
      blurb: 'Đồng Tháp Mười thu nhỏ, mùa nước nổi chim sếu về.',
      credit: 'Quoilp tại Wikipedia Tiếng Việt · CC BY-SA 3.0', aliases: ['Vườn quốc gia Tràm Chim', 'Tràm Chim', 'Đồng Tháp Mười', 'Tam Nông'] },
    { slug: 'cat-tien', name: 'Vườn quốc gia Cát Tiên', cat: 'thien-nhien', region: 'nam', unit: 'dong-nai', lon: 107.42, lat: 11.45, color: '#888F6C',
      blurb: 'Rừng mưa nhiệt đới, di sản thiên nhiên thế giới dự kiến.',
      credit: 'Roy Bateman · CC BY-SA 4.0', aliases: ['Vườn quốc gia Cát Tiên', 'Cát Tiên', 'vườn quốc gia Cát Tiên', 'Bàu Sấu'] },
  ];

  const IMG = 'img/landmarks/';
  const byslug = {};
  LANDMARKS.forEach((l) => { l.img = IMG + l.slug + '.jpg'; l.thumb = IMG + l.slug + '@s.jpg'; byslug[l.slug] = l; });

  /* Bỏ dấu tiếng Việt để so khớp tên */
  const normalize = (s) => String(s || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();

  const INDEX = LANDMARKS.map((l) => ({ l, keys: l.aliases.map(normalize) }));

  /* Tìm ảnh cho một tên địa danh bất kỳ (khớp chính xác trước, rồi mới tới chứa nhau) */
  function photoFor(name) {
    const q = normalize(name);
    if (!q) return null;
    let best = null, bestScore = 0;
    INDEX.forEach(({ l, keys }) => {
      keys.forEach((k) => {
        if (!k) return;
        let s = 0;
        if (k === q) s = 1;
        else if (q.length > 8 && k.indexOf(q) === 0) s = 0.86;
        else if (k.length > 8 && q.indexOf(k) === 0) s = 0.84;
        else if (k.length > 12 && q.indexOf(k) >= 0) s = 0.7;
        if (s > bestScore) { bestScore = s; best = l; }
      });
    });
    return bestScore >= 0.7 ? best : null;
  }

  const byUnit = {};
  LANDMARKS.forEach((l) => { (byUnit[l.unit] = byUnit[l.unit] || []).push(l); });

  window.Photos = {
    LANDMARKS, byslug, byUnit, photoFor, normalize, CAT_ART,
    cat(key) { return CAT_ART[key] || CAT_ART['mac-dinh']; },
    unitPhotos(key) { return byUnit[key] || []; },
    region: (r) => LANDMARKS.filter((l) => l.region === r),
    hero: (r) => (byUnit['quang-ninh'] && r === 'bac') ? byslug['vinh-ha-long']
      : (r === 'trung' ? byslug['cau-vang'] : byslug['tp-hcm-skyline'])
  };
})();
