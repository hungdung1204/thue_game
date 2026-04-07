const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    sellerId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
    },
    name: {
        type: String,
        required: [true, 'Vui lòng nhập tên tài khoản'],
    },
    game: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Category',
    },
    rank: {
        type: String,
        required: [true, 'Vui lòng nhập rank'],
    },
    price: {
        type: Number,
        required: [true, 'Vui lòng nhập giá'],
        default: 0,
    },
    status: {
        type: String,
        required: true,
        enum: ['available', 'rented'],
        default: 'available',
    },
    image: {
        type: String, // Lưu URL/đường dẫn ảnh
        required: [true, 'Vui lòng tải lên ảnh'],
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
