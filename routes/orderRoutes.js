const express = require('express');
const router = express.Router();
const { createOrder, getOrders, stopOrder } = require('../controllers/orderController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.route('/')
    .get(protect, getOrders)
    .post(protect, createOrder);

router.put('/:id/stop', protect, authorize('admin'), stopOrder);

module.exports = router;
