# Lwent - Douyin Video & Slideshow Downloader

Công cụ trực tuyến giúp tải video Douyin không chứa logo (watermark) và tải danh sách ảnh slide từ Douyin với tốc độ cao. Dự án được thiết kế theo phong cách tối giản (minimalist) hiện đại với tông nền trắng thuần khiết, giao diện cực kỳ mượt mà và trực quan.

## ✨ Tính năng nổi bật
- **Tải Video Không Logo (No Watermark)**: Giải mã và tải xuống video chất lượng cao từ Douyin mà không bị dính logo.
- **Tải Slide Ảnh (Image Slideshow)**: Hỗ trợ tự động nhận diện bài đăng dạng chuỗi hình ảnh và xuất ra danh sách ảnh chất lượng cao để tải về riêng biệt.
- **Tự động vượt lỗi CORS & Chặn Referer**: Luồng stream được proxy qua máy chủ Node.js cục bộ để tải trực tiếp dưới dạng tệp đính kèm (`attachment`), khắc phục triệt để tình trạng lỗi mạng khi tải trực tiếp từ link CDN của Douyin.
- **Chọn độ phân giải**: Cung cấp tùy chọn tải video với nhiều mức chất lượng (HD, SD, Có Logo) tùy theo nguồn cấp của API.
- **Dán tự động thông minh (Smart Clipboard)**:
  - Tự động nhận diện và điền URL Douyin vào ô nhập liệu khi người dùng chuyển Tab (Window Focus) nếu clipboard chứa link hợp lệ.
  - Tích hợp nút **"Dán"** một chạm tại ô nhập liệu để dán nhanh liên kết mà không cần dùng tổ hợp phím.
- **Thiết kế tối giản sang trọng**: Giao diện tông trắng trơn cao cấp, thiết kế responsive tương thích hoàn hảo cả trên điện thoại và máy tính.

## 📁 Cấu trúc dự án
Dự án được cấu trúc theo dạng mô-đun hóa (modularized) rõ ràng, giúp dễ dàng bảo trì và mở rộng thêm các nền tảng khác (như TikTok, Instagram, YouTube) trong tương lai:

```text
├── app.js               # Entry point - Khởi tạo Express server
├── package.json         # Cấu hình dự án & dependencies
├── src/                 # Thư mục mã nguồn Backend
│   ├── routes/
│   │   └── api.js       # Quản lý định tuyến APIs (/download, proxy,...)
│   └── services/
│   │   └── douyinService.js # Xử lý nghiệp vụ phân tích và bóc tách link
└── public/              # Thư mục chứa giao diện tĩnh Frontend
    ├── index.html       # Cấu trúc trang web
    ├── style.css        # Thiết kế giao diện (CSS Vanilla)
    └── script.js        # Logic điều khiển giao diện (JS Vanilla)
```

## 🛠 Công nghệ sử dụng
- **Backend**: Node.js, Express framework.
- **Parser Engine**: `btch-downloader` kết hợp dự phòng qua dịch vụ API TikWM giúp tỷ lệ phân tích link thành công cao.
- **Frontend**: Vanilla HTML5, CSS3, JavaScript (Không sử dụng framework cồng kềnh giúp tải trang siêu tốc).

## 🚀 Hướng dẫn cài đặt và chạy dự án

### Yêu cầu hệ thống
- Máy tính đã cài đặt **Node.js** (Khuyên dùng phiên bản v18.0.0 trở lên).

### Các bước khởi chạy
1. Tải mã nguồn về máy tính hoặc clone từ git.
2. Mở terminal tại thư mục dự án và cài đặt các thư viện cần thiết:
   ```bash
   npm install
   ```
3. Khởi động server ở chế độ phát triển (Development):
   ```bash
   npm run dev
   ```
4. Truy cập trang web qua trình duyệt theo địa chỉ:
   ```text
   http://localhost:3000
   ```

## 📝 Giấy phép (License)
Dự án này được tạo ra cho mục đích cá nhân học tập và lưu trữ tài liệu. Vui lòng tôn trọng bản quyền của các tác giả nội dung trên nền tảng Douyin khi sử dụng công cụ này.
