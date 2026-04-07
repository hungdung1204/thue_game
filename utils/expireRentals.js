const Order = require('../models/Order');
const Product = require('../models/Product');

const checkAndExpireRentals = async () => {
    try {
        // Lấy tất cả các đơn hàng đang có trạng thái success
        const activeOrders = await Order.find({ status: 'success' });
        
        for (let order of activeOrders) {
            // Giả định order.rentalTime lưu đơn vị Giờ (Hours)
            const expireTime = new Date(order.createdAt).getTime() + (order.rentalTime * 3600 * 1000);
            
            if (Date.now() >= expireTime) {
                // Đã hết hạn thuê -> Chuyển thành completed và mở khóa product
                order.status = 'completed';
                await order.save();
                
                await Product.findByIdAndUpdate(order.productId, { status: 'available' });
            }
        }
    } catch (error) {
        console.error('Lỗi khi kiểm tra hết hạn thuê:', error);
    }
};

module.exports = { checkAndExpireRentals };
