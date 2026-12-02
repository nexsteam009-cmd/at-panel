# File tải xuống

Đặt file `.zip` / `.exe` / `.sys` vào thư mục này.
Tên file phải khớp với trường `file` trong mục **Tải xuống** của admin panel
(ví dụ `AT-Loader-v1.0.0.zip`).

File trong thư mục này được serve tại `/downloads/<ten-file>` và chỉ user
đã đăng nhập mới tải được qua route `/ccc/user/download/<id>`.
