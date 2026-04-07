const Message = require('../models/Message');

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

// @desc    Lấy tất cả hội thoại của user
const getConversations = async (req, res) => {
    try {
        const userId = req.user._id;
        const users = await Message.distinct('receiverId', { senderId: userId });
        const senders = await Message.distinct('senderId', { receiverId: userId });
        
        // Hợp nhất IDs độc duy nhất
        const allUserIds = [...new Set([...users, ...senders])];
        res.json(allUserIds);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { sendMessage, getMessages, getConversations };
