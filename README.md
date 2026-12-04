# My VIETNAM — nền tảng du lịch tương tác

Web HTML/CSS/JS thuần + server Node tối giản (không framework), dựng theo đề án
**“Chạm vào từng miền di sản — Khám phá Việt Nam theo cách của riêng bạn”**,
đã cập nhật **cẩm nang 34 đơn vị hành chính** (Nghị quyết 202/2025/QH15, hiệu lực 01/7/2025).

## Mới trong 3.7
- **Design system**: token màu/khoảng cách/bán kính/đổ bóng, surface thống nhất cho hub, modal, drawer, story và cẩm nang.
- **Bản đồ là tâm điểm**: ảnh phủ dịu hơn, phủ màu miền, chú giải 3 miền + Hoàng Sa/Trường Sa, zoom hiện khi rê chuột.
- **Story như triển lãm**: số chương lớn, drop cap, câu dẫn viền vàng, bảng trưng bày dọc, nguồn ảnh trên bìa.
- **Cẩm nang**: ảnh chủ đạo lớn hơn, nhãn tác giả/giấy phép ngay trên ảnh.
- **Hiển thị**: tối ưu 1280×720 và 1024×768; mobile có dock điều hướng 4 mục.

## Mới trong 3.6
- **Hiệu năng**: video nền 5.3 MB, gzip + cache dài hạn cho CSS/JS, ảnh cẩm nang lazy-load.
- **Bài đã duyệt**: CMS có nút “Xem bài ↗” và liên kết trực tiếp `/?post=<id>`; mục **Bài viết** trên topbar.
- **Hành trình của tôi**: nút Hành trình + thẻ trong hero, xem bản đồ đã đi, nhật ký, ảnh và thành tích.
- **Chuyển động**: animation nhẹ cho hero/thẻ/modal/bản đồ, có `prefers-reduced-motion`.
- **Wikipedia**: CMS tra cứu API Wikipedia (vi/en), tạo bài nháp kèm nguồn; CSP cho ảnh Wikimedia.
- **Admin check-in**: xem ai đã đến đâu, ngày, ghi chú, ảnh; lọc theo đơn vị/từ khóa (chỉ admin).

## Cách chạy

```bash
# 1. Tạo .env từ mẫu, đặt mật khẩu admin mới + vùng dữ liệu bền vững
cp .env.example .env

# 2. Chạy server (bắt buộc cho CMS, đánh giá, đối tác, tài khoản, nhạc tỉnh)
node server.js               # http://127.0.0.1:8788/
```

- `HOST`/`PORT` do hosting cấp; `MYVIETNAM_DATA_DIR` trỏ tới volume bền vững.
- Xem hướng dẫn triển khai đầy đủ tại [docs/DEPLOY.md](docs/DEPLOY.md).
- **0 đồng/tháng:** alwaysdata Free (1 GB disk, Node.js, không cần thẻ) — xem [docs/DEPLOY-FREE.md](docs/DEPLOY-FREE.md).
- Triển khai cloud trả phí thấp (Render/Railway/Fly/Oracle): [docs/DEPLOY-CLOUD.md](docs/DEPLOY-CLOUD.md). Có sẵn `render.yaml`, `railway.toml`, `Dockerfile`.
- Fallback máy cá nhân: `pm2 start ecosystem.config.js && pm2 save` (kèm ngrok Static Domain).
- Không còn chế độ CMS lưu tạm trong localStorage: mọi dữ liệu người dùng đi qua server.

## Có gì trong bản dựng

### 1. Bản đồ sống + 34 đơn vị hành chính mới
- Bản đồ SVG 64 đường bao cũ (63 tỉnh + Hà Tây). **Mỗi đường bao ánh xạ sang đơn vị mới**
  (`js/data-34d.js` → `window.UNIT_OF`), nên bấm vào Hà Giang hay Tuyên Quang đều mở ra **Tuyên Quang (mới)**.
- Hover: nổi khối, viền trắng, thẻ xem nhanh (tên đơn vị, loại hình, nhiệt độ trung bình, “hình thành từ”).
- Bộ lọc theo chủ đề (Di sản · Chữa lành · Săn mây · Ẩm thực · Biển đảo · Check-in) lọc theo tag của đơn vị;
  tìm kiếm tỉnh cũ, đơn vị mới, điểm nổi tiếng, món ăn.
