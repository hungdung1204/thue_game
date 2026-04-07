const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    orderId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Order',
    },
    amount: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
        required: true,
        enum: ['unpaid', 'paid'],
        default: 'unpaid',
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);
