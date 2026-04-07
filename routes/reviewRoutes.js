const express = require('express');
const router = express.Router();
const { createReview, getReviewsByProduct, deleteReview } = require('../controllers/reviewController');
const { protect } = require('../middleware/auth');

router.route('/')
    .post(protect, createReview);

router.get('/product/:productId', getReviewsByProduct);
router.delete('/:id', protect, deleteReview);

module.exports = router;