- Hiển thị rõ **QĐ. Hoàng Sa** và **QĐ. Trường Sa** bằng cụm đảo, vùng đứt nét và nhãn “vị trí ước lược”; nhãn luôn hiện trên bản đồ toàn quốc.
- Khi mở tỉnh, panel trái hiện **bản đồ hành chính cấp quận/huyện** (34 đơn vị, dữ liệu geoBoundaries 2020); nút “Mở bản đồ lớn” xem toàn màn hình kèm inset hai quần đảo.
- Nguồn ranh giới: geoBoundaries VNM ADM2 (2020), CC BY 3.0 IGO, OCHA ROAP / Chính phủ Việt Nam. Tên quận/huyện bổ sung dấu từ provinces.open-api.vn.

### 2. Destination Hub của đơn vị
- Tên đơn vị, loại hình (Tỉnh / Thành phố trực thuộc TW), **hình thành từ những tỉnh nào**,
  giới thiệu, tag, nút nghe âm thanh vùng đất.
- Khi mở tỉnh, hero và bộ lọc tạm ẩn để ảnh tỉnh không bị chồng; đóng hub thì hiện lại. Chỉ dùng **một ảnh đại diện** cho tỉnh, không lặp dải thumbnail.
- **Thời điểm nên đi · Lưu ý thực tế** (nguồn: cẩm nang PDF).
- **Khu vực & điểm nổi tiếng** (255 mục trên toàn quốc), **gợi ý check-in**, **ẩm thực & đặc sản**.
- Ghim địa danh chi tiết gộp từ mọi tỉnh cũ trong đơn vị (tối đa 9 ghim, phân màu theo nhóm:
  di sản – thiên nhiên – check-in – ẩm thực – biển đảo), bấm ghim mở hồ sơ 5 phần.
- Local Bingo 9 ô/đơn vị, lưu vào `localStorage`.

### 3. Hồ sơ địa danh (deep-dive)
Câu chuyện · Thông tin thực tế (giờ, vé, trang phục, thời lượng) · Bí kíp check-in (giờ vàng, góc chụp,
concept, mẹo tránh đông) · Ăn gì quanh đây · 3 nút hành động (lưu lịch trình, hỏi AI, địa danh tiếp theo).

### 4. Trợ lý My VIETNAM (chatbot chạy trên dữ liệu của web)
- Lập lịch trình **Sáng/Chiều/Tối** theo số ngày, đối tượng, sở thích, ngân sách; tính chi phí,
  thời gian di chuyển, lý do sắp xếp; **tự đảo điểm trong nhà khi trúng mùa mưa** (parse từ “thời điểm nên đi”).
- **Vẽ lộ trình** lên bản đồ và mở đơn vị tương ứng.
- Trả lời: sân bay → trung tâm, quà mang về, ăn khuya, giá vé, trang phục, thời tiết,
  **danh sách 34 đơn vị**, “hình thành từ tỉnh nào”.

### 5. Hộ chiếu số & Bingo
- **34 con dấu** (mở 3 hồ sơ địa danh của một đơn vị hoặc lưu lịch trình là mở khoá), tiến độ 1/34.
- Local Bingo theo đơn vị + copy thành tích để chia sẻ.
- Ambient Soundscape tổng hợp bằng WebAudio (chuông chùa, sóng biển, gió núi, cồng chiêng…).

### 6. Vietnam Discovery — khám phá bằng câu hỏi *(ưu tiên số 1)*
- 6 câu hỏi: chủ đề (biển/núi/văn hoá/lịch sử/ẩm thực) · nhịp độ · số ngày · ngân sách · đi cùng ai ·
  kiểu trải nghiệm (chụp ảnh/văn hoá/thiên nhiên).
- Chấm điểm 34 đơn vị theo tag + nhịp độ + ngân sách + sở thích, trả về **3 gợi ý phù hợp nhất**
  kèm lý do khớp, ngân sách dự kiến, nhịp độ di chuyển — đúng mẫu “Your Vietnam Journey”.
- Bấm một gợi ý → **lịch trình chi tiết** (tái dùng bộ máy của `chat.js`) + nút mở trên bản đồ / lưu vào Hộ chiếu.
- Điểm vào: nút nav **Khám phá** + CTA ở hero + tự mở một lần ở lần truy cập đầu.

