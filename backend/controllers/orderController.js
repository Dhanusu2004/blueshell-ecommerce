const Razorpay = require('razorpay');
const crypto = require('crypto');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const asyncHandler = require('../utils/asyncHandler');
const { protect } = require('../middleware/auth');

const SHIPPING_FEE = 9.99;
const FREE_SHIPPING_THRESHOLD = 100;

const createOrder = asyncHandler(async (req, res) => {
  const user = req.user;
  const { items, shippingAddress, paymentMethod } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ success: false, message: 'Order items are required' });
  }
  if (!shippingAddress || !shippingAddress.name || !shippingAddress.email) {
    return res.status(400).json({ success: false, message: 'Shipping address is required' });
  }
  if (!paymentMethod || !['cod', 'online'].includes(paymentMethod)) {
    return res.status(400).json({ success: false, message: 'Payment method must be cod or online' });
  }

  const orderItems = [];
  let totalAmount = 0;
  for (const item of items) {
    const product = await Product.findById(item.productId);
    if (!product) {
      return res.status(400).json({ success: false, message: `Product ${item.productId} not found` });
    }
    if (product.stock < item.quantity) {
      return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });
    }
    orderItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      image: product.image,
    });
    totalAmount += product.price * item.quantity;
  }
  const shippingAmount = totalAmount > 0 && totalAmount < FREE_SHIPPING_THRESHOLD ? SHIPPING_FEE : 0;
  const taxAmount = 0;
  totalAmount = Math.round((totalAmount + shippingAmount + taxAmount) * 100) / 100;

  const order = await Order.create({
    user: user._id,
    items: orderItems,
    shippingAddress,
    paymentMethod,
    paymentStatus: 'pending',
    status: 'pending',
    totalAmount,
    shippingAmount,
    taxAmount,
  });

  if (paymentMethod === 'online') {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (keyId && keySecret) {
      try {
        const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
        const amountInPaise = Math.round(totalAmount * 100);
        const rzpOrder = await razorpay.orders.create({
          amount: amountInPaise,
          currency: 'INR',
          receipt: `blueshell_${order._id}`,
          notes: { orderId: String(order._id) },
        });
        order.paymentStatus = 'pending';
        await order.save({ timestamps: false });
        return res.json({
          success: true,
          order,
          razorpayOrderId: rzpOrder.id,
          amount: rzpOrder.amount,
        });
      } catch (error) {
        order.paymentStatus = 'failed';
        await order.save({ timestamps: false });
        return res.status(500).json({ success: false, message: 'Payment gateway error, please try again' });
      }
    }
    return res.status(400).json({ success: false, message: 'Online payment is not configured on the server' });
  }

  // Decrement stock and clear purchased cart items
  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
  }
  if (req.body.clearCart !== false) {
    await Cart.findOneAndUpdate(
      { user: user._id },
      { $pull: { items: { product: { $in: orderItems.map((i) => i.product) } } } }
    );
  }

  res.status(201).json({ success: true, order });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  const isAdmin = req.user && req.user.role === 'admin';
  const isOwner = order.user && order.user.toString() === req.user._id.toString();
  if (!isAdmin && !isOwner) {
    return res.status(403).json({ success: false, message: 'Not authorized to view this order' });
  }
  res.json({ success: true, order });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({}).sort({ createdAt: -1 });
  res.json({ success: true, orders });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const allowedStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  if (!status || !allowedStatuses.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid order status' });
  }
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  order.status = status;
  if (status === 'cancelled') {
    order.paymentStatus = 'failed';
  }
  await order.save({ timestamps: false });

  if (status === 'cancelled') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
    }
  }
  res.json({ success: true, order });
});

const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  const isAdmin = req.user && req.user.role === 'admin';
  const isOwner = order.user && order.user.toString() === req.user._id.toString();
  if (!isAdmin && !isOwner) {
    return res.status(403).json({ success: false, message: 'Not authorized to cancel this order' });
  }
  if (order.status !== 'pending' && order.status !== 'confirmed') {
    return res.status(400).json({ success: false, message: 'Order cannot be cancelled at this stage' });
  }
  order.status = 'cancelled';
  order.paymentStatus = 'failed';
  await order.save({ timestamps: false });
  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
  }
  res.json({ success: true, order });
});

const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpayOrderId, paymentId, signature } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return res.status(400).json({ success: false, message: 'Payment gateway is not configured' });
  }
  const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const rzpOrder = await razorpay.orders.fetch(razorpayOrderId);
  if (rzpOrder.status !== 'paid') {
    return res.status(400).json({ success: false, message: 'Payment not completed' });
  }
  if (signature) {
    const expectedSignature = crypto
      .createHmac('sha256', keySecret)
      .update(`${rzpOrder.id}|${rzpOrder.status}|${rzpOrder.currency}|${rzpOrder.created_at}`)
      .digest('hex');
    const isValid = expectedSignature === signature;
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }
  }
  order.paymentStatus = 'paid';
  order.status = 'confirmed';
  await order.save({ timestamps: false });

  for (const item of order.items) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
  }
  await Cart.findOneAndUpdate(
    { user: order.user },
    { $pull: { items: { product: { $in: order.items.map((i) => i.product) } } } }
  );
  res.json({ success: true, order });
});

module.exports = { createOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus, cancelOrder, verifyPayment };
