# Triển khai My VIETNAM lên cloud

Mục tiêu: URL cố định, server chạy 24/7, dữ liệu người dùng nằm trên volume bền vững,
không phụ thuộc máy cá nhân hay ngrok.

Repo: <https://github.com/tranlequyngoc/my-vietnam> · nhánh `main` · có `Dockerfile`.

> **Bắt buộc có Persistent Volume** gắn tại `/data` và biến `MYVIETNAM_DATA_DIR=/data`.
> Nếu dùng gói free không có disk, dữ liệu sẽ mất sau mỗi lần deploy/restart.

---

## 1. Render (dễ nhất, ~7 USD/tháng)

1. Đăng nhập <https://render.com> bằng GitHub.
2. Mở link Blueprint:
   <https://render.com/deploy?repo=https://github.com/tranlequyngoc/my-vietnam>
3. Render đọc `render.yaml`, tạo Web Service + disk 1 GB tại `/data`.
4. Nhập `MYVIETNAM_ADMIN_PASS` (mật khẩu dài, không dùng lại) và `MYVIETNAM_SITE_URL`
   (URL Render cấp sau khi tạo, có thể điền sau).
5. Bấm **Apply** → chờ build Docker → mở `https://<tên>.onrender.com/api/health`.

**Chi phí:** Web Service Starter ~7 USD/tháng + disk 1 GB (Render tính riêng, khoảng 0,25 USD/GB).
Gói Free **không gắn được disk** — chỉ dùng để thử giao diện, không dùng cho dữ liệu thật.

Thêm biến tuỳ chọn trong Dashboard → Environment:

| Biến | Giá trị |
|---|---|
| `HOST` | `0.0.0.0` |
| `MYVIETNAM_DATA_DIR` | `/data` |
| `MYVIETNAM_TRUST_PROXY` | `1` |
| `MYVIETNAM_ADMIN_PASS` | mật khẩu mới, dài |
| `MYVIETNAM_SITE_URL` | `https://<tên>.onrender.com` |
| `MYVIETNAM_AI_PROVIDER` | `openai` (hoặc để trống) |
| `MYVIETNAM_AI_KEY` | key server-side, **không** đưa vào JS |
| `MYVIETNAM_AI_BASE` | `https://openrouter.ai/api/v1` nếu dùng OpenRouter |
| `MYVIETNAM_AI_MODEL` | model tương ứng |

---

## 2. Railway (~5 USD/tháng)

1. Đăng nhập <https://railway.app> bằng GitHub → **New Project → Deploy from GitHub repo**
   → chọn `tranlequyngoc/my-vietnam`.
2. Railway tự đọc `railway.toml` và build `Dockerfile`.
3. Trong service → **Variables**, thêm:
   `MYVIETNAM_ADMIN_PASS`, `MYVIETNAM_DATA_DIR=/data`, `MYVIETNAM_TRUST_PROXY=1`,
   `HOST=0.0.0.0`, `MYVIETNAM_SITE_URL=https://<domain>`.
4. Tab **Volumes** → **Add Volume** → mount path `/data` (1 GB là đủ).
5. **Settings → Networking → Generate Domain** để lấy URL cố định `*.up.railway.app`.

Railway tặng credit dùng thử; sau đó gói Hobby ~5 USD/tháng gồm một phần usage, volume tính thêm.

---

## 3. Fly.io (~2–3 USD/tháng, cần thẻ)

```bash
# Cài flyctl: https://fly.io/docs/flyctl/install/
fly auth login
cd my-vietnam
fly launch --no-deploy --name my-vietnam-<tên-riêng> --region sin
fly volumes create myvietnam_data --size 1 --region sin
fly secrets set MYVIETNAM_ADMIN_PASS="mật-khẩu-mới" MYVIETNAM_DATA_DIR=/data MYVIETNAM_TRUST_PROXY=1
fly deploy
fly open
```

Trong `fly.toml` do `fly launch` tạo, thêm:

```toml
[[mounts]]
  source = "myvietnam_data"
  destination = "/data"

[http_service]
  internal_port = 8788
  force_https = true
  min_machines_running = 1
```

Kiểm tra: `fly logs`, `curl https://<app>.fly.dev/api/health`.

---

## 4. Oracle Cloud Always Free (0 USD, thủ công)

Dùng VM Ampere/AMD Always Free + Docker:

```bash
sudo apt update && sudo apt install -y docker.io
sudo docker build -t my-vietnam .
sudo docker volume create myvietnam_data
sudo docker run -d --restart unless-stopped -p 80:8788 \
  -e MYVIETNAM_ADMIN_PASS='mật-khẩu-mới' \
  -e MYVIETNAM_DATA_DIR=/data \
  -e MYVIETNAM_TRUST_PROXY=1 \
  -v myvietnam_data:/data my-vietnam
```

Mở port 80 trên Security List, trỏ domain/DNS nếu có. Không cần ngrok.

---

## Sau khi deploy — kiểm tra bắt buộc

1. `GET /api/health` trả `{"ok":true,"writable":true}`.
2. Mở `/admin/cms.html`, đăng nhập bằng `MYVIETNAM_ADMIN_PASS`, đăng thử một bài.
3. Đăng ký một tài khoản, check-in một đơn vị, gửi đánh giá.
4. **Restart/Redeploy service**, mở lại: bài, đánh giá, check-in phải còn.
5. Kiểm tra `data/` nằm trong volume, không nằm trong image.

## Lưu ý

- **Không** đặt `MYVIETNAM_AI_KEY` trong file JS/HTML; chỉ đặt trong Environment của hosting.
- Ollama không chạy sẵn trên Render/Railway/Fly. Muốn AI thật, dùng API OpenAI-compatible
  qua `MYVIETNAM_AI_KEY` hoặc tự dựng Ollama trên VPS riêng.
- Ảnh DOCX 86 MB không nằm trong repo. Nếu cần, copy thư mục
  `review-queue/docx-images` vào volume `/data/review-queue/docx-images/`; thiếu ảnh sẽ dùng fallback.
- Ngrok chỉ là giải pháp tạm. Nếu buộc chạy máy cá nhân:
  `pm2 start server.js --name my-vietnam` + `pm2 save`, và dùng **ngrok Static Domain**
  (Dashboard → Domains → Create static domain) để có URL cố định.