### 7. Vietnam Story — bản đồ kể chuyện *(ưu tiên rất cao)*
- 34 đơn vị, mỗi nơi một **“chuyến tham quan số” 5 chương**: Vùng đất & con người · Dấu tích & di sản ·
  Thiên nhiên & cảnh sắc · Hương vị bản địa · Hôm nay & thời điểm nên đi.
- Mỗi chương: ảnh toàn màn hình, chữ kể chuyện, timeline lịch sử, địa danh liên quan (mở hồ sơ thật),
  nút chuyển chương + quay lại.
- **Thuyết minh bằng Web Speech API** (giọng tiếng Việt, có nút bật/tắt, tự dừng khi đổi chương).
- Điểm vào: nút nav **Câu chuyện** (chọn đơn vị) + nút **“Bắt đầu hành trình khám phá”** trong hub đơn vị.

### 8. My VIETNAM Passport 2.0 — hộ chiếu du lịch số *(ưu tiên rất cao)*
- **Tách bạch “đã tìm hiểu” (xem web) vs “đã đến” (xác thực)** — mở hồ sơ địa danh **không** còn cấp con dấu.
- Xác nhận “Tôi đã đến đây”: **GPS ưu tiên** (phải đang ở trong khung bao đơn vị, bán kính ~2 km) →
  fallback **tự khai** kèm ngày đi + ghi chú + ảnh kỷ niệm (nén trước); lưu localStorage và tự đồng bộ lên server khi đăng nhập.
- 5 cấp độ: Explorer (3 đơn vị) · Adventurer (10) · Culture Lover (5 thử thách di sản) · Food Hunter (10 đặc sản) ·
  Vietnam Master (34 đơn vị).
- **Thẻ thành tích** (canvas → PNG), **xuất hộ chiếu PDF** (hộp thoại in của trình duyệt),
  **mã QR chia sẻ hành trình** (tự sinh, không CDN, đọc lại qua `#passport=…`),
  **nhật ký chuyến đi**, **bộ sưu tập đặc sản & di sản**, **bản đồ những nơi đã khám phá** (mini-map + tô sáng bản đồ chính).
- Con dấu 3 trạng thái: đã đến (đỏ/solid) · đã tìm hiểu (vàng/◍) · chưa ghé (mờ).

### 9. Vietnam Photo Spot — bản đồ thiên đường nhiếp ảnh *(lợi thế gây ấn tượng)*
- 47 thắng cảnh có ảnh thật, mỗi điểm gồm: **vị trí góc chụp · thời gian đẹp · hướng ánh sáng · concept ·
  thiết bị/tiêu cự gợi ý · lưu ý khi chụp**.
- Lớp ghim máy ảnh trên bản đồ (nút 📷), drawer **Vietnam Photo Spot** lọc theo **mùa · thời điểm · phong cách**.
- Thời gian là gợi ý tham khảo — giao diện ghi rõ cần kiểm chứng theo mùa và điều kiện thực tế.

### 10. Cẩm nang chi tiết 3 địa phương — Huế · Đà Nẵng · Quảng Trị
- Nhập **toàn bộ 344 hồ sơ** từ 3 file DOCX: 153 điểm đến (63 Huế · 45 Đà Nẵng · 45 Quảng Trị);
  103 quán ăn; **67 món đặc sản** (33/15/19); 50 cơ sở lưu trú; 32 cửa hàng/chợ; 6 lịch trình mẫu Huế.
- Mỗi mục giữ nguyên **nội dung gốc**: bảng thông tin (địa chỉ, giờ mở cửa, giá, thời điểm đẹp,
  tọa độ, điện thoại) + các đoạn “Trải nghiệm thực tế”, “Kinh nghiệm”, “Giá trị di sản”…
- Cửa vào: menu **Thêm → Cẩm nang chi tiết**, hoặc nút **“Mở cẩm nang đầy đủ”** trong hub Huế/Đà Nẵng/Quảng Trị.
- Tìm kiếm theo tên/món/địa chỉ; lọc theo Điểm đến · Ẩm thực · Lưu trú · Mua sắm & chợ.
- Ảnh: ưu tiên ảnh Wikimedia có credit; nếu chưa có, dùng ảnh tách từ DOCX kèm nhãn
  **“chưa xác minh giấy phép”** (xem `docs/DATA-POLICY.md`).

