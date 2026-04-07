const mongoose = require('mongoose');

// Hàm kết nối cơ sở dữ liệu MongoDB
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`MongoDB Connection Error: ${error.message}`);
        // Không thoát process để server vẫn chạy cho các tính năng khác (Socket.io, v.v.)
    }
};

module.exports = connectDB;
