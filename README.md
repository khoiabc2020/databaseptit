# databaseptit

Web ôn Cơ sở dữ liệu gồm trắc nghiệm, lý thuyết, flashcard, FD và SQL Arena. SQLite chạy trong trình duyệt. Bộ chấm MySQL hỗ trợ chế độ máy cá nhân và chế độ máy chủ.

## Chạy trên máy cá nhân

Dùng Node.js 22.13 trở lên, chạy `npm ci` rồi `npm start`. Mở `http://127.0.0.1:4317`. Bộ chấm MySQL cục bộ trên Windows dùng bản MySQL 8.4 đã cài cho CSDL Study.

## Deploy trên Botkeep

1. Chọn **Application → Node.js**. Dùng Node 22.13 trở lên, nguồn GitHub nhánh `main` hoặc ZIP. Đặt lệnh cài `npm ci --omit=dev` và lệnh chạy `npm start`.
2. Trong **Domains**, bật HTTPS cho domain và giữ `SERVER_PORT` do Botkeep cấp. Endpoint `/health` kiểm tra web server đã khởi động. Tiến độ và nháp lưu trong trình duyệt.
3. Muốn bật phần chạy và chấm MySQL trên host, tạo một máy chủ **MySQL 8.4 dành riêng cho bài luyện** và đặt các biến sau trong **Environment** của ứng dụng Node.js.

| Biến | Giá trị |
| --- | --- |
| `APP_ORIGIN` | URL HTTPS của web, không có dấu gạch chéo cuối |
| `CSDL_ACCESS_USER` và `CSDL_ACCESS_PASSWORD` | Tài khoản và mật khẩu truy cập bản có bộ chấm |
| `MYSQL_HOST` và `MYSQL_PORT` | Host và cổng công bố ở tab Database, mặc định cổng 3306 |
| `MYSQL_USER` và `MYSQL_PASSWORD` | Tài khoản dịch vụ và mật khẩu |
| `MYSQL_CA_PEM` | CA PEM do nhà cung cấp cấp, nếu chứng chỉ cần CA riêng |

Tài khoản dịch vụ phải được cấp quyền tạo và dọn schema cùng tài khoản tạm, cấp quyền trong schema tạm và dừng kết nối của tài khoản tạm quá hạn. Xác nhận các quyền này với gói MySQL bạn dùng. Khi chạy SQL, app tạo riêng một schema và một tài khoản quyền giới hạn cho mỗi lần chạy rồi dọn sau khi có kết quả. Kết nối MySQL từ host xác minh TLS và tên máy chủ.

Mỗi tiến trình web chạy tối đa hai lượt MySQL cùng lúc. Hàng chờ nhận tối đa tám lượt, mỗi lượt chờ tối đa 2,5 giây. Nếu vẫn hết chỗ, người học được báo thử lại và phần thi giữ nguyên bài làm để chấm lại.

Nếu chưa cấp được MySQL, để trống `MYSQL_HOST` để chạy web học và SQLite trước. Nguồn và ZIP không chứa file lưu nháp máy cá nhân hoặc thông tin đăng nhập.