### 11. Song ngữ Việt – Anh
- Nút **EN/VI** trên thanh điều hướng (desktop) và trong menu **Thêm** (mobile).
- Dịch giao diện, nav, hero, bộ lọc và toàn bộ khung cẩm nang.
- Tên địa danh + tóm tắt tiếng Anh lấy từ Wikipedia tiếng Anh khi có bài; mục chưa có
  hiển thị tiếng Việt kèm ghi chú “English translation is being added”.

### 12. Ảnh khi rê chuột lên tỉnh thành
- Tooltip bản đồ hiển thị **ảnh + tên + vùng + nhiệt độ + tag** của đơn vị.
- Ảnh lấy theo thứ tự: ảnh thắng cảnh trong đơn vị → ảnh đơn vị (`img/units/`) → ảnh minh hoạ nền.
- Ảnh cẩm nang lấy từ `data/review-queue/docx-images` (chỉ file ảnh được phục vụ); ảnh lỗi tự thay bằng `img/photo-fallback.svg`, không hiện icon vỡ.

### 13. CMS quản trị bài đăng (3.0)
- Chạy `node server.js` → mở `http://127.0.0.1:8788/admin/cms.html`.
- Cửa vào ẩn từ trang khách: **Ctrl+Shift+A** hoặc bấm 3 lần vào chấm nhỏ góc trái dưới.
- Đăng nhập bằng **mã quản trị** (mật khẩu mới trong `.env`, không có hash/mật khẩu trong client) hoặc **tài khoản admin/editor**.
- Quản lý bài theo 8 phần: Điểm đến · Ẩm thực · Lưu trú · Câu chuyện · Sự kiện · Hướng dẫn · Đối tác · Đóng góp.
- **Lưu bền vững**: `data/cms/content.json` + `content.backup.json`; token 8 giờ; rate limit đăng nhập.
- Đăng bài: chỉ cần tiêu đề + nội dung; nguồn/ngày/người kiểm tra là tùy chọn, bài thiếu sẽ hiện nhãn **“Chưa xác minh”**.
- **Nhập file tự đăng**: JSON/CSV/Markdown → tự tạo và publish nhiều bài, không cần nhập từng bài.
- **Người dùng**: admin tạo tài khoản, cấp `admin`/`editor`/`user`, khóa/mở khóa, xóa; không hiển thị mật khẩu/hash.
- **Thông báo**: đối tác gửi hồ sơ, đánh giá mới, người dùng mới hiện ngay trong CMS (poll 15 giây, badge số chưa đọc).
- **Nhạc theo tỉnh**: thêm URL/file audio cho từng tỉnh; khi mở tỉnh sẽ phát bài tỉnh và tắt nhạc miền; tỉnh chưa có bài → nhạc nền.
- **Video nền**: admin tải MP4/WebM (tối đa 60MB) trong CMS → Video nền; lưu `data/site/`, tự áp dụng khi tải lại trang; có nút về video mặc định.
- Không chạy server = CMS không hoạt động; không còn lưu tạm localStorage để tránh mất dữ liệu/không an toàn.
- Bài đã đăng hiện trong mục **Bài viết** ngoài site; khách có thể **Gửi đóng góp** (luôn vào hàng chờ duyệt).

### 13b. Tài khoản người dùng
- Nút **Đăng nhập** trên topbar mở modal đăng nhập/đăng ký.
- Bắt buộc tài khoản cho **trợ lý AI** (chat, AI Travel, lập lịch trình AI) và **check-in/hộ chiếu**; bản đồ, cẩm nang, câu chuyện, ảnh vẫn dùng tự do.
- Mật khẩu lưu dạng scrypt + salt; token phiên 8 giờ; đăng xuất thu hồi token.
- Đánh giá/bình luận và check-in của tài khoản được lưu trên server; đăng nhập lại vẫn còn.

