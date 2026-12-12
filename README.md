# Dartrint — ShopWeb

Dartrint là cửa hàng trực tuyến song ngữ Việt–Anh dành cho nhạc cụ và thiết bị âm thanh. Giao diện được thiết kế theo phong cách showroom biên tập; dự án có luồng dành cho khách mua hàng và trang quản trị dành cho chủ cửa hàng.

**Bản xem thử:** [shopweb.nhattubut.workers.dev](https://shopweb.nhattubut.workers.dev/)

> Sản phẩm, giá và tồn kho mẫu chỉ phục vụ minh họa. Thanh toán trực tuyến mặc định đang tắt; chưa sử dụng cửa hàng cho giao dịch thật trước khi thay dữ liệu mẫu và hoàn tất cấu hình kinh doanh, thanh toán.

## Chức năng chính

- Duyệt, tìm kiếm, lọc và sắp xếp danh mục; xem chi tiết sản phẩm.
- Giỏ hàng, danh sách yêu thích và so sánh sản phẩm.
- Tạo tài khoản khách hàng, đăng nhập, xem đơn hàng và lịch sử hoạt động.
- Trang quản trị được bảo vệ để quản lý sản phẩm, đơn hàng, đánh giá, yêu cầu học nhạc và hỗ trợ.
- Dữ liệu lưu bằng SQLite khi tự lưu trữ hoặc Cloudflare D1 khi triển khai trên Cloudflare.
- Giao diện song ngữ, đáp ứng màn hình desktop và điện thoại.

## Công nghệ

- React, TypeScript và Vite
- Node.js, Express và SQLite cho chế độ tự lưu trữ
- Cloudflare Workers và D1 cho chế độ Cloudflare

## Chạy phát triển trên máy cá nhân

Cần cài Node.js và npm. Trong PowerShell:

```powershell
git clone https://github.com/Dartrint/ShopWeb.git
cd ShopWeb\storefront
npm install
Copy-Item .env.example .env
```

Điền `OWNER_EMAIL` và `OWNER_PASSWORD` riêng tư trong `.env`, sau đó chạy API trong cửa sổ terminal thứ nhất:

```powershell
npm run dev:api
```

Mở cửa sổ terminal thứ hai:

```powershell
cd ShopWeb\storefront
npm run dev
```

Mở địa chỉ Vite hiển thị trong terminal. Máy chủ phát triển chuyển tiếp các yêu cầu `/api` tới API Node.js trên cổng `3001`.

## Kiểm tra dự án

Chạy các lệnh sau từ thư mục `storefront`:

```powershell
npm run lint
npm test
npm run build
```

## Triển khai

Dự án hỗ trợ chạy Worker và D1 cục bộ, triển khai Cloudflare, hoặc tự lưu trữ bằng Node.js. Hướng dẫn cấu hình biến môi trường, bí mật, cơ sở dữ liệu và thanh toán có trong [hướng dẫn storefront](storefront/README.md).

Không đưa mật khẩu, khóa bí mật hoặc thông tin thanh toán vào mã nguồn hay Git. Trước khi mở bán, hãy thay dữ liệu minh họa bằng thông tin đã xác minh và chuẩn bị chính sách, thông tin liên hệ, giao nhận, đổi trả và các yêu cầu pháp lý liên quan. Tham khảo [nguồn ảnh và phông chữ](storefront/ASSET-PROVENANCE.md) trước khi thay đổi tài nguyên.

## Tài liệu

- [Mục tiêu sản phẩm](PRODUCT.md)
- [Hệ thống thiết kế](DESIGN.md)
- [Hướng dẫn cài đặt và triển khai chi tiết](storefront/README.md)
