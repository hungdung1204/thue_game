const User = require('../models/User');

// @desc    Lấy tất cả người dùng (Admin)
// @route   GET /api/users
const getUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Cập nhật quyền người dùng (Admin)
// @route   PUT /api/users/:id/role
const updateUserRole = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            user.role = req.body.role || user.role;
            const updatedUser = await user.save();
            res.json({
                _id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                role: updatedUser.role,
            });
        } else {
            res.status(404).json({ message: 'Không tìm thấy người dùng' });
        }
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Xóa người dùng (Admin)
// @route   DELETE /api/users/:id
const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            if (user.role === 'admin') {
                return res.status(400).json({ message: 'Không thể xóa tài khoản Admin' });
            }
            await User.findByIdAndDelete(req.params.id);
            res.json({ message: 'Đã xóa người dùng thành công' });
        } else {
            res.status(404).json({ message: 'Không tìm thấy người dùng' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Lấy thông tin profile hiện tại (bao gồm vé quay và quà)
// @route   GET /api/users/me
const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        if (user) {
            res.json(user);
        } else {
            res.status(404).json({ message: 'Không tìm thấy người dùng' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Xử lý quay vòng quay may mắn
// @route   POST /api/users/spin
const processSpin = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (!user) {
            return res.status(404).json({ message: 'Không tìm thấy người dùng' });
        }

        if (user.spinTickets <= 0) {
            return res.status(400).json({ message: 'Bạn đã hết lượt quay' });
        }

        // Cấu hình tỷ lệ
        const rewardConfig = [
            { item: 'Chúc bạn may mắn lần sau', chance: 15 },
            { item: 'Voucher 5.000đ', chance: 28 },
            { item: 'Voucher 10.000đ', chance: 16 },
            { item: 'Voucher 20.000đ', chance: 11 },
            { item: 'Giảm giá 10%', chance: 10 },
            { item: 'Giảm giá 20%', chance: 8 },
            { item: 'Giảm giá 50%', chance: 5 },
            { item: 'Thuê acc miễn phí 1 giờ', chance: 3 },
            { item: 'Thuê acc miễn phí 3 giờ', chance: 2 },
            { item: 'Acc VIP 1 ngày', chance: 1.5 },
            { item: 'Acc VIP 3 ngày', chance: 0.4 },
            { item: 'Hoàn tiền 100% (1 đơn)', chance: 0.1 }
        ];

        // Quay thưởng
        const rand = Math.random() * 100; // 0 -> 100
        let cumulative = 0;
        let selectedReward = rewardConfig[0].item;
        
        for (let reward of rewardConfig) {
            cumulative += reward.chance;
            if (rand <= cumulative) {
                selectedReward = reward.item;
                break;
            }
        }

        // Trừ vé
        user.spinTickets -= 1;
        
        // Chỉ lưu vào lịch sử nếu không phải trượt
        if (selectedReward !== 'Chúc bạn may mắn lần sau') {
            user.rewards.push({
                itemName: selectedReward,
                wonAt: new Date()
            });
        }

        const updatedUser = await user.save();

        res.json({
            message: 'Quay thành công',
            reward: selectedReward,
            spinTickets: updatedUser.spinTickets,
            rewards: updatedUser.rewards
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getUsers, updateUserRole, deleteUser, getUserProfile, processSpin };
