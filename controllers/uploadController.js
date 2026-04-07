const multer = require('multer');
const path = require('path');

// Cấu hình lưu trữ
const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, 'uploads/');
    },
    filename(req, file, cb) {
        cb(
            null,
            `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`
        );
    },
});

// Kiểm tra loại file (chỉ cho phép ảnh)
function checkFileTypes(file, cb) {
    const filetypes = /jpg|jpeg|png/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);

    if (extname && mimetype) {
        return cb(null, true);
    } else {
        cb('Chỉ cho phép tải lên hình ảnh!');
    }
}

const upload = multer({
    storage,
    fileFilter: function (req, file, cb) {
        checkFileTypes(file, cb);
    },
});

// @desc    Tải lên ảnh và trả về URL
// @route   POST /api/upload
const uploadImage = (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'Vui lòng chọn ảnh để tải lên' });
    }
    // Trả về đường dẫn file để lưu vào Database
    res.json({
        message: 'Tải ảnh thành công',
        url: `/${req.file.path.replace(/\\/g, '/')}`
    });
};

module.exports = { upload, uploadImage };
