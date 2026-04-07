const Message = require('../models/Message');
const User = require('../models/User');

const sendMessage = async (req, res) => {
    try {
        const { receiverId, content } = req.body;
        const message = await Message.create({
            senderId: req.user._id,
            receiverId,
            content
        });
        res.status(201).json(message);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getMessages = async (req, res) => {
    try {
        const userId = req.user._id;
        const otherUserId = req.params.userId;
        
        // Lấy tin nhắn giữa 2 người (sender <-> receiver)
        const messages = await Message.find({
            $or: [
                { senderId: userId, receiverId: otherUserId },
                { senderId: otherUserId, receiverId: userId }
            ]
        }).sort({ createdAt: 1 });
        
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Lấy tất cả hội thoại của user (dành cho Admin hoặc User)
const getConversations = async (req, res) => {
    try {
        const userId = req.user._id;
        
        // Tìm tất cả tin nhắn liên quan đến user này
        const messages = await Message.find({
            $or: [{ senderId: userId }, { receiverId: userId }]
        }).sort({ createdAt: -1 });

        // Lấy danh sách ID người đã tương tác
        const participantsMap = new Map();
        
        messages.forEach(msg => {
            const otherId = msg.senderId.toString() === userId.toString() ? msg.receiverId : msg.senderId;
            if (!participantsMap.has(otherId.toString())) {
                participantsMap.set(otherId.toString(), {
                    userId: otherId,
                    lastMessage: msg.content,
                    createdAt: msg.createdAt
                });
            }
        });

        const participantIds = Array.from(participantsMap.keys());
        const participantsData = await User.find({ _id: { $in: participantIds } }).select('name email role');

        const conversations = participantsData.map(p => ({
            ...p._doc,
            ...participantsMap.get(p._id.toString())
        }));

        res.json(conversations);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Lấy danh sách Admins (để người dùng nhấn chat)
const getAdmins = async (req, res) => {
    try {
        const admins = await User.find({ role: 'admin' }).select('name email');
        res.json(admins);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { sendMessage, getMessages, getConversations, getAdmins };
