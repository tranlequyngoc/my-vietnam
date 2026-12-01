/* ==========================================================================
   My VIETNAM — photo-spots.js
   VIETNAM PHOTO SPOT · Bản đồ thiên đường nhiếp ảnh.

   Mỗi thắng cảnh trong js/photos.js gắn thêm dữ liệu nhiếp ảnh:
   góc chụp, thời gian đẹp, hướng ánh sáng, concept phù hợp, thiết bị/tiêu cự
   và những điều cần lưu ý. Phân loại theo mùa / thời điểm / phong cách để lọc
   trong drawer "Vietnam Photo Spot".
   
   Lưu ý: thời gian là gợi ý tham khảo, cần kiểm chứng theo mùa và điều kiện
   thực tế.
   ========================================================================== */
(function () {
  'use strict';

  const CAT = {
    'di-san':     'Di sản',
    'thien-nhien':'Thiên nhiên',
    'checkin':    'Check-in',
    'am-thuc':    'Ẩm thực',
    'bien-dao':   'Biển đảo'
  };

  const SEASONS = { xu: 'Xuân', he: 'Hè', thu: 'Thu', dong: 'Đông' };

  const SPOTS = [
    /* ---------- MIỀN BẮC ---------- */
    {
      slug: 'vinh-ha-long', cat: 'bien-dao', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Đảo Tit Lop và đảo Soi Sim nhìn toàn cảnh vịnh; đáy tàu du thuyền chụp hệ đảo đá vôi.',
      gioDep: [
        { slot: 'Sáng', gio: '05:30 – 08:00', note: 'Sương phủ vịnh, ánh sáng mềm, ít du khách.' },
        { slot: 'Hoàng hôn', gio: '17:00 – 18:30', note: 'Ánh vàng x disputó trên mặt nước.' }
      ],
      huongSang: 'Nguồn sáng từ phía đông – chụp ngược sáng lúc chiều để tạo contour cho ngón đá vôi.',
      concept: ['Vintage áo dài', 'Du thuyền läss', 'Đảo đá vôi', 'Sương sớm'],
      thietBi: '16–35mm (tổng thể vịnh), 70–200mm (chụp ngón đá từ xa), lọc NDGradient cho bầu trời.',
      luuY: ['Mùa bão tháng 6–9 nên kiểm tra tin cảnh trước khiBooking tàu.', 'Đi sớm để tránh tràn khách đoàn.'],
      styles: ['thien-nhien', 'bien-dao', 'checkin']
    },
    {
      slug: 'hoan-kiem', cat: 'checkin', seasons: ['xu', 'he', 'thu', 'dong'],
      gocChup: 'Góc hồ phía Hàng Khay (cầu Thê Húc + Tháp Bút trong khung); cầu Thê Húc nhìn về phía đền Ngọc Sơn.',
      gioDep: [
        { slot: 'Sáng', gio: '06:00 – 08:00', note: 'Người tập thể dục, sương mọc, không khí rất Hà Nội.' },
        { slot: 'Tối', gio: '19:00 – 21:00', note: 'Cầu Thê Húc lên đèn, đỏ son nổi trên mặt nước.' }
      ],
      huongSang: 'Sáng: ánh sáng từ phía bắc mát mẻ. Tối: đèn điện làm chủ, dùng tốc độ chụp chậm hoặc chân máy.',
      concept: ['Đời thường Hà Nội', 'Cầu Thê Húc đèn', 'Áo dài hồ Gươm', 'Phố phường đêm'],
      thietBi: '35mm hoặc 50mm f/1.8 (chiều tối, profondeur ngắn), chân máy cho chụp đêm.',
      luuY: ['Phố đi bộ tối thứ Sáu–Chủ nhật.', 'Khu vực đông khách vào cuối tuần.'],
      styles: ['checkin', 'di-san', 'am-thuc']
    },
    {
      slug: 'hoang-thanh-thang-long', cat: 'di-san', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Cổng Đoan Môn nhìn thẳng về Cột cờ Hà Nội; hành lang khảo cổ 18 Hoàng Diệu.',
      gioDep: [
        { slot: 'Sáng', gio: '08:00 – 10:00', note: 'Vắng khách nhất, ánh sáng mềm.' },
        { slot: 'Chiều', gio: '16:00 – 17:00', note: 'Nắng xiên vàng trên tường son.' }
      ],
      huongSang: 'Nguồn sáng phía tây lúc chiều xiên lên tường son, tạo màu kiến trúc đẹp nhất.',
      concept: ['Kiến trúc cổ', 'Bia tiến sĩ', 'Áo dài ngũ thân', 'Hoàng cung Thăng Long'],
      thietBi: '24–70mm, lọc cực tròn để kiểm soát phản quang trên gạch và đá.',
      luuY: ['Đóng thứ Hai; kiểm tra giờ mở cửa trước khi đi.', 'Nơi thờ tuân, mặc trang phục lịch sự, kín vai.'],
      styles: ['di-san', 'checkin']
    },
    {
      slug: 'van-mieu', cat: 'di-san', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Sân bia tiến sĩ (82 bia đá); Khuê Văn Các nhìn từ sau bia.',
      gioDep: [
        { slot: 'Sáng', gio: '09:00 – 11:00', note: 'Ánh sáng dịu, ít khách nước ngoài buổi sáng.' },
        { slot: 'Chiều', gio: '16:00 – 17:00', note: 'Khuê Văn Các biểu tượng trên tờ 100.000đ.' }
      ],
      huongSang: 'Ánh sáng từ phía nam, nhẹ nhàng cả buổi sáng và chiều.',
      concept: ['Học trò xưa', 'Áo dài trắng', 'Sân bia tiến sĩ', 'Văn miếu cổ kính'],
      thietBi: '24–70mm, 50mm f/1.8 cho chi tiết khắc nhất trên bia đá.',
      luuY: ['Kín vai, quần dài quá gối khi vào khu vực chính.', 'Tránh chụp sử dụng flash trong khu vực thờ tuân.'],
      styles: ['di-san', 'van-hoa']
    },
    {
      slug: 'sa-pa', cat: 'checkin', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Th� ngắm thung lũng Mường Hoa từ dịch toán Sa Pa; bản Cát Cát với thác nước và cầu tre.',
      gioDep: [
        { slot: 'Sáng', gio: '06:30 – 08:30', note: 'Sương phủ thung lũng, बहुत ít khách.' },
        { slot: 'Chiều', gio: '15:30 – 17:00', note: 'Ánh nắng chiều trên ruộng bậc thang.' }
      ],
      huongSang: 'Ánh sáng từ phía đông-bắc, chiếu ngược vào thung lũng sáng sớm tạo lớp sương đẹp.',
      concept: ['Sương mù núi', 'Áo dài trên ruộng thang', 'Đời sống dân tộc', 'Cầu tre Mường Hoa'],
      thietBi: '16–35mm (phong cảnh rộng), chân máy cho chụp trong sương tối.',
      luuY: ['Thời tiết thay đổi nhanh, mang áo ấm dù mùa hè.', 'Sa Pa đông vào dịp lễ, đặt chỗ sớm.'],
      styles: ['thien-nhien', 'checkin', 'săn mây']
    },
    {
      slug: 'fansipan', cat: 'thien-nhien', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Đỉnh Fansipan nhìn từ cáp treo; toàn cảnh thung lounge Mường Hoa từ trên cao.',
      gioDep: [
        { slot: 'Sáng', gio: '07:00 – 09:00', note: 'Ít sương hơn buổi tối, ánh sáng trong lành.' },
        { slot: 'Chiều', gio: '15:00 – 16:30', note: 'Nắng nhẹ trên đỉnh.' }
      ],
      huongSang: 'Ánh sáng trên cao rõ nét, dễ bị trào sáng nếu chụp ngược mặt trời.',
      concept: ['Nóc nhà Đông Dương', 'Cáp treo trên mây', 'Cảnh đỉnh núi'],
      thietBi: '70–200mm (chụp đỉnh từ xa), lọc cực tròn cho bầu trời xanh.',
      luuY: ['Sương dày vào mùa mưa, có thể khổng kín toàn cảnh.', 'Đi sớm để tránh hàng cáp treo.'],
      styles: ['thien-nhien', 'săn mây']
    },
    {
      slug: 'ma-pi-leng', cat: 'checkin', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Điểm ngắm toàn cảnh đèo Mã Pí Lèng nhìn xuống hẻm vực sông Nho Quế.',
      gioDep: [
        { slot: 'Sáng', gio: '06:30 – 08:30', note: 'Sương trên vùng cao, ít xe cộ.' },
        { slot: 'Chiều', gio: '15:00 – 17:00', note: 'Ánh nắng chiều lên hẻm vực.' }
      ],
      huongSang: 'Ánh sáng từ phía đông chiếu vào hẻm vực sáng sớm; chiều nắng xiên tạo bóng tief.',
      concept: ['Đèo cao nguyên', 'Sông Nho Quế xanh ngọc', 'Tứ đại đỉnh đèo'],
      thietBi: '16–35mm, chân máy nếu chụp trong sương tối.',
      luuY: ['Đường đèo dốc, nhiều khúc cua gấp.', 'Vùng biên giới, mang giấy tờ tùy thân.'],
      styles: ['thien-nhien', 'checkin', 'săn mây']
    },
    {
      slug: 'lung-cu', cat: 'di-san', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Cột cờ Lũng Cú trên đỉnh núi Rồng, chụp từ dưới lên tạo cảm giác cao ngất.',
      gioDep: [
        { slot: 'Sáng', gio: '07:00 – 09:00', note: 'Ánh sáng mới b착, không khí trong lành.' },
        { slot: 'Chiều', gio: '15:00 – 17:00', note: 'Nắng vàng cuối ngày trên cột cờ.' }
      ],
      huongSang: 'Nguồn sáng phía tây lúc chiều tô vàng cột cờ.',
      concept: ['Cực Bắc Tổ quốc', 'Cột cờ núi Rồng', 'Vùng cao originale'],
      thietBi: '24–70mm, 70–200mm (chụp cột cờ từ xa).',
      luuY: ['Điểm cực Bắc, thời tiết lạnh và gió mạnh.', 'Mang áo khoác dày.'],
      styles: ['di-san', 'thien-nhien']
    },
    {
      slug: 'thac-ban-gioc', cat: 'thien-nhien', seasons: ['he', 'thu'],
      gocChup: 'Thác Bản Giốc nhìn từ phía Việt Nam; cầu Thumbnail ngay dưới thác.',
      gioDep: [
        { slot: 'Sáng', gio: '08:00 – 11:00', note: 'Nước nhiều, sương mù nhẹ trên thác.' },
        { slot: 'Chiều', gio: '14:00 – 16:00', note: 'Nắng chiếu trực tiếp vào thác tạo cầu vồng.' }
      ],
      huongSang: 'Ánh sáng phía nam-phía bắc tùy mùa, chụp ngược sáng có thể tạo cầu vồng tự nhiên.',
      concept: ['Thác nước hùng vĩ', 'Biên giới Việt-Trung', 'Cầu vồng trên thác'],
      thietBi: '16–35mm, lọc ND để làm mịn dòng nước, bao da cho защи đề sương.',
      luuY: ['Mùa nước tháng 6–9 thác đẹp nhất.', 'Sát biên giới, đi theo hướng dẫn địa phương.'],
      styles: ['thien-nhien', 'di-san']
    },
    {
      slug: 'trang-an', cat: 'di-san', seasons: ['xu', 'he', 'thu'],
      gocChup: 'Thuyền nhỏ len lizi qua hang động; thác nước từ trên cao nhìn toàn cảnh Tràng An.',
      gioDep: [
        { slot: 'Sáng', gio: '07:30 – 10:00', note: 'Nước-surface yên, ít khách trên thuyền.' },
        { slot: 'Chiều', gio: '15:00 – 17:00', note: 'Ánh nắng chiều trên thung lũng.' }
      ],
      huongSang: 'Ánh sáng từ phía đông-bắc, tránh chụp trưa nắng gắt trên mặt nước.',
      concept: ['Di sản kép UNESCO', 'Thuyền nhỏ qua hang', 'Núi đá vôi cùng sông ngầm'],
      thietBi: '16–35mm, lọc cực tròn để loại bỏ phản quang mặt nước.',
      luuY: ['Đặt vé và thuê thuyền ở cổng chính.', 'Tránh giờ trưa nóng bức trong mùa hè.'],
      styles: ['di-san', 'thien-nhien', 'checkin']
    },
    {
      slug: 'chua-bai-dinh', cat: 'di-san', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Hành lang La Hán dài nhất châu Á; tháp Phước Duyên từ dưới lên.',
      gioDep: [
        { slot: 'Sáng', gio: '07:00 – 09:00', note: 'Ánh sáng mềm, ít khách đoàn.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh vàng trên mái ngói.' }
      ],
      huongSang: 'Ánh sáng phía tây lúc chiều lên mái ngói và hành lang.',
      concept: ['Chùa lớn nhất Việt Nam', 'Hành lang La Hán', 'Phật giáo cổ kính'],
      thietBi: '16–35mm (kiến trúc lớn), 50mm f/1.8 (chi tiết phật tu).',
      luuY: ['Kín vai, quần dài khi vào chùa.', 'Đông khách vào dịp lễ,Tết.'],
      styles: ['di-san', 'van-hoa']
    },
    {
      slug: 'ho-ba-be', cat: 'thien-nhien', seasons: ['he', 'thu'],
      gocChup: 'Hồ Ba Bể nhìn từ đỉnh khu vườn quốc gia; hang Puông từ trên cao.',
      gioDep: [
        { slot: 'Sáng', gio: '07:00 – 09:00', note: 'Mặt hồ như gương, không khí mát.' },
        { slot: 'Chiều', gio: '15:00 – 17:00', note: 'Ánh nắng lên rừng quanh hồ.' }
      ],
      huongSang: 'Ánh sáng từ phía đông chiếu vào mặt hồ sáng sớm.',
      concept: ['Hồ nước ngọt lớn nhất', 'Rừng nguyên sơ', 'Thuyền nhỏ trên hồ'],
      thietBi: '16–35mm, lọc cực tròn cho mặt nước và lá cây.',
      luuY: ['Khu vực vườn quốc gia, tuân thủ quy định bảo vệ môi trường.', 'Đi sớm để tránh mưa chiều mùa hè.'],
      styles: ['thien-nhien', 'chữa lành']
    },
    {
      slug: 'mua-cang-chai', cat: 'checkin', seasons: ['thu'],
      gocChup: 'Điểm ngắm toàn cảnh ruộng bậc thang Mù Cang Chải từ trên cao.',
      gioDep: [
        { slot: 'Sáng', gio: '06:30 – 08:30', note: 'Sương phủ mâm xôi vàng.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh vàng chín trên ruộng tháng 9–10.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm tạo lớp sương đẹp trên ruộng.',
      concept: ['Ruộng bậc thang vàng', 'Mùa lúa chín', 'Đồi mâm xôi'],
      thietBi: '16–35mm, 70–200mm chi tiết ruộng.',
      luuY: ['Đẹp nhất tháng 9–10 khi lúa chín.', 'Đường lên núi khá khó đi.'],
      styles: ['thien-nhien', 'checkin', 'săn mây']
    },
    {
      slug: 'cat-ba', cat: 'bien-dao', seasons: ['xu', 'he', 'thu'],
      gocChup: 'Đỉnh núi國家 vườn quốc gia Cát Bà nhìn toàn cảnh vịnh Lan Hạ.',
      gioDep: [
        { slot: 'Sáng', gio: '06:30 – 08:30', note: 'Sương trên biển, ít khách.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh vàng trên bãi biển.' }
      ],
      huongSang: 'Ánh sáng phía đông sáng sớm chiếu vào vịnh.',
      concept: ['Đảo đá vôi lớn nhất', 'Vịnh Lan Hạ', 'Bãi biển xanh'],
      thietBi: '16–35mm, 70–200mm.',
      luuY: ['Mùa bão tháng 7–9.', 'Đi sớm để tránh tràn khách.'],
      styles: ['bien-dao', 'thien-nhien', 'checkin']
    },
    {
      slug: 'den-hung', cat: 'di-san', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Đền Hùng từ cổng đường l reasoned dẫn vào; quầy cây cổ xanh.',
      gioDep: [
        { slot: 'Sáng', gio: '07:30 – 09:30', note: 'Ánh sáng chếch qua hàng cây.' },
        { slot: 'Chiều', gio: '15:30 – 17:00', note: 'Nắng nhẹ trên fu đình.' }
      ],
      huongSang: 'Ánh sáng từ phía đông-bắc sáng sớm.',
      concept: ['Đất Tổ Hùng Vương', 'Đền Hùng cổ kính', 'Khởi nguồn dân tộc'],
      thietBi: '24–70mm, 35mm cho không gian rộng.',
      luuY: ['Kín vai khi vào khu vực thờ tuân.', 'Lễ hội tháng 3 đông khách nhất.'],
      styles: ['di-san', 'van-hoa']
    },
    {
      slug: 'dien-bien-phu', cat: 'di-san', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Đồi A1 và hầm Đờ Cát từ dưới lên; hệ thống di tích chiến trường.',
      gioDep: [
        { slot: 'Sáng', gio: '07:30 – 09:30', note: 'Ánh sáng sáng sớm trên di tích.' },
        { slot: 'Chiều', gio: '15:30 – 17:00', note: 'Nắng chiều trên đồi A1.' }
      ],
      huongSang: 'Ánh sáng phía tây lúc chiều tô màu di tích.',
      concept: ['Chiến trường lịch sử', 'Đồi A1', 'Chiến thắng Điện Biên Phủ'],
      thietBi: '24–70mm, 50mm f/1.8.',
      luuY: ['Nên đi cùng thuyết minh để hiểu bối cảnh.', 'Mùa mưa tháng 6–8 có sạt lở trên đèo.'],
      styles: ['di-san', 'lich-su']
    },
    /* ---------- MIỀN TRUNG ---------- */
    {
      slug: 'dai-noi-hue', cat: 'di-san', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Cổng Ngọ Môn nhìn về phía phía trong; điện Thái Hoà từ dưới lên.',
      gioDep: [
        { slot: 'Sáng', gio: '08:00 – 10:00', note: 'Mở cửa từ sớm, đi trước đoàn khách.' },
        { slot: 'Chiều', gio: '16:00 – 17:00', note: 'Nắng chiều xiên lên tường son.' }
      ],
      huongSang: 'Ánh sáng phía tây lúc chiều lên tường son và Ngọ Môn.',
      concept: ['Kinh thành Nguyễn', 'Áo dài cung đình', 'Ngọ Môn', 'Điện Thái Hoà'],
      thietBi: '24–70mm, 85mm f/1.8 (chi tiết kiến trúc), chân máy chụp trong cung điện.',
      luuY: ['Kín vai khi vào khu vực có庙.', 'Tháng 10–12 có mưa, mang áo mưa.'],
      styles: ['di-san', 'van-hoa', 'am-thuc']
    },
    {
      slug: 'chua-thien-mu', cat: 'di-san', seasons: ['xu', 'he', 'thu'],
      gocChup: 'Tháp Phước Duyên 7 tầng từ bờ sông Hương; chùa từ trên cầu.',
      gioDep: [
        { slot: 'Sáng', gio: '06:30 – 08:30', note: 'Sương trên sông, ánh sáng mềm.' },
        { slot: 'Hoàng hôn', gio: '17:00 – 18:30', note: 'Ánh vàng phản chiếu trên sông Hương.' }
      ],
      huongSang: 'Ánh sáng phía đông sáng sớm chiếu vào tháp và mặt sông.',
      concept: ['Chùa bên sông Hương', 'Tháp Phước Duyên', 'Áo dài trên cầu', 'Sông Hương hoàng hôn'],
      thietBi: '16–35mm, 70–200mm chụp tháp từ bờ sông.',
      luuY: ['Kín vai khi vào chùa.', 'Giữ trật tự yên tĩnh trong khu chùa.'],
      styles: ['di-san', 'van-hoa', 'checkin']
    },
    {
      slug: 'pho-co-hoi-an', cat: 'di-san', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Phố đèn lồng (Chùa Cầu – phố Nguyễn Thái Học); tường vàng; bờ sông Hoài từ cầu.',
      gioDep: [
        { slot: 'Sáng', gio: '06:00 – 08:00', note: 'Vắng khách, ánh sáng 7–9h là giờ vàng chụp.' },
        { slot: 'Hoàng hôn', gio: '17:30 – 19:00', note: 'Ánh vàng trước hoàng hôn, đèn lồng bật.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm; chiều nắng vàng trên phố.',
      concept: ['Vintage, áo dài', 'Phố đèn lồng', 'Tường vàng', 'Đời thường phố cổ'],
      thietBi: '35mm hoặc 50mm f/1.8, chân máy chụp đêm, lọc cực tròn.',
      luuY: ['Thời gian là gợi ý tham khảo, cần kiểm chứng theo mùa và điều kiện thực tế.', 'Phố đi bộ tối, đông khách vào cuối tuần.'],
      styles: ['di-san', 'checkin', 'van-hoa']
    },
    {
      slug: 'my-son', cat: 'di-san', seasons: ['xu', 'thu'],
      gocChup: 'Tháp Chăm từ trên cao nhìn toàn cảnh thung lũng kín.',
      gioDep: [
        { slot: 'Sáng', gio: '06:30 – 09:00', note: 'Ánh sáng mềm trên tháp cổ.' },
        { slot: 'Chiều', gio: '15:00 – 17:00', note: 'Nắng chiều trên tháp Chăm.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Tháp Chăm thế kỷ IV–XIII', 'Di sản văn hóa Champa', 'Thung lũng kín'],
      thietBi: '16–35mm, 70–200mm.',
      luuY: ['Khu di tích bảo tồn, không leo lên tháp.', 'Mùa mưa tháng 9–12.'],
      styles: ['di-san', 'van-hoa']
    },
    {
      slug: 'cau-vang', cat: 'checkin', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Cầu Vàng trên mây (Bà Nà Hills) nhìn từ dưới lên; cây cầu và tay đá.',
      gioDep: [
        { slot: 'Sáng', gio: '07:00 – 09:00', note: 'Sương trên núi, ít khách.' },
        { slot: 'Chiều', gio: '15:00 – 17:00', note: 'Ánh nắng trên cây cầu.' }
      ],
      huongSang: 'Ánh sáng từ phía đông-bắc sáng sớm.',
      concept: ['Cầu trên mây', 'Tay đá nâng cầu', 'Bà Nà Hills'],
      thietBi: '16–35mm, 70–200mm.',
      luuY: ['Sương dày có thể khổng kín cây cầu.', 'Đặt vé và đi sớm để tránh hàng.'],
      styles: ['checkin', 'thien-nhien']
    },
    {
      slug: 'vinh-nha-trang', cat: 'bien-dao', seasons: ['xu', 'he', 'thu'],
      gocChup: 'Bãi biển Nha Trang từ trên cao; Hòn Mun nhìn từ bờ.',
      gioDep: [
        { slot: 'Sáng', gio: '06:00 – 08:00', note: 'Biển yên, ít khách.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh vàng trên bãi biển.' }
      ],
      huongSang: 'Ánh sáng phía đông sáng sớm chiếu vào bãi biển.',
      concept: ['Vịnh đẹp thế giới', 'Lặn ngắm san hô', 'Bãi biển xanh'],
      thietBi: '16–35mm, lọc cực tròn cho mặt nước.',
      luuY: ['Mùa bão tháng 10–12.', 'Đi sớm để tránh nắng gắt.'],
      styles: ['bien-dao', 'thien-nhien', 'checkin']
    },
    {
      slug: 'ghenh-da-dia', cat: 'checkin', seasons: ['xu', 'he', 'thu'],
      gocChup: 'Khối đá bazan hình tổ ong bên biển xanh; góc chụp từ trên cao.',
      gioDep: [
        { slot: 'Sáng', gio: '07:00 – 09:00', note: 'Ánh sáng trên đá bazan.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh vàng trên biển.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Đá bazan tổ ong', 'Biển Phú Yên', 'Góc check-in độc đáo'],
      thietBi: '16–35mm, lọc cực tròn.',
      luuY: ['Điểm check-in mới, cơ sở hạ tầng hạn chế.', 'Thời tiết biển thay đổi nhanh.'],
      styles: ['bien-dao', 'thien-nhien', 'checkin']
    },
    {
      slug: 'eo-gio', cat: 'bien-dao', seasons: ['xu', 'he', 'thu'],
      gocChup: 'Vòng cung đá và bãi biển nước xanh ngọc từ trên cao.',
      gioDep: [
        { slot: 'Sáng', gio: '06:30 – 08:30', note: 'Biển yên, sương mát.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh vàng trên bãi biển.' }
      ],
      huongSang: 'Ánh sáng phía đông sáng sớm.',
      concept: ['Vòng cung đá', 'Biển xanh ngọc', 'Quy Nhơn'],
      thietBi: '16–35mm, lọc cực tròn.',
      luuY: ['Đường đi hơi vắng, chuẩn bị thực phẩm.', 'Mùa bão tháng 10–12.'],
      styles: ['bien-dao', 'thien-nhien', 'checkin']
    },
    {
      slug: 'phong-nha', cat: 'thien-nhien', seasons: ['xu', 'he', 'thu'],
      gocChup: 'Hệ hang động từ trên cao; hang Thiên Đường từ cửa hang.',
      gioDep: [
        { slot: 'Sáng', gio: '07:30 – 10:00', note: 'Ánh sáng vào hang sáng sớm.' },
        { slot: 'Chiều', gio: '15:00 – 17:00', note: 'Ánh nắng trên rừng quanh hang.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Hang động lớn nhất hành tinh', 'Phong Nha – Kẻ Bàng', 'Sơn Đoòng'],
      thietBi: 'Chân máy, 16–35mm cho trong hang tối.',
      luuY: ['Đặt vé và thuê dẫn dắt trước.', 'Trong hang tối, cần đèn hoặc chân máy.'],
      styles: ['thien-nhien', 'di-san']
    },
    {
      slug: 'bien-ho', cat: 'thien-nhien', seasons: ['he', 'thu'],
      gocChup: 'Biển Hồ (Hồ Tơ Nưng) từ trên cao – "đôi mắt Pleiku".',
      gioDep: [
        { slot: 'Sáng', gio: '07:00 – 09:00', note: 'Mặt hồ trong xanh, sương mát.' },
        { slot: 'Chiều', gio: '15:00 – 17:00', note: 'Ánh nắng lên mặt hồ.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm chiếu vào mặt hồ.',
      concept: ['Miệng núi lửa ngập nước', 'Đôi mắt Pleiku', 'Hồ trong xanh'],
      thietBi: '16–35mm, lọc cực tròn.',
      luuY: ['Khu cao nguyên, lạnh vào buổi tối.', 'Thời tiết đổi nhanh.'],
      styles: ['thien-nhien', 'chữa lành']
    },
    {
      slug: 'da-lat', cat: 'checkin', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Hồ Xuân Hương từ trên cao; làng hoa và đèo Prenn.',
      gioDep: [
        { slot: 'Sáng', gio: '06:00 – 08:00', note: 'Sương sớm, không khí mát lạnh.' },
        { slot: 'Chiều', gio: '15:00 – 17:00', note: 'Nắng nhẹ trên thành phố.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Thành phố ngàn hoa', 'Sương sớm', 'Áo dài trên đèo', 'Hồ Xuân Hương'],
      thietBi: '35mm hoặc 50mm f/1.8, chân máy cho sương tối.',
      luuY: ['Lạnh vào buổi sáng và tối, mang áo ấm.', 'Đông vào cuối tuần và dịp lễ.'],
      styles: ['checkin', 'thien-nhien', 'chữa lành']
    },
    {
      slug: 'mui-ne', cat: 'bien-dao', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Đồi cát đỏ–trắng từ trên cao; làng chài nước mắm.',
      gioDep: [
        { slot: 'Sáng', gio: '06:00 – 08:00', note: 'Cát trắng trong nắng sớm.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh vàng trên đồi cát.' }
      ],
      huongSang: 'Ánh sáng phía đông sáng sớm chiếu vào đồi cát.',
      concept: ['Đồi cát đỏ trắng', 'Làng chài Mũi Né', 'Nước mắm'],
      thietBi: '16–35mm, lọc cực tròn cho cát và biển.',
      luuY: ['Nắng gắt vào trưa, mang kem chống nắng.', 'Thiết bị dễ bị cát, bảo quản kĩ.'],
      styles: ['bien-dao', 'thien-nhien', 'checkin']
    },
    {
      slug: 'nha-tho-go-kon-tum', cat: 'di-san', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Nhà thờ gỗ nguyên khối 1913 từ dưới lên.',
      gioDep: [
        { slot: 'Sáng', gio: '08:00 – 10:00', note: 'Ánh sáng sáng sớm trên gỗ.' },
        { slot: 'Chiều', gio: '15:30 – 17:00', note: 'Nắng chiều lên nhà thờ.' }
      ],
      huongSang: 'Ánh sáng phía tây lúc chiều.',
      concept: ['Nhà thờ gỗ không đinh', 'Kon Tum', 'Kiến trúc 독特'],
      thietBi: '24–70mm, 35mm cho không gian trong nhà.',
      luuY: ['Kín vai khi vào nhà thờ.', 'Giữ trật tự yên tĩnh.'],
      styles: ['di-san', 'van-hoa']
    },
    {
      slug: 'sam-son', cat: 'bien-dao', seasons: ['xu', 'he', 'thu'],
      gocChup: 'Bãi biển Sầm Sơn từ trên cao; chợ hải sản.',
      gioDep: [
        { slot: 'Sáng', gio: '06:00 – 08:00', note: 'Biển yên, ít khách.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh vàng trên bãi biển.' }
      ],
      huongSang: 'Ánh sáng phía đông sáng sớm.',
      concept: ['Bãi biển thanh hóa', 'Hải sản tươi', 'Biển Đông'],
      thietBi: '16–35mm, lọc cực tròn.',
      luuY: ['Đông vào cuối tuần.', 'Thời tiết biển thay đổi nhanh.'],
      styles: ['bien-dao', 'am-thuc', 'checkin']
    },
    {
      slug: 'buon-don', cat: 'thien-nhien', seasons: ['xu', 'he', 'thu'],
      gocChup: 'Cầu treo dài nhất Việt Nam; hồ Lắk từ trên cao.',
      gioDep: [
        { slot: 'Sáng', gio: '07:00 – 09:00', note: 'Sương trên hồ, ít khách.' },
        { slot: 'Chiều', gio: '15:30 – 17:00', note: 'Ánh nắng trên hồ.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Cầu treo dài nhất', 'Hồ nước ngọt lớn Tây Nguyên', 'Buôn Đôn'],
      thietBi: '16–35mm, lọc cực tròn.',
      luuY: ['Khu vực Tây Nguyên, chuẩn bị thuốc muỗi.', 'Mùa mưa tháng 5–10.'],
      styles: ['thien-nhien', 'checkin', 'chữa lành']
    },
    {
      slug: 'thac-datanla', cat: 'thien-nhien', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Thác Datanla từ trên cao; máng trượt xuyên rừng.',
      gioDep: [
        { slot: 'Sáng', gio: '07:30 – 09:30', note: 'Ánh sáng trên rừng thông.' },
        { slot: 'Chiều', gio: '15:00 – 16:30', note: 'Nắng nhẹ trên thác.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Thác nhiều tầng', 'Rừng thông Đà Lạt', 'Máng trượt'],
      thietBi: '16–35mm, lọc ND cho dòng nước.',
      luuY: ['Khu du lịch, có phí vào cổng.', 'Thời tiết đổi nhanh trên cao nguyên.'],
      styles: ['thien-nhien', 'checkin']
    },
    /* ---------- MIỀN NAM ---------- */
    {
      slug: 'tp-hcm-skyline', cat: 'checkin', seasons: ['xu', 'he', 'thu', 'dong'],
      gocChup: 'Thành phố Hồ Chí Minh từ cao tầng (Bitexco, Landmark 81); phố đi bộ Nguyễn Huệ.',
      gioDep: [
        { slot: 'Tối', gio: '19:00 – 21:00', note: 'Đèn thành phố bật, không ngủ.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh nắng chiều trên đô thị.' }
      ],
      huongSang: 'Ánh sáng phía tây lúc chiều lên tòa nhà.',
      concept: ['Sài Gòn không ngủ', 'Khu đô thị hiện đại', 'Đèn thành phố đêm'],
      thietBi: '24–70mm, 70–200mm, chân máy chụp đêm.',
      luuY: ['Đông khách vào cuối tuần.', 'Giao thông.công thị đông đúc.'],
      styles: ['checkin', 'thành phố', 'đô thị']
    },
    {
      slug: 'dinh-doc-lap', cat: 'di-san', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Dinh Độc Lập từ cổng chính; hệ thống kiến trúc thập niên 60.',
      gioDep: [
        { slot: 'Sáng', gio: '07:30 – 09:30', note: 'Ánh sáng sáng sớm trên dinh.' },
        { slot: 'Chiều', gio: '15:30 – 17:00', note: 'Nắng chiều trên dinh.' }
      ],
      huongSang: 'Ánh sáng phía tây lúc chiều.',
      concept: ['Di tích lịch sử đặc biệt', 'Kết thúc chiến tranh 1975', 'Dinh Độc Lập'],
      thietBi: '24–70mm, 50mm f/1.8.',
      luuY: ['Khu di tích, tuân thủ quy định visitas.', 'Tháng 4–5 có mưa.'],
      styles: ['di-san', 'lich-su']
    },
    {
      slug: 'nha-tho-duc-ba', cat: 'di-san', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Nhà thờ Đức Bà từ phố Đồng Khởi; hai tháp chuông.',
      gioDep: [
        { slot: 'Sáng', gio: '08:00 – 10:00', note: 'Ánh sáng sáng sớm trên gạch đỏ.' },
        { slot: 'Chiều', gio: '15:30 – 17:00', note: 'Nắng chiều lên nhà thờ.' }
      ],
      huongSang: 'Ánh sáng phía tây lúc chiều.',
      concept: ['Nhà thờ gạch đỏ Pháp cổ', 'Trung tâm Sài Gòn', 'Hai tháp chuông'],
      thietBi: '24–70mm, 35mm cho kiến trúc.',
      luuY: ['Kín vai khi vào nhà thờ.', 'Giữ trật tự yên tĩnh.'],
      styles: ['di-san', 'van-hoa']
    },
    {
      slug: 'cho-ben-thanh', cat: 'am-thuc', seasons: ['xu', 'he', 'thu', 'dong'],
      gocChup: 'Chợ Bến Thành từ cổng vào; khu ăn vặt bên trong.',
      gioDep: [
        { slot: 'Sáng', gio: '06:00 – 08:00', note: 'Chợ mới mở, ít khách.' },
        { slot: 'Tối', gio: '19:00 – 21:00', note: 'Đèn chợ bật, không khí ăn uống.' }
      ],
      huongSang: 'Ánh sáng bên trong chợ kín, cần đèn hoặc chân máy.',
      concept: ['Biểu tượng Sài Gòn', 'Thiên đường ăn vặt', 'Quà mang về'],
      thietBi: '35mm hoặc 50mm f/1.8 cho trong chợ tối.',
      luuY: ['Hỏi giá trước khi mua.', 'Đông khách vào cuối tuần.'],
      styles: ['am-thuc', 'checkin', 'thành phố']
    },
    {
      slug: 'cu-chi', cat: 'di-san', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Cửa vào địa đạo từ trên cao; hệ thống hầm dưới lòng đất.',
      gioDep: [
        { slot: 'Sáng', gio: '07:30 – 09:30', note: 'Ánh sáng sáng sớm trên rừng.' },
        { slot: 'Chiều', gio: '15:00 – 16:30', note: 'Nắng nhẹ trên khu di tích.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Địa đạo 250 km', 'Chiến khu Củ Chi', 'Lịch sử chiến tranh'],
      thietBi: '16–35mm, chân máy cho trong hầm tối.',
      luuY: ['Đặt vé và dẫn dắt trước.', 'Trong hầm tối và hẹp.'],
      styles: ['di-san', 'lich-su']
    },
    {
      slug: 'con-dao', cat: 'bien-dao', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Bãi Đầm Trầu từ trên cao; nhà tù Côn Đảo.',
      gioDep: [
        { slot: 'Sáng', gio: '06:00 – 08:00', note: 'Biển yên, sương mát.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh vàng trên bãi biển.' }
      ],
      huongSang: 'Ánh sáng phía đông sáng sớm.',
      concept: ['Vườn quốc gia biển', 'Nhà tù Côn Đảo', 'Bãi Đầm Trầu'],
      thietBi: '16–35mm, lọc cực tròn.',
      luuY: ['Đảo xa, chuẩn bị thực phẩm và thuốc.', 'Mùa bão tháng 10–12.'],
      styles: ['bien-dao', 'thien-nhien', 'checkin']
    },
    {
      slug: 'vung-tau-chua', cat: 'checkin', seasons: ['xu', 'he', 'thu'],
      gocChup: 'Tượng Chúa Kitô Vua từ dưới lên; toàn cảnh biển từ núi Nhỏ.',
      gioDep: [
        { slot: 'Sáng', gio: '06:30 – 08:30', note: 'Ánh sáng sáng sớm trên tượng.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh vàng trên biển.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Tượng Chúa dang tay', 'Vũng Tàu', 'Toàn cảnh biển'],
      thietBi: '16–35mm, 70–200mm.',
      luuY: ['Núi Nhỏ khá cao, chuẩn bị sức khỏe.', 'Đông vào cuối tuần.'],
      styles: ['checkin', 'bien-dao']
    },
    {
      slug: 'ben-ninh-kieu', cat: 'checkin', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Bến Ninh Kiều từ trên cầu; hoàng hôn trên sông Hậu.',
      gioDep: [
        { slot: 'Sáng', gio: '06:00 – 08:00', note: 'Sông Hậu yên, ít khách.' },
        { slot: 'Hoàng hôn', gio: '17:00 – 18:30', note: 'Hoàng hôn đẹp nhất trên sông.' }
      ],
      huongSang: 'Ánh sáng phía tây lúc chiều lên mặt sông.',
      concept: ['Bến phà cổ', 'Hoàng hôn sông Hậu', 'Cần Thơ'],
      thietBi: '16–35mm, 50mm f/1.8.',
      luuY: ['Thời gian là gợi ý tham khảo, kiểm chứng theo mùa.', 'Đông vào cuối tuần.'],
      styles: ['checkin', 'bien-dao', 'am-thuc']
    },
    {
      slug: 'cho-noi-cai-rang', cat: 'am-thuc', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Chợ nổi Cái Răng từ trên cao; ăn hủ tiếu trên ghe.',
      gioDep: [
        { slot: 'Sáng', gio: '05:00 – 07:00', note: 'Chợ họp từ 5 giờ sáng, ít khách du lịch.' },
        { slot: 'Chiều', gio: '15:00 – 16:30', note: 'Ánh nắng lên sông.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Chợ nổi cách mạng', 'Hủ tiếu trên ghe', 'Sông Hậu'],
      thietBi: '16–35mm, 70–200mm chụp từ trên cao.',
      luuY: ['Đi rất sớm (4–5 giờ sáng).', 'Đặt thuê thuyền trước.'],
      styles: ['am-thuc', 'checkin', 'bien-dao']
    },
    {
      slug: 'nui-ba-den', cat: 'thien-nhien', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Núi Bà Đen từ dưới lên; hệ thống cáp treo hiện đại.',
      gioDep: [
        { slot: 'Sáng', gio: '07:00 – 09:00', note: 'Ánh sáng sáng sớm trên núi.' },
        { slot: 'Chiều', gio: '15:30 – 17:00', note: 'Nắng chiều lên núi.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Nóc nhà Nam Bộ', 'Cáp treo hiện đại', 'Tây Ninh'],
      thietBi: '16–35mm, 70–200mm.',
      luuY: ['Núi cao, lạnh vào buổi tối.', 'Đi sớm để tránh hàng cáp treo.'],
      styles: ['thien-nhien', 'checkin']
    },
    {
      slug: 'mui-ca-mau', cat: 'bien-dao', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Mốc toạ độ quốc gia từ dưới lên; rừng U Minh.',
      gioDep: [
        { slot: 'Sáng', gio: '06:00 – 08:00', note: 'Ánh sáng đầu tiên của Tổ quốc.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh vàng trên mũi Cà Mau.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Điểm cực Nam', 'Mốc toạ độ quốc gia', 'Rừng U Minh'],
      thietBi: '16–35mm, 70–200mm.',
      luuY: ['Đất cực Nam, chuẩn bị thực phẩm.', 'Thời tiết biển thay đổi nhanh.'],
      styles: ['bien-dao', 'thien-nhien', 'checkin']
    },
    {
      slug: 'phu-quoc', cat: 'bien-dao', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Bãi Sao từ trên cao; cáp treo Hòn Thơm.',
      gioDep: [
        { slot: 'Sáng', gio: '06:00 – 08:00', note: 'Bãi Sao yên, cát trắng.' },
        { slot: 'Chiều', gio: '16:00 – 17:30', note: 'Ánh vàng trên biển.' }
      ],
      huongSang: 'Ánh sáng phía đông sáng sớm.',
      concept: ['Đảo lớn nhất Việt Nam', 'Bãi Sao', 'Cáp treo Hòn Thơm'],
      thietBi: '16–35mm, lọc cực tròn.',
      luuY: ['Mùa mưa tháng 10–12.', 'Đặt vé cáp treo trước.'],
      styles: ['bien-dao', 'thien-nhien', 'checkin']
    },
    {
      slug: 'tra-su', cat: 'thien-nhien', seasons: ['he', 'thu'],
      gocChup: 'Rừng tràm ngập nước từ trên cao; thuyền nhỏ len bèo.',
      gioDep: [
        { slot: 'Sáng', gio: '06:30 – 08:30', note: 'Sương trên rừng tràm, ít khách.' },
        { slot: 'Chiều', gio: '15:00 – 17:00', note: 'Ánh nắng lên mặt nước.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Rừng tràm ngập nước', 'Thuyền nhỏ len bèo', 'Châu Đốc'],
      thietBi: '16–35mm, lọc cực tròn.',
      luuY: ['Mùa nước nổi tháng 9–11 đẹp nhất.', 'Đi sớm để tránh nắng gắt.'],
      styles: ['thien-nhien', 'chữa lành']
    },
    {
      slug: 'tram-chim', cat: 'thien-nhien', seasons: ['thu', 'dong'],
      gocChup: 'Vườn quốc gia Tràm Chim từ trên cao; chim sếu mùa nước nổi.',
      gioDep: [
        { slot: 'Sáng', gio: '06:30 – 08:30', note: 'Chim sếu bay, sương mát.' },
        { slot: 'Chiều', gio: '15:30 – 17:00', note: 'Ánh nắng trên đồng cỏ.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Đồng Tháp Mười thu nhỏ', 'Chim sếu mùa nước nổi', 'Tràm Chim'],
      thietBi: '70–200mm (chim), 16–35mm (phong cảnh).',
      luuY: ['Mùa nước nổi tháng 9–11.', 'Tuân thủ quy định vườn quốc gia.'],
      styles: ['thien-nhien', 'chữa lành']
    },
    {
      slug: 'cat-tien', cat: 'thien-nhien', seasons: ['xu', 'thu', 'dong'],
      gocChup: 'Rừng mưa nhiệt đới từ trên cao; Bàu Sấu.',
      gioDep: [
        { slot: 'Sáng', gio: '07:00 – 09:00', note: 'Sương trên rừng, ít khách.' },
        { slot: 'Chiều', gio: '15:00 – 17:00', note: 'Ánh nắng lên rừng.' }
      ],
      huongSang: 'Ánh sáng phía đông-bắc sáng sớm.',
      concept: ['Rừng mưa nhiệt đới', 'Vườn quốc gia Cát Tiên', 'Bàu Sấu'],
      thietBi: '16–35mm, 70–200mm.',
      luuY: ['Khu rừng, chuẩn bị thuốc muỗi.', 'Mùa mưa tháng 5–10.'],
      styles: ['thien-nhien', 'chữa lành']
    }
  ];

  const byslug = {};
  SPOTS.forEach((s) => { byslug[s.slug] = s; });

  /* --- chỉ mục --- */
  const bySeason = {};
  Object.keys(SEASONS).forEach((k) => { bySeason[k] = SPOTS.filter((s) => s.seasons.indexOf(k) >= 0); });

  const byStyle = {};
  SPOTS.forEach((s) => { (s.styles || []).forEach((st) => { (byStyle[st] = byStyle[st] || []).push(s); }); });

  const byTime = {};
  SPOTS.forEach((s) => {
    (s.gioDep || []).forEach((g) => {
      const key = g.slot === 'Hoàng hôn' ? 'hoang-hon' : g.slot === 'Tối' ? 'toi' : (g.slot === 'Sáng' ? 'sang' : 'chieu');
      (byTime[key] = byTime[key] || []).push(s);
    });
  });

  function fmtTime(slot) {
    const d = {};
    d.slot = slot.slot;
    d.gio = slot.gio;
    d.note = slot.note || '';
    return d;
  }

  window.PhotoSpots = {
    SPOTS, byslug,
    count: () => SPOTS.length,
    find(slug) { return byslug[slug] || null; },
    all() { return SPOTS.slice(); },
    bySeason(k) { return (bySeason[k] || []).slice(); },
    byStyle(k) { return (byStyle[k] || []).slice(); },
    byTime(k) { return (byTime[k] || []).slice(); },
    seasonLabel(k) { return SEASONS[k] || k; },
    styleLabel(k) { return CAT[k] || k; },
    timeLabel(k) {
      const m = { sang: 'Sáng sớm', chieu: 'Chiều', 'hoang-hon': 'Hoàng hôn', toi: 'Tối' };
      return m[k] || k;
    }
  };
})();