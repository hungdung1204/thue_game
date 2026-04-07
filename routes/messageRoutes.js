const express = require('express');
const router = express.Router();
const { sendMessage, getMessages, getConversations } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.route('/')
    .post(protect, sendMessage)
    .get(protect, getConversations);

router.get('/:userId', protect, getMessages);

module.exports = router;
