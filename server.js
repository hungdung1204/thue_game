const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const http = require('http');
const connectDB = require('./config/db');
const initSocket = require('./config/socket');

// Load biến môi trường
dotenv.config();

// Kết nối database
connectDB();

const app = express();
const server = http.createServer(app);

// Khởi tạo Socket.io
const io = initSocket(server);

// Middleware
app.use(cors());
app.use(express.json());

// Tùy biến thư mục uploads thành static để truy cập ảnh qua URL
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

// Import Routes
const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const orderRoutes = require('./routes/orderRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const messageRoutes = require('./routes/messageRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const userRoutes = require('./routes/userRoutes');

// Định nghĩa các Route API
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/users', userRoutes);

// Trang chủ kiểm tra hệ thống
app.get('/', (req, res) => {
    res.send('Chào mừng bạn đến với Hệ thống thuê tài khoản game API!');
});

// Lắng nghe cổng
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server đang chạy ở chế độ ${process.env.NODE_ENV} trên cổng ${PORT}`);
});
