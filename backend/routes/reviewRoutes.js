const express = require('express');
const { protect } = require('../middleware/auth');
const { addReview, getReviewsForProduct } = require('../controllers/reviewController');

const router = express.Router();

router.post('/', protect, addReview);
router.get('/product/:productId', getReviewsForProduct);

module.exports = router;
