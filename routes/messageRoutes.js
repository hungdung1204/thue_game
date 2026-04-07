const express = require('express');
const router = express.Router();
const { sendMessage, getMessages, getConversations, getAdmins } = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.route('/')
    .post(protect, sendMessage)
    .get(protect, getConversations);

router.get('/admins', protect, getAdmins);
router.get('/:userId', protect, getMessages);

module.exports = router;
