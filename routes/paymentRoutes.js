const express = require('express');
const router = express.Router();
const { 
    createPayment, 
    getPaymentByOrder, 
    createMoMoPayment, 
    createVnPayUrl, 
    vnpayReturn,
    vnpayIPN,
    confirmPayment 
} = require('../controllers/paymentController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createPayment);
router.post('/momo', protect, createMoMoPayment);
router.post('/vnpay_url', protect, createVnPayUrl);
router.get('/vnpay_return', vnpayReturn);
router.get('/vnpay_ipn', vnpayIPN);
router.post('/confirm', protect, confirmPayment);
router.get('/order/:orderId', protect, getPaymentByOrder);

module.exports = router;