### 14. AI thật qua backend
- Chat gọi `POST /api/chat`; server nạp toàn bộ 344 hồ sơ + bài CMS, truy xuất theo câu hỏi rồi gọi mô hình.
- Không có khóa AI trong JavaScript client. Cấu hình bằng `.env` (xem `.env.example`):
  - `MYVIETNAM_AI_KEY` + `MYVIETNAM_AI_BASE` + `MYVIETNAM_AI_MODEL` cho API OpenAI-compatible.
  - Hoặc chạy **Ollama** local (`MYVIETNAM_OLLAMA_URL`, mặc định `llama3`).
- Mặc định `auto`: có key thì dùng OpenAI-compatible; không có thì thử Ollama; nếu không có AI, chat tự fallback rule-based.
- Có thể đặt `MYVIETNAM_AI_PROVIDER=ollama` để dùng Ollama local kể cả khi có key. Máy CPU yếu có thể mất 20–30 giây/câu; server chờ tối đa 90 giây và giữ model trong bộ nhớ 30 phút.
- Câu trả lời kèm danh sách nguồn dữ liệu; không bịa giá/giờ ngoài context.

### 15. Cổng đối tác — Partner Portal
- Trang riêng `partner.html` (menu **Thêm → Đối tác**): đăng ký hồ sơ, gửi thông tin địa điểm, ảnh/tài liệu,
  cập nhật giá & giờ, theo dõi trạng thái bằng mã hồ sơ, xem lượt quan tâm.
- Hồ sơ lưu `data/partners/partners.json`; chỉ hồ sơ **approved** mới xuất hiện công khai.
- Admin quản lý tại CMS → **Hồ sơ đối tác**: duyệt / từ chối / xóa.

### 16. Đánh giá sao & bình luận
- Trong hub mỗi đơn vị: chọn 1–5 sao, để lại tên (tùy chọn) và cảm nhận.
- Lưu `data/reviews/reviews.json`; hiển thị ngay; admin xóa tại CMS → **Đánh giá**.
- Có rate limit; nội dung được escape.

### 17. AI Travel Intelligence
- Menu **Thêm → AI Travel**: Trip Planner, Travel Advisor, Budget Optimizer, Weather Adaptation, Travel Memory.
- Planner dùng dữ liệu cẩm nang và không lặp điểm; Advisor gọi `/api/chat` và hiển thị nguồn/độ tin cậy.
- Travel Memory chỉ lưu khi người dùng tick đồng ý; xóa được bất cứ lúc nào.

### 18. Video intro, nhạc và bản đồ ảnh
- Video mở đầu 33 giây (`video/hero-intro.mp4`) phát hết một lần mỗi phiên, sau đó tự chuyển thành nền lặp phía sau nội dung; tôn trọng reduced-motion/Save-Data, lỗi video thì dùng nền gradient.
- **Chỉ dùng video làm nền**: đã xóa `img/hero-bg.jpg` và toàn bộ tham chiếu ảnh nền tĩnh.
- Giao diện **Home 2026**: topbar kính tối, tiêu đề serif lớn, CTA gradient, thẻ miền + chip lọc có icon, thẻ ảnh nổi sáng màu; bố cục riêng cho desktop, tablet và mobile.
- Nút **Nhạc bật / Nhạc tắt** rõ ràng trên nav; chọn miền vẫn tự phát nếu nhạc đang bật.
- **Nhạc theo tỉnh**: admin thêm bài trong CMS → khi mở tỉnh, bài tỉnh phát và tự tắt nhạc miền; tỉnh chưa có bài → phát nhạc nền. Đóng tỉnh quay lại nhạc miền đang chọn.
- Các tỉnh được lấp bằng ảnh đại diện (thắng cảnh/đơn vị); hover/active vẫn giữ viền và độ tương phản.

## Cấu trúc

