const Product = require('../models/Product');
const { checkAndExpireRentals } = require('../utils/expireRentals');

// @desc    Đăng tài khoản game mới
// @route   POST /api/products
const createProduct = async (req, res) => {
    try {
        const product = await Product.create({
            ...req.body,
            sellerId: req.user._id
        });
        res.status(201).json(product);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Lấy danh sách tài khoản game
// @route   GET /api/products
const getProducts = async (req, res) => {
    try {
        // Cập nhật trạng thái tự động trước khi truy vấn
        await checkAndExpireRentals();

        const { keyword, category, minPrice, maxPrice, rank, sortBy, includeRented } = req.query;
        let query = {};

        // Mặc định khách vãng lai/user sẽ chỉ xem các account đang available
        if (includeRented !== 'true') {
            query.status = 'available';
        }

        // Tìm kiếm theo từ khóa (title hoặc description)
        if (keyword) {
            query.$or = [
                { title: { $regex: keyword, $options: 'i' } },
                { description: { $regex: keyword, $options: 'i' } }
            ];
        }

        // Lọc theo danh mục (Game)
        if (category) {
            query.game = category;
        }

        // Lọc theo khoảng giá
        if (minPrice || maxPrice) {
            query.pricePerHour = {};
            if (minPrice) query.pricePerHour.$gte = Number(minPrice);
            if (maxPrice) query.pricePerHour.$lte = Number(maxPrice);
        }

        // Lọc theo Rank
        if (rank) {
            query.rank = { $regex: rank, $options: 'i' };
        }

        // Xây dựng sorting
        let sortOptions = { createdAt: -1 };
        if (sortBy === 'priceLow') sortOptions = { pricePerHour: 1 };
        if (sortBy === 'priceHigh') sortOptions = { pricePerHour: -1 };

        const products = await Product.find(query).populate('game', 'name').sort(sortOptions);
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Lấy chi tiết tài khoản
// @route   GET /api/products/:id
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).populate('game', 'name');
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Không tìm thấy tài khoản' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Cập nhật thông tin tài khoản
// @route   PUT /api/products/:id
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
        }

        // Kiểm tra quyền: chỉ seller của acc hoặc admin mới được sửa
        if (product.sellerId.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Bạn không có quyền sửa sản phẩm này' });
        }

        const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedProduct);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Xóa tài khoản game
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
        }

        // Chỉ admin được xóa hoặc seller xóa của mình (theo yêu cầu thì admin xóa user/product)
        if (req.user.role !== 'admin' && product.sellerId.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Chỉ Admin hoặc người đăng mới có quyền xóa' });
        }

        await Product.findByIdAndDelete(req.params.id);
        res.json({ message: 'Đã xóa sản phẩm thành công' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createProduct, getProducts, getProductById, updateProduct, deleteProduct };
