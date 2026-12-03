const express = require('express');
const { protect, admin } = require('../middleware/auth');
const { createOrder, getMyOrders, getOrderById, getAllOrders, updateOrderStatus, cancelOrder, verifyPayment } = require('../controllers/orderController');

const router = express.Router();

router.post('/', protect, createOrder);
router.get('/my-orders', protect, getMyOrders);
router.get('/:id', protect, getOrderById);
router.get('/', protect, admin, getAllOrders);
router.post('/:id/cancel', protect, cancelOrder);
router.put('/:id/status', protect, admin, updateOrderStatus);
router.post('/:id/verify-payment', protect, verifyPayment);

module.exports = router;
