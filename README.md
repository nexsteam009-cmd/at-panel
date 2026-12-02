# AT Panel — web license panel (Node.js)

Bản panel đầy đủ, tiếng Việt, mô phỏng 1:1 cấu trúc URL của panel gốc:

| Route | Mô tả |
|---|---|
| `/ccc/user/login.php` | Đăng nhập thành viên (email + key) |
| `/ccc/user/index.php` | Trang tổng quan user (key, hạn, HWID, recoil) |
| `/ccc/user/download.php` | Trang tải loader/driver |
| `/ccc/admin` | Đăng nhập quản trị |
| `/ccc/admin/dashboard` | Quản lý key, cấu hình, file, nhật ký |

Kèm API tương thích loader (GBK, giống server gốc):

| Endpoint | Trả về |
|---|---|
| `GET /yanz/login.php?name=<email>` | key dạng `AT....` hoặc `错误` (GBK) |
| `GET /yanz/adddate.php?key=<key>` | `ok` |
| `GET /ccc/user/api/get_recoil_values.php?key=<key>` | chuỗi recoil hoặc 401 `芯片不存在,或者未激活` |

> Đổi path API trong loader bằng `selfhost/hooks/redirect_agent.js` (map sang domain của bạn).

## Chạy local

```powershell
cd "G:\TiQyCheat\AI\AT Crk\GitHub"
npm install
npm start
```

Mở http://localhost:3000

Tài khoản mặc định:

- Admin: `admin` / `admin123`  (đổi bằng biến môi trường `AT_ADMIN_USER`, `AT_ADMIN_PASS`)
- User demo: `demo@at.local` / `ATBNB4DC292102D9C4260752724150AB`

Dữ liệu lưu ở `data/db.json` (tự tạo, không commit).

## Biến môi trường

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `PORT` | `3000` | cổng HTTP |
| `AT_SECRET` | random trong `data/secret.txt` | khoá ký session |
| `AT_ADMIN_USER` | `admin` | tên admin |
| `AT_ADMIN_PASS` | `admin123` | mật khẩu admin lần đầu |

## Deploy

### Render / Railway (khuyến nghị — cần Node)

- Repo đã có `render.yaml` + `Dockerfile`.
- Render: New → Blueprint → chọn repo → deploy. Nhớ set `AT_SECRET`, `AT_ADMIN_PASS`.
- Railway: New Project → Deploy from repo → set env → deploy.

### VPS

```bash
git clone <repo> atpanel && cd atpanel
npm ci --omit=dev
AT_SECRET=$(openssl rand -hex 32) AT_ADMIN_PASS='mat-khau-manh' PORT=3000 node server.js
```

Dùng `pm2` hoặc `systemd` + Nginx reverse proxy.

### GitHub Pages

GitHub Pages **chỉ chạy static**, không chạy được Node/Express.
Nếu bắt buộc dùng Pages:
- dùng bản static ở `../selfhost/panel/` (keygen client-side, đọc `api/*.json`), hoặc
- deploy server Node lên Render và trỏ loader về đó.

## Cấu trúc

```
GitHub/
  server.js            Express app + routes
  src/store.js         JSON DB: users, keys, config, downloads, logs
  src/auth.js          session HMAC cookie + scrypt password
  src/views.js         HTML render (tiếng Việt)
  public/assets/       CSS, JS, logo
  public/downloads/    file loader/driver
  data/                db.json + secret.txt (gitignored)
```

## Bảo mật

- Session ký HMAC-SHA256, cookie `HttpOnly` + `SameSite=Lax`.
- Mật khẩu admin hash bằng `scrypt` + salt.
- Route admin/user đều check session ở server, không tin client.
- Đổi `AT_ADMIN_PASS` và `AT_SECRET` trước khi public.
