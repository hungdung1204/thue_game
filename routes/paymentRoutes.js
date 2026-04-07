const express = require('express');
const router = express.Router();
const { createPayment, getPaymentByOrder } = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');
const { authorize } = require('../middleware/role');

router.post('/', protect, createPayment);
router.get('/order/:orderId', protect, getPaymentByOrder);

module.exports = router;
