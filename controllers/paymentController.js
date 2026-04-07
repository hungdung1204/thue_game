const Payment = require('../models/Payment');
const Order = require('../models/Order');
const moment = require('moment');
const crypto = require('crypto');
const qs = require('qs');

// VNPAY Configuration (Public Sandbox)
const vnp_TmnCode = 'CGXZLS0Z';
const vnp_HashSecret = 'XNBCJFAKAZQSGTARRLGCHVZWCIOIGSHN';
const vnp_Url = 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html';
const vnp_ReturnUrl = 'http://localhost:5173/payment-result'; // URL để VNPAY chuyển hướng về trình duyệt

// @desc    Tạo URL thanh toán VNPAY (Thật - Sandbox)
const createVnPayUrl = async (req, res) => {
    try {
        const { orderId, amount, bankCode } = req.body;
        
        let date = new Date();
        let createDate = moment(date).format('YYYYMMDDHHmmss');
        
        let ipAddr = req.headers['x-forwarded-for'] ||
            req.connection.remoteAddress ||
            req.socket.remoteAddress ||
            req.connection.socket.remoteAddress;

        let tmnCode = vnp_TmnCode;
        let secretKey = vnp_HashSecret;
        let vnpUrl = vnp_Url;
        let returnUrl = vnp_ReturnUrl;

        let orderInfo = `Thanh toan thue tai khoan game: ${orderId}`;
        let orderType = 'billpayment';
        let locale = 'vn';
        let currCode = 'VND';
        let vnp_Params = {};
        vnp_Params['vnp_Version'] = '2.1.0';
        vnp_Params['vnp_Command'] = 'pay';
        vnp_Params['vnp_TmnCode'] = tmnCode;
        vnp_Params['vnp_Locale'] = locale;
        vnp_Params['vnp_CurrCode'] = currCode;
        // VNPAY TxnRef hỗ trợ tới 100 ký tự. Ta dùng luôn OrderId(24) + "_" + CreateDate
        vnp_Params['vnp_TxnRef'] = orderId.toString() + '_' + createDate; 
        vnp_Params['vnp_OrderInfo'] = orderInfo;
        vnp_Params['vnp_OrderType'] = orderType;
        vnp_Params['vnp_Amount'] = Math.round(amount * 25000 * 100); 
        vnp_Params['vnp_ReturnUrl'] = returnUrl;
        vnp_Params['vnp_IpAddr'] = (ipAddr === '::1' || ipAddr === '::ffff:127.0.0.1') ? '127.0.0.1' : ipAddr;
        vnp_Params['vnp_CreateDate'] = createDate;
        
        if (bankCode !== null && bankCode !== '') {
            vnp_Params['vnp_BankCode'] = bankCode;
        }

        vnp_Params = sortObject(vnp_Params);

        let signData = qs.stringify(vnp_Params, { encode: false });
        let hmac = crypto.createHmac("sha512", secretKey);
        let signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex"); 
        vnp_Params['vnp_SecureHash'] = signed;
        
        vnpUrl += '?' + qs.stringify(vnp_Params, { encode: false });

        res.status(200).json({ code: '00', data: vnpUrl });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

// @desc    Xử lý kết quả trả về từ VNPAY (Trang web gọi sau khi redirect)
const vnpayReturn = async (req, res) => {
    try {
        let vnp_Params = req.query;
        let secureHash = vnp_Params['vnp_SecureHash'];

        delete vnp_Params['vnp_SecureHash'];
        delete vnp_Params['vnp_SecureHashType'];

        vnp_Params = sortObject(vnp_Params);

        let secretKey = vnp_HashSecret;
        let signData = qs.stringify(vnp_Params, { encode: false });
        let hmac = crypto.createHmac("sha512", secretKey);
        let signed = hmac.update(new Buffer.from(signData, 'utf-8')).digest("hex");     

        if (secureHash === signed) {
            // Kiểm tra xem dữ liệu trong db có hợp lệ với kết quả trả về không
            const orderIdFull = vnp_Params['vnp_TxnRef'];
            const orderId = orderIdFull.split('_')[0];
            const responseCode = vnp_Params['vnp_ResponseCode'];

            if (responseCode === "00") {
                // Check if the order is already marked as success to avoid duplicate processing (e.g. from React Strict Mode double-calling)
                const existingOrder = await Order.findById(orderId);
                if (existingOrder && existingOrder.status !== 'success') {
                    // Thanh toán thành công
                    await Payment.create({
                        orderId,
                        amount: vnp_Params['vnp_Amount'] / 100 / 25000,
                        status: 'paid'
                    });
                    await Order.findByIdAndUpdate(orderId, { status: 'success' });
                    
                    // Consume reward if used
                    if (existingOrder.rewardId) {
                        await require('../models/User').findByIdAndUpdate(existingOrder.userId, { 
                            $pull: { rewards: { _id: existingOrder.rewardId } } 
                        });
                    }

                    await require('../models/User').findByIdAndUpdate(existingOrder.userId, { $inc: { spinTickets: 1 } });
                }
                res.status(200).json({ code: '00', message: 'Thanh toán thành công' });
            } else {
                res.status(400).json({ code: responseCode, message: 'Thanh toán không thành công' });
            }
        } else {
            res.status(400).json({ code: '97', message: 'Chữ ký không hợp lệ' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Xử lý IPN (Server-to-Server)
const vnpayIPN = async (req, res) => {
    let vnp_Params = req.query;
    let secureHash = vnp_Params['vnp_SecureHash'];

    delete vnp_Params['vnp_SecureHash'];
    delete vnp_Params['vnp_SecureHashType'];

    vnp_Params = sortObject(vnp_Params);
    let secretKey = vnp_HashSecret;
    let signData = qs.stringify(vnp_Params, { encode: false });
    let hmac = crypto.createHmac("sha512", secretKey);
    let signed = hmac.update(new Buffer.from(signData, 'utf-8')).digest("hex");     

    if (secureHash === signed) {
        let orderIdFull = vnp_Params['vnp_TxnRef'];
        let orderId = orderIdFull.split('_')[0];
        let rspCode = vnp_Params['vnp_ResponseCode'];

        // Kiểm tra logic đơn hàng, số tiền...
        if (rspCode === '00') {
            const existingOrder = await Order.findById(orderId);
            if (existingOrder && existingOrder.status !== 'success') {
                await Payment.create({
                    orderId,
                    amount: vnp_Params['vnp_Amount'] / 100 / 25000,
                    status: 'paid'
                });
                await Order.findByIdAndUpdate(orderId, { status: 'success' });

                // Consume reward if used
                if (existingOrder.rewardId) {
                    await require('../models/User').findByIdAndUpdate(existingOrder.userId, { 
                        $pull: { rewards: { _id: existingOrder.rewardId } } 
                    });
                }

                await require('../models/User').findByIdAndUpdate(existingOrder.userId, { $inc: { spinTickets: 1 } });
            }
        }
        res.status(200).json({ RspCode: '00', Message: 'Success' });
    } else {
        res.status(200).json({ RspCode: '97', Message: 'Fail checksum' });
    }
};

function sortObject(obj) {
	let sorted = {};
	let str = [];
	let key;
	for (key in obj){
		if (Object.prototype.hasOwnProperty.call(obj, key)) {
		str.push(encodeURIComponent(key));
		}
	}
	str.sort();
    for (key = 0; key < str.length; key++) {
        sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, "+");
    }
    return sorted;
}

// Giữ lại các hàm cũ cho MoMo (vẫn để giả lập hoặc cập nhật sau)
const createMoMoPayment = async (req, res) => {
    try {
        const { orderId, amount } = req.body;
        res.status(200).json({
            message: 'MoMo Payment Session Created',
            orderId,
            amount,
            payUrl: `https://momo.vn/pay?orderId=${orderId}`,
            qrCode: 'MOCK_QR_CODE_DATA'
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

const confirmPayment = async (req, res) => {
    try {
        const { orderId, status, amount } = req.body;
        if (status === 'success') {
            await Payment.create({ orderId, amount, status: 'paid' });
            await Order.findByIdAndUpdate(orderId, { status: 'success' });
            res.status(200).json({ message: 'Thanh toán thành công' });
        } else {
            res.status(400).json({ message: 'Thanh toán thất bại' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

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

module.exports = { 
    createPayment, 
    getPaymentByOrder, 
    createMoMoPayment, 
    createVnPayUrl, 
    vnpayReturn,
    vnpayIPN,
    confirmPayment 
};
