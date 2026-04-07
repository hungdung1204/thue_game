const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Thuê tài khoản game (Sử dụng Transaction)
// @route   POST /api/orders
const createOrder = async (req, res) => {
    const { productId, rentalTime } = req.body;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const product = await Product.findById(productId).session(session);

        if (!product) {
            throw new Error('Sản phẩm không tồn tại');
        }

        if (product.status === 'rented') {
            throw new Error('Tài khoản này hiện đang được thuê');
        }

        // Tính tổng tiền = giá thuê * thời gian
        const totalAmount = product.price * rentalTime;

        // 1. Tạo đơn hàng
        const order = await Order.create([{
            userId: req.user._id,
            productId,
            rentalTime,
            totalAmount,
            status: 'success' // Giả sử thanh toán luôn thành công trong bài học SV
        }], { session });

        // 2. Cập nhật trạng thái sản phẩm
        product.status = 'rented';
        await product.save({ session });

        // Hoàn tất giao dịch
        await session.commitTransaction();
        session.endSession();

        res.status(201).json(order[0]);
    } catch (error) {
        // Rollback nếu có lỗi
        await session.abortTransaction();
        session.endSession();
        res.status(400).json({ message: error.message });
    }
};

// @desc    Lấy danh sách đơn hàng
// @route   GET /api/orders
const getOrders = async (req, res) => {
    try {
        // Nếu là admin thấy hết, nếu ko chỉ thấy đơn của mình
        const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
        const orders = await Order.find(query).populate('productId').populate('userId', 'name email');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createOrder, getOrders };
