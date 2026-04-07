# Hệ thống Thuê Tài Khoản Game Online (Backend)

Dự án này được xây dựng bằng NodeJS, Express, MongoDB và Socket.io để hỗ trợ thuê tài khoản game (Liên Quân, Free Fire, v.v.)

## ⚙️ Công nghệ sử dụng
- **NodeJS & Express**: Framework backend.
- **MongoDB & Mongoose**: Cơ sở dữ liệu và ODM.
- **JWT & bcrypt**: Xác thực và bảo mật mật khẩu.
- **Multer**: Tải lên hình ảnh sản phẩm.
- **Socket.io**: Chat thời gian thực giữa người dùng và người bán.

## 🚀 Hướng dẫn cài đặt và chạy
1. **Yêu cầu**: Cài đặt NodeJS và MongoDB.
2. **Cài đặt thư viện**:
   ```bash
   npm install
   ```
3. **Cấu hình môi trường**:
   - Mở file `.env` và chỉnh sửa `MONGODB_URI` nếu cần.
   - Mặc định: `mongodb://localhost:27017/game-rental`.
4. **Chạy ứng dụng**:
   - Chế độ phát triển (dùng nodemon): `npm run dev`
   - Chế độ sản xuất: `npm start`
5. **Cổng mặc định**: `http://localhost:5000`

## 📁 Cấu trúc thư mục
- `models/`: Chứa các schema Mongoose (8 mẫu).
- `routes/`: Chứa các endpoint API.
- `controllers/`: Chứa logic xử lý nghiệp vụ.
- `middleware/`: Chứa các lớp bảo vệ (Auth, Role).
- `config/`: Cấu hình Database và Socket.
- `uploads/`: Thư mục lưu trữ ảnh được tải lên.

## 🔑 Tài khoản quyền (Role)
- `user`: Khách hàng thuê tài khoản.
- `seller`: Người đăng tài khoản lên cho thuê.
- `admin`: Quản trị viên (có quyền xóa user/product).

## 💬 Chức năng Chat Realtime
- Sử dụng sự kiện `sendMessage` và `receiveMessage`.
- Client cần kết nối tới server và `join` vào phòng chat có tên là `userId` của chính mình để nhận tin nhắn.