```
index.html                 Khung trang (nav + nút mới)
css/style.css              Giao diện nền tối “Đêm Hạ Long” (video + kính mờ)
css/features.css           CSS tính năng (Discovery / Story / Passport / Photo Spot / AI…)
css/home-2026.css          Giao diện Home 2026 (video-only, hero, filter, map cards, responsive)
js/home-2026.js            Tiến độ khám phá thật + tương tác trang chủ
js/map-data.js             64 đường bao tỉnh (sinh từ tools/vietnam.svg)
js/data-34.js              Đơn vị 1–6   (Trung du & miền núi phía Bắc)
js/data-34b.js             Đơn vị 7–15  (… + ĐB sông Hồng)
js/data-34c.js             Đơn vị 16–26 (Bắc Trung Bộ, Duyên hải, Tây Nguyên)
js/data-34d.js             Đơn vị 27–34 (Đông Nam Bộ, ĐBSCL) + bảng ánh xạ UNIT_OF
js/data-core.js            Hồ sơ địa danh chi tiết (6 tỉnh mẫu, 64 đường bao)
js/data-more.js            57 tỉnh còn lại (khung cơ bản)
js/app.js                  Bản đồ, hub, modal, hộ chiếu, bingo, tìm kiếm, lớp ghim máy ảnh, tô bản đồ
js/chat.js                 Trợ lý AI (backend tùy cấu hình + fallback rule-based) + lịch trình + route
js/audio.js                Ambient Soundscape
js/music.js                Nhạc nền theo miền + nhạc riêng từng tỉnh (admin thêm)
js/discovery.js            Vietnam Discovery — trắc nghiệm + chấm điểm 34 đơn vị + lịch trình
js/story-data.js           Sinh 5 chương kể chuyện cho 34 đơn vị (tự sinh từ dữ liệu sẵn có)
js/story.js                Trình phát story toàn màn hình + thuyết minh Web Speech (TTS)
js/passport2.js            Passport 2.0 — cấp độ, xác thực đã đến, thẻ thành tích, QR, nhật ký, bộ sưu tập, bản đồ
js/qr.js                   Bộ mã hoá QR tự chứa (byte mode, EC M, v1–15, không CDN) — đã kiểm chứng bằng jsQR
js/photo-spots.js          Dữ liệu nhiếp ảnh 47 thắng cảnh (góc chụp, thời gian, hướng sáng, concept, thiết bị, lưu ý)
js/photospot.js            Lớp ghim máy ảnh + drawer Vietnam Photo Spot + bộ lọc
js/data-confidence.js      Nhãn độ tin cậy cho giá vé/giờ mở cửa (ước tính / chưa xác minh / đã xác minh)
js/i18n.js                 Lớp song ngữ Việt–Anh cho giao diện
js/rich-guide.js           Cẩm nang chi tiết 3 địa phương: tìm kiếm, lọc, chi tiết, nguồn
js/data-guides/*.js        Dữ liệu cẩm nang Huế / Đà Nẵng / Quảng Trị (tải theo nhu cầu)
js/unit-photos.js          Ảnh đại diện 34 đơn vị cho tooltip hover
js/province-maps/*.js      Bản đồ quận/huyện 34 đơn vị (tải theo nhu cầu)
tools/build-province-maps.js Sinh bản đồ quận/huyện từ geoBoundaries
tools/geo/                 Tên quận/huyện tiếng Việt + ghi chú nguồn
tools/build-rich-guides.py Nhập 3 DOCX → js/data-guides + manifest ảnh chờ duyệt
tools/enrich-batch.py      Bổ sung Wikipedia/Wikimedia theo lô
tools/fetch-unit-photos.py Ảnh đại diện 34 đơn vị
tools/fetch-licenses.py    Lấy license ảnh Commons theo lô nhỏ
server.js                  Server tĩnh + API CMS/reviews/partners/users/music/AI, lưu file JSON trên volume bền vững
partner-store.js           Lưu hồ sơ đối tác
user-store.js              Tài khoản người dùng (scrypt) + check-in theo tài khoản
notification-store.js      Thông báo admin (đối tác/đánh giá/người dùng)
music-store.js             Nhạc riêng từng tỉnh + file upload
partner.html               Cổng đối tác (đăng ký, cập nhật, theo dõi)
js/partner.js              Client cổng đối tác
js/reviews.js              Đánh giá sao & bình luận (server là nguồn lưu trữ)
js/ai-intelligence.js      AI Travel Intelligence
js/auth.js                 Đăng ký/đăng nhập, phân quyền, gate AI/check-in
css/auth.css               Giao diện tài khoản
js/intro-video.js          Video intro + chuyển nền lặp + fallback ảnh
video/hero-intro.mp4       Video nền 33 giây (phát hết rồi làm nền)
admin/cms.html             Smart Data CMS (ẩn, yêu cầu mã quản trị)
js/admin-gate.js           Cửa vào ẩn + xác thực mã qua server (không hash client)
js/cms-public.js           Hiển thị bài đã duyệt + form đóng góp
js/knowledge-graph.js      Bản đồ tri thức có nguồn
js/feasibility.js          Kiểm tra khả thi lịch trình
js/insights.js             Đo lường tương tác cục bộ, không thu dữ liệu cá nhân
tools/smoke-api.js         Smoke test bảo mật/API (chặn file nội bộ, auth, review, music, bulk)
tools/package-release.ps1  Đóng ZIP phát hành không kèm .env/data/.git
tools/check-compliance.js  Cổng kiểm tra 4 ranh giới dữ liệu (secret, nhãn giá, credit ảnh, duyệt thủ công)
tools/evidence-report.js   Sinh docs/EVIDENCE.md từ số liệu thật trong repo
tools/build-map.py         Sinh lại map-data.js
tools/vietnam.svg          Bản đồ gốc (amCharts)
tools/pdf/                 PDF gốc đã trích + ảnh trang (dùng để đối chiếu nội dung)
```

