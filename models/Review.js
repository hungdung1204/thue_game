const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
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
    rating: {
        type: Number,
        required: [true, 'Vui lòng chọn mức đánh giá'],
        min: 1,
        max: 5,
    },
    comment: {
        type: String,
        required: [true, 'Vui lòng nhập nhận xét'],
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Review', reviewSchema);
