const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Product',
    },
    status: {
        type: String,
        required: true,
        enum: ['pending', 'success'],
        default: 'pending',
    },
    rentalTime: {
        type: Number, // Thời gian thuê (giờ/ngày)
        required: [true, 'Vui lòng nhập thời gian thuê'],
    },
    totalAmount: {
        type: Number,
        required: true,
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Order', orderSchema);
