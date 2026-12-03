const Review = require('../models/Review');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { protect } = require('../middleware/auth');

const addReview = asyncHandler(async (req, res) => {
  const { productId, rating, comment } = req.body;
  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  if (!rating || rating < 1 || rating > 5) {
    return res.status(400).json({ success: false, message: 'Rating must be between 1 and 5' });
  }
  if (!comment || comment.trim().length < 3) {
    return res.status(400).json({ success: false, message: 'Review comment is required' });
  }
  const review = await Review.findOneAndUpdate(
    { user: req.user._id, product: product._id },
    { user: req.user._id, product: product._id, rating, comment: comment.trim() },
    { new: true, upsert: true }
  );
  const stats = await Review.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (stats.length > 0) {
    product.rating = Math.round(stats[0].avg * 10) / 10;
    await product.save({ timestamps: false });
  }
  const populated = await Review.findById(review._id).populate('user', 'name email');
  res.status(201).json({ success: true, review: populated });
});

const getReviewsForProduct = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate('user', 'name email')
    .sort({ createdAt: -1 });
  res.json({ success: true, reviews });
});

module.exports = { addReview, getReviewsForProduct };
