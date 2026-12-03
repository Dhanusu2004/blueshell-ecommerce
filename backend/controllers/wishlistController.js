const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { protect } = require('../middleware/auth');

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate('products.product');
  const products = (wishlist && wishlist.products ? wishlist.products : [])
    .map((entry) => (entry && entry.product ? entry.product : entry))
    .filter(Boolean);
  const populated = await Product.find({ _id: { $in: products.map((p) => p._id) } }).populate('category');
  res.json({ success: true, products: populated });
});

const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  let wishlist = await Wishlist.findOne({ user: req.user._id });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: req.user._id, products: [] });
  }
  const exists = wishlist.products.some(
    (id) => id && id.toString() === productId
  );
  if (!exists) {
    wishlist.products.push(product._id);
    await wishlist.save();
  }
  const updated = await Wishlist.findOne({ user: req.user._id }).populate('products.product');
  res.json({ success: true, wishlist: updated, product });
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  if (wishlist) {
    wishlist.products = wishlist.products.filter((id) => id && id.toString() !== productId);
    await wishlist.save();
  }
  res.json({ success: true, message: 'Removed from wishlist' });
});

module.exports = { getWishlist, addToWishlist, removeFromWishlist };
