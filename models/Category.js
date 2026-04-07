const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Vui lòng nhập tên loại game'],
        unique: true,
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Category', categorySchema);
