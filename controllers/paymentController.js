const Payment = require('../models/Payment');

const createPayment = async (req, res) => {
    try {
        const payment = await Payment.create(req.body);
        res.status(201).json(payment);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const getPaymentByOrder = async (req, res) => {
    try {
        const payment = await Payment.findOne({ orderId: req.params.orderId });
        res.json(payment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { createPayment, getPaymentByOrder };