## Ghi chú dữ liệu

- Nội dung 34 đơn vị lấy từ **“Cẩm nang du lịch 34 tỉnh thành Việt Nam”** (PDF do người dùng cung cấp),
  gồm: hình thành từ, khu vực/điểm nổi tiếng, gợi ý check-in, ẩm thực, thời điểm nên đi, lưu ý thực tế.
- Hồ sơ địa danh chi tiết (giờ mở cửa, giá vé, góc chụp…) là lớp dữ liệu riêng, viết cho 6 tỉnh mẫu và phủ khung cho 58 tỉnh còn lại.
- Dữ liệu nhiếp ảnh (`js/photo-spots.js`) là lớp riêng, viết cho 47 thắng cảnh có ảnh; thời gian là **gợi ý tham khảo**.
- Giá vé, giờ mở cửa có thể thay đổi — cần kiểm tra lại trước khi đi (như chính cẩm nang lưu ý).
- **Ranh giới dữ liệu:** xem `docs/DATA-POLICY.md`. Giá trị chưa có nguồn chính thức luôn hiển thị nhãn
  “ước tính · chưa xác minh”; ảnh phải có tác giả/giấy phép/trang nguồn Wikimedia; duyệt nội dung là thao tác thủ công.
- **Kiểm chứng:** `node tools/check-compliance.js` (phải ĐẠT), `node tools/evidence-report.js` (sinh `docs/EVIDENCE.md`).
- Muốn đổi bản đồ (ví dụ vẽ đúng 34 ranh giới mới), thay `tools/vietnam.svg` và cập nhật bảng `UNIT_OF`:
  `python tools/build-map.py tools/vietnam.svg js/map-data.js`.

## Bảo mật & triển khai

- **Không đưa `.env` vào ZIP/repository.** Chỉ giữ `.env.example`; đặt bí mật trong biến môi trường hosting.
- `server.js` hỗ trợ `HOST`, `PORT` (chuẩn hosting) và `MYVIETNAM_DATA_DIR` cho volume bền vững; dừng khởi động nếu thiếu mật khẩu admin hoặc thư mục dữ liệu không ghi được.
- API quản trị yêu cầu token `admin`/`editor`; API người dùng yêu cầu tài khoản. File nội bộ như `.env`, `data/`, `.git`, log bị chặn ở lớp static.
- Mật khẩu người dùng băm scrypt + salt; đăng nhập có rate limit; thêm security headers (CSP, nosniff, frame-options…).
- Đã xóa mật khẩu/hash cũ khỏi toàn bộ JavaScript client; đổi mật khẩu quản trị mới trong `.env`.
- Nếu API key từng bị chia sẻ, **thu hồi/thay mới trên nhà cung cấp**; bản mã nguồn này đã đặt `MYVIETNAM_AI_KEY` rỗng.
- Hướng dẫn chi tiết: [docs/DEPLOY.md](docs/DEPLOY.md). Đóng gói: `powershell -ExecutionPolicy Bypass -File tools/package-release.ps1` → `release/My-VIETNAM-release-YYYYMMDD.zip` (không chứa `.env`).

## Cache-busting

Sau mỗi lần sửa `css/features.css` hoặc module mới, nhớ bump `?v=` trong `index.html`
để trình duyệt tải lại (ví dụ `js/app.js?v=12` → `?v=13`).