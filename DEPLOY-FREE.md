# Triển khai 0 đồng — alwaysdata Free

**alwaysdata Free** là lựa chọn 0 €/tháng phù hợp nhất cho My VIETNAM:
- **1 GB SSD** lưu file + dữ liệu người dùng (website chỉ ~69 MB).
- **256 MB RAM**, ¼ CPU — đủ cho server Node hiện tại (~55 MB RAM).
- Hỗ trợ **Node.js 6 → 26**, WebSocket, SSH/SFTP.
- **Không cần thẻ tín dụng**, đăng ký chỉ cần email + mật khẩu.
- Tên miền miễn phí dạng `<tài-khoản>.alwaysdata.net`, bật HTTPS.
- Không giới hạn thời gian chạy như Render Free; site có thể ngủ sau 30 phút không có truy cập
  (tùy cấu hình), request đầu tiên sẽ đánh thức lại.

> So sánh nhanh: Render Free **không có Persistent Disk** → mất dữ liệu. Render Starter ~7 USD/tháng.
> Oracle Always Free mạnh hơn nhưng cần thẻ xác minh và cấu hình VM. alwaysdata là phương án 0 đồng dễ nhất.

---

## Bước 1 — Tạo tài khoản (bạn làm, 2 phút)

1. Mở <https://www.alwaysdata.com/en/register/>.
2. Nhập email + mật khẩu, xác nhận email.
3. Ghi nhớ **tên tài khoản** (account) — thường là chữ thường, dùng trong đường dẫn và tên miền.

Không cần nhập thẻ.

## Bước 2 — Tạo SSH user + dán public key (bạn làm)

Trong admin <https://admin.alwaysdata.com>:

1. **Remote access → SSH → Add an SSH user** (hoặc bật SSH cho user chính).
2. Mở mục **SSH keys** → **Add a key** → dán đúng dòng public key này:

```
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIBxWh9TIoArrdCVPkAma4VpEszm+k8La3asqyUiwpgEr myvietnam-deploy-2026
```

3. Lưu lại. Đây là khoá công khai; khoá riêng nằm trên máy này tại `~/.ssh/myvietnam_deploy`
   và **không** được gửi cho ai.

## Bước 3 — Tạo site Node.js (bạn làm)

**Web → Sites → Add a site**:

| Trường | Giá trị |
|---|---|
| Type | **Node.js** |
| Addresses | `<tài-khoản>.alwaysdata.net` |
| Command | `node /home/<tài-khoản>/my-vietnam/server.js` |
| Working directory | `/home/<tài-khoản>/my-vietnam` (nếu có) |

Trong phần **Environment** của site, thêm:

| Biến | Giá trị |
|---|---|
| `MYVIETNAM_ADMIN_PASS` | mật khẩu admin mới, dài, không dùng lại |
| `MYVIETNAM_DATA_DIR` | `/home/<tài-khoản>/my-vietnam/data` |
| `MYVIETNAM_TRUST_PROXY` | `1` |
| `MYVIETNAM_SITE_URL` | `https://<tài-khoản>.alwaysdata.net` |
| `NODE_ENV` | `production` |

Không cần đặt `PORT`/`HOST`: alwaysdata tự cấp qua biến môi trường, server đã đọc.

## Bước 4 — Upload code (mình làm sau khi bạn xong bước 1–2)

Từ máy này:

```bash
rsync -avz -e "ssh -i ~/.ssh/myvietnam_deploy" \
  release/My-VIETNAM/ <tài-khoản>@ssh-<tài-khoản>.alwaysdata.net:~/my-vietnam/
```

Hoặc mình upload bằng SFTP/SCP. Sau đó bấm **Restart** site trong admin.

## Bước 5 — Kiểm tra

1. `https://<tài-khoản>.alwaysdata.net/api/health` → `{"ok":true,"writable":true}`.
2. Mở `/admin/cms.html`, đăng nhập bằng `MYVIETNAM_ADMIN_PASS`.
3. Đăng ký tài khoản → check-in → gửi đánh giá.
4. Restart site → dữ liệu phải còn (nhờ `data/` nằm trên đĩa 1 GB).

## Giới hạn cần biết

- 256 MB RAM: đủ cho Node + vài chục người dùng đồng thời; không chạy Ollama.
- AI thật cần API key OpenAI-compatible đặt trong Environment (không đưa vào JS).
- Ảnh DOCX 86 MB không có trong gói; có thể upload thêm vào
  `data/review-queue/docx-images/` nếu còn dung lượng (1 GB).
- Nếu site ngủ, request đầu tiên có thể chậm vài giây.
