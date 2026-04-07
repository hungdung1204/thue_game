const express = require('express');
const router = express.Router();
const { getUsers, updateUserRole, deleteUser, getUserProfile, processSpin } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

// User routes
router.route('/me')
    .get(protect, getUserProfile);

router.route('/spin')
    .post(protect, processSpin);

// Admin only routes for user management
router.route('/')
    .get(protect, authorize('admin'), getUsers);

router.route('/:id')
    .delete(protect, authorize('admin'), deleteUser);

router.route('/:id/role')
    .put(protect, authorize('admin'), updateUserRole);

module.exports = router;
