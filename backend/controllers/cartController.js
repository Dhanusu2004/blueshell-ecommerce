const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');

const getCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  res.json({ success: true, cart });
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  if (product.stock < quantity) {
    return res.status(400).json({ success: false, message: 'Insufficient stock' });
  }
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }
  const existingItem = cart.items.find(
    (item) => item.product && item.product.toString() === productId
  );
  if (existingItem) {
    existingItem.quantity = Math.min(existingItem.quantity + quantity, product.stock);
  } else {
    cart.items.push({ product: product._id, quantity });
  }
  await cart.save();
  const updatedCart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  res.json({ success: true, cart: updatedCart });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return res.status(404).json({ success: false, message: 'Cart not found' });
  }
  const item = cart.items.id(req.params.id);
  if (!item) {
    return res.status(404).json({ success: false, message: 'Cart item not found' });
  }
  const product = await Product.findById(item.product);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  item.quantity = Math.min(quantity, product.stock);
  await cart.save();
  const updatedCart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  res.json({ success: true, cart: updatedCart });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    return res.status(404).json({ success: false, message: 'Cart not found' });
  }
  cart.items = cart.items.filter((item) => item._id.toString() !== req.params.id);
  await cart.save();
  const updatedCart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  res.json({ success: true, cart: updatedCart });
});

module.exports = { getCart, addToCart, updateCartItem, removeCartItem };
