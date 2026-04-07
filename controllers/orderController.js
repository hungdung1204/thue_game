const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { checkAndExpireRentals } = require('../utils/expireRentals');

// @desc    Thuê tài khoản game (Sử dụng Transaction)
// @route   POST /api/orders
const createOrder = async (req, res) => {
    const { productId, rentalTime, rewardId } = req.body;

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

        // Tính tổng tiền gốc
        const subTotal = product.pricePerHour * rentalTime;
        let discountAmount = 0;

        // Xử lý Voucher/Reward nếu có
        if (rewardId) {
            const User = require('../models/User');
            const user = await User.findById(req.user._id).session(session);
            const reward = user.rewards.id(rewardId);

            if (reward) {
                const itemName = reward.itemName;
                
                if (itemName.includes('Voucher 5.000đ')) discountAmount = 5000 / 25000;
                else if (itemName.includes('Voucher 10.000đ')) discountAmount = 10000 / 25000;
                else if (itemName.includes('Voucher 20.000đ')) discountAmount = 20000 / 25000;
                else if (itemName.includes('Giảm giá 10%')) discountAmount = subTotal * 0.1;
                else if (itemName.includes('Giảm giá 20%')) discountAmount = subTotal * 0.2;
                else if (itemName.includes('Giảm giá 50%')) discountAmount = subTotal * 0.5;
                else if (itemName.includes('Thuê acc miễn phí 1 giờ')) discountAmount = product.pricePerHour * 1;
                else if (itemName.includes('Thuê acc miễn phí 3 giờ')) discountAmount = product.pricePerHour * 3;
                else if (itemName.includes('Hoàn tiền 100%')) discountAmount = subTotal;
                
                // Ensure discount doesn't exceed total
                if (discountAmount > subTotal) discountAmount = subTotal;
            }
        }

        const totalAmount = Math.max(0, subTotal - discountAmount);

        // 1. Tạo đơn hàng
        const order = await Order.create([{
            userId: req.user._id,
            productId,
            rentalTime,
            totalAmount,
            discountAmount,
            rewardId: rewardId || null,
            status: 'pending' // Chờ thanh toán VNPAY xử lý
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
        await checkAndExpireRentals();

        // Nếu là admin thấy hết, nếu ko chỉ thấy đơn của mình
        const query = req.user.role === 'admin' ? {} : { userId: req.user._id };
        const orders = await Order.find(query).populate('productId').populate('userId', 'name email');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Dừng thuê tài khoản (Chỉ dành cho Admin)
// @route   PUT /api/orders/:id/stop
const stopOrder = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const order = await Order.findById(req.params.id).session(session);

        if (!order) {
            throw new Error('Đơn hàng không tồn tại');
        }

        if (order.status === 'completed') {
            throw new Error('Đơn hàng này đã kết thúc từ trước');
        }

        // 1. Cập nhật trạng thái đơn hàng
        order.status = 'completed';
        await order.save({ session });

        // 2. Trả lại trạng thái 'available' cho sản phẩm
        const product = await Product.findById(order.productId).session(session);
        if (product) {
            product.status = 'available';
            await product.save({ session });
        }

        await session.commitTransaction();
        session.endSession();

        res.json({ message: 'Đã dừng thuê và giải phóng tài khoản thành công', order });
    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        res.status(400).json({ message: error.message });
    }
};

module.exports = { createOrder, getOrders, stopOrder };
