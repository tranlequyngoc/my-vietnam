# Triển khai My VIETNAM lên máy chủ

Tài liệu này dành cho bản phát hành **không kèm `.env`**. Mọi giá trị bí mật phải đặt trong biến môi trường của hosting hoặc file `.env` chỉ tồn tại trên máy chủ.

## 1. Biến môi trường bắt buộc

| Biến | Ý nghĩa |
|---|---|
| `MYVIETNAM_ADMIN_PASS` | Mật khẩu quản trị mới, dài và ngẫu nhiên. Server **từ chối khởi động** nếu thiếu. |
| `HOST` | Địa chỉ lắng nghe. Sau reverse proxy/container dùng `0.0.0.0`. |
| `PORT` | Cổng do hosting cấp (ưu tiên hơn `MYVIETNAM_PORT`). |
| `MYVIETNAM_DATA_DIR` | Thư mục/volume bền vững cho CMS, đánh giá, đối tác, người dùng, nhạc. |
| `MYVIETNAM_SITE_URL` | URL công khai, dùng cho header AI và link chia sẻ. |

Ví dụ:

```bash
HOST=0.0.0.0
PORT=8080
MYVIETNAM_DATA_DIR=/var/lib/my-vietnam
MYVIETNAM_SITE_URL=https://your-domain.example
MYVIETNAM_ADMIN_PASS=<mật-khẩu-mới-rất-dài>
```

`server.js` mặc định lắng nghe `0.0.0.0:8788`; nếu hosting cấp `PORT` thì dùng `PORT` đó. Không hard-code địa chỉ/port trong mã.

## 2. Vùng dữ liệu bền vững

Các file sau phải nằm trên volume được giữ lại khi redeploy:

```
$MYVIETNAM_DATA_DIR/
  cms/content.json
  reviews/reviews.json
  partners/partners.json
  users/users.json
  users/visits.json
  notifications/notifications.json
  music/music.json
  music/uploads/
  site/background.json + site/background-*.mp4|webm
  review-queue/docx-images/   # ảnh cẩm nang DOCX (không bắt buộc; thiếu sẽ dùng ảnh dự phòng)
```

Server kiểm tra quyền ghi lúc khởi động và dừng nếu thư mục không ghi được. Sao lưu định kỳ toàn bộ thư mục này (có thể nén + mã hoá).

## 3. Bảo mật trước khi mở công khai

- **Thu hồi API key cũ** trên OpenRouter/OpenAI nếu key đó từng nằm trong file chia sẻ. Bản phát hành chỉ có `MYVIETNAM_AI_KEY` rỗng trong `.env.example`.
- Không đưa `.env` vào ZIP/container image/repository. Chỉ dùng `.env.example` làm mẫu.
- Đổi mật khẩu quản trị; không dùng lại `mã cũ`.
- Chạy sau HTTPS/reverse proxy (Nginx, Caddy, Cloudflare…), không mở HTTP trần.
- Giới hạn quyền đọc file hệ thống; chỉ user chạy server đọc được `.env`.
- Kiểm tra `node tools/smoke-api.js` sau khi deploy: phải chặn `/.env`, `/data/...`, `/.git/...` và API admin khi chưa đăng nhập.
- Tài khoản `admin`/`editor` tạo trong CMS → **Người dùng**. Chỉ `admin` quản lý người dùng và thay toàn bộ dữ liệu; `editor` quản lý nội dung, đánh giá, đối tác, nhạc.

## 4. AI khi lên máy chủ

- **Ollama nội bộ**: đặt `MYVIETNAM_AI_PROVIDER=ollama`, `MYVIETNAM_OLLAMA_URL=http://127.0.0.1:11434` và chạy Ollama cùng máy chủ/container. Cần RAM/CPU đủ cho model.
- **Nhà cung cấp từ xa**: đặt `MYVIETNAM_AI_PROVIDER=openai`, `MYVIETNAM_AI_KEY`, `MYVIETNAM_AI_BASE`, `MYVIETNAM_AI_MODEL`. Key chỉ nằm ở server, không xuống JavaScript client.
- Nếu AI lỗi, chatbot tự fallback rule-based; website vẫn chạy.

## 5. Build gói phát hành

Chạy trên Windows PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File tools/package-release.ps1
```

Script tạo `release/My-VIETNAM-release-YYYYMMDD.zip`, chỉ gồm tài nguyên chạy được, `tools/units.json`, `tools/rich-raw` và `.env.example`; **không có** `.env`, `.git`, `data/`, log, backup hay tài liệu nội bộ. Script sẽ kiểm tra lại và báo nếu ZIP chứa `.env`.

## 6. Kiểm tra sau deploy

```bash
curl -i https://your-domain.example/api/health
curl -i https://your-domain.example/.env          # phải 404
curl -i https://your-domain.example/api/admin/overview  # phải 401
node tools/smoke-api.js                            # đổi TEST_BASE nếu cần
```

Mở trang chủ, đăng ký một tài khoản thử, gửi đánh giá, check-in, rồi reload để chắc chắn dữ liệu vẫn còn. Xóa tài khoản thử trong CMS.
