# Trang chúc mừng sinh nhật

Trang web tĩnh, không cần cài đặt framework. Mở `index.html` để xem thử hoặc triển khai trực tiếp lên dịch vụ lưu trữ tĩnh.

## Cá nhân hóa

Chỉnh sửa `js/config.js`:

- Đổi `recipientName`, `age` và `pageTitle`.
- Sửa các câu trong `wishes`, nội dung `letterParagraphs` và `letterSignature`.
- Sửa từng mục trong `memories`: `title`, `date`, `caption` và `placeholder`. Chép ảnh vào `assets/images/`, rồi đặt `image` thành đường dẫn tương đối, ví dụ `./assets/images/ky-niem-01.jpg`. Để `image: ""` nếu muốn dùng ảnh minh họa dự phòng.
- Chép nhạc MP3 vào `assets/music/`, rồi cập nhật `music.title`, `music.artist` và `music.src`, ví dụ `./assets/music/birthday.mp3`. Để `src: ""` nếu chưa có nhạc; trang sẽ dùng hộp nhạc tạo bằng Web Audio API.

Khuyến nghị ảnh kỷ niệm tỉ lệ khoảng 4:3, rộng 1000–1600 px và dưới **500 KB** mỗi ảnh. MP3 nên có thời lượng phù hợp, dung lượng dưới **5 MB**.

## Đưa lên GitHub Pages miễn phí

1. Tạo repository GitHub mới và tải toàn bộ thư mục dự án lên, giữ nguyên cấu trúc `index.html`, `css/`, `js/` và `assets/`.
2. Mở **Settings → Pages** trong repository.
3. Chọn **Deploy from a branch**, nhánh `main` và thư mục `/ (root)`, sau đó bấm **Save**.
4. Đợi GitHub Pages hoàn tất triển khai; mở URL được hiển thị trong phần Pages và chia sẻ liên kết đó.

Các đường dẫn nội bộ dùng dạng tương đối `./`, nên hoạt động cả khi repository được xuất bản trong thư mục con. Micro yêu cầu HTTPS; GitHub Pages cung cấp HTTPS tự động.
