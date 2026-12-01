(function () {
  'use strict';

  // window.TIMELINES — dữ liệu mốc lịch sử cho Time Travel (F2).
  // Mỗi mốc: { y (năm/giai đoạn), t (tóm tắt), source (nguồn), warning? (cảnh báo số liệu khác nhau) }
  const TIMELINES = {
    'ha-noi': [
      { y: '1010', t: 'Lý Thái Tổ dời đô từ Hoa Lư về Thăng Long, mở đầu nghìn năm kinh kỳ.', source: 'Sách sử Việt Nam' },
      { y: '1076', t: 'Lập Quốc Tử Giám — trường đại học đầu tiên của Việt Nam.', source: 'Sách sử Việt Nam' },
      { y: '1831', t: 'Vua Minh Mạng đổi tên Thăng Long thành Hà Nội.', source: 'Sách sử Việt Nam' },
      { y: '2010', t: 'Hoàng thành Thăng Long được UNESCO công nhận Di sản văn hoá thế giới.', source: 'UNESCO', warning: 'Nguồn UNESCO ghi nhận năm 2010 (khu di tích trung tâm); một số tài liệu cũ ghi khác.' }
    ],
    'thua-thien-hue': [
      { y: '1802', t: 'Gia Long lên ngôi, chọn Phú Xuân làm kinh đô của triều Nguyễn.', source: 'Sử-quán triều Nguyễn' },
      { y: '1804 – 1833', t: 'Xây dựng Kinh thành Huế, Đại Nội và hệ thống lăng tẩm các vua Nguyễn.', source: 'Cố đô Huế' },
      { y: '1885', t: 'Kinh thành thất thủ, triều Nguyễn mất quyền tự chủ đối ngoại.', source: 'Lịch sử Danh sách' },
      { y: '1945', t: 'Bảo Đại thoái vị tại Ngọ Môn, kết thúc chế độ quân chủ.', source: 'Lịch sử Cách mạng' },
      { y: '1993', t: 'Quần thể di tích Cố đô Huế được UNESCO công nhận Di sản văn hoá thế giới.', source: 'UNESCO' }
    ],
    'dien-bien': [
      { y: '1954', t: 'Chiến dịch Điện Biên Phủ toàn thắng ngày 7/5, kết thúc chiến tranh Đông Dương.', source: 'Lịch sử Cách mạng' },
      { y: '1994', t: 'Quần thể di tích chiến trường Điện Biên Phủ xếp hạng di tích quốc gia đặc biệt.', source: 'Bảo tồn di tích' }
    ],
    'ninh-binh': [
      { y: '968', t: 'Đinh Bộ Lĩnh dẹp loạn 12 sứ quân, đặt kinh đô tại Hoa Lư.', source: 'Lịch sử Việt Nam cổ đại' },
      { y: '1010', t: 'Lý Thái Tổ dời đô về Thăng Long; Hoa Lư trở thành cố đô.', source: 'Lịch sử Việt Nam cổ đại' },
      { y: '2014', t: 'Quần thể danh thắng Tràng An được UNESCO công nhận Di sản thế giới hỗn hợp.', source: 'UNESCO' }
    ],
    'quang-tri': [
      { y: '2003', t: 'Vườn quốc gia Phong Nha – Kẻ Bàng được UNESCO công nhận Di sản thiên nhiên thế giới.', source: 'UNESCO' },
      { y: '2009', t: 'Hang Sơn Đoòng được công bố là hang động tự nhiên lớn nhất thế giới.', source: 'Hội đồng Khuyến nghị hang động thế giới', warning: 'Số liệu "largest cave" có thể thay đổi theo từng khám phá mới.' }
    ],
    'quang-ninh': [
      { y: '1994', t: 'Vịnh Hạ Long được UNESCO công nhận Di sản thiên nhiên thế giới.', source: 'UNESCO' },
      { y: '2023', t: 'Vịnh Hạ Long – quần đảo Cát Bà được mở rộng công nhận Di sản thế giới.', source: 'UNESCO' }
    ],
    'tp-hcm': [
      { y: '1698', t: 'Lê Anh Xuân kinh lý Gia Định, mở mang vùng đất phương Nam.', source: 'Lịch sử miền Nam' },
      { y: '1975', t: 'Chiến dịch Hồ Chí Minh toàn thắng ngày 30/4, thống nhất đất nước.', source: 'Lịch sử Cách mạng' },
      { y: '1976', t: 'Sài Gòn – Gia Định chính thức mang tên Thành phố Hồ Chí Minh.', source: 'Quyết định Chính phủ' }
    ],
    'thanh-hoa': [
      { y: '1397', t: 'Hồ Quý Ly xây thành Tây Đô (Thành nhà Hồ), kinh đô ngắn ngủi của nhà Hồ.', source: 'Lịch sử Trung đại' },
      { y: '2011', t: 'Thành nhà Hồ được UNESCO công nhận Di sản văn hoá thế giới.', source: 'UNESCO' }
    ],
    'lang-son': [
      { y: '1427', t: 'Chiến thắng Chi Lăng – Xương Giang, kết thúc ách đô hộ nhà Minh.', source: 'Lịch sử Kháng minh' },
      { y: '1885 – 1896', t: 'Phong trào kháng Pháp của Hoàng Hoa Thám gắn với vùng núi Yên Thế lân cận.', source: 'Lịch sử Kháng Pháp' }
    ],
    'tuyen-quang': [
      { y: '1945', t: 'Quốc dân Đại hội họp tại Tân Trào, quyết định Tổng khởi nghĩa giành chính quyền.', source: 'Lịch sử Cách mạng' }
    ],
    'da-nang': [
      { y: '1306', t: 'Công chúa Huyền Trân về làm dâu Chiêm Thành, mở rộng bờ cõi về phía nam.', source: 'Lịch sử địa phương' },
      { y: '1999', t: 'Phố cổ Hội An và Thánh địa Mỹ Sơn được UNESCO công nhận Di sản văn hoá thế giới.', source: 'UNESCO', warning: 'Hội An và Mỹ Sơn thuộc Quảng Nam, không phải Da Nẵng sau sắp xếp hành chính.' },
      { y: '2018', t: 'Cầu Vàng – Bà Nà Hills khánh thành, trở thành biểu tượng du lịch mới.', source: 'Công ty Bà Nà Hills' }
    ],
    'dak-lak': [
      { y: '1904', t: 'Người Pháp lập tỉnh Đắk Lắk, mở đầu vùng đất cà phê Tây Nguyên.', source: 'Lịch sử địa phương' },
      { y: '1975', t: 'Chiến thắng Buôn Ma Thuột ngày 10/3, mở màn Chiến dịch Tây Nguyên.', source: 'Lịch sử Cách mạng' }
    ],
    'lao-cai': [
      { y: '1903', t: 'Người Pháp khám phá và lập khu nghỉ dưỡng Sa Pa trong sương.', source: 'Lịch sử địa phương' },
      { y: '1909', t: 'Thực dân Pháp đặt chân lên đỉnh Fansipan — nóc nhà Đông Dương.', source: 'Lịch sử địa phương' }
    ],
    'quang-nam': [
      { y: '1999', t: 'Phố cổ Hội An và Thánh địa Mỹ Sơn được UNESCO công nhận.', source: 'UNESCO' },
      { y: '2025', t: 'Sắp xếp lại đơn vị hành chính theo Nghị quyết 202/2025/QH15.', source: 'Nghị quyết Quốc hội', warning: 'Dữ liệu hành chính có thể thay đổi theo thời gian.' }
    ],
    'thua-thien-hue-demo': null
  };
  if (typeof window !== 'undefined' && window) { window.TIMELINES = TIMELINES; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = TIMELINES; }
})();
