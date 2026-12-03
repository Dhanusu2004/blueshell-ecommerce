const Order = require('../models/Order');
const Product = require('../models/Product');

const getDashboardStats = async () => {
  const orders = await Order.find({});
  const validOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' || o.paymentMethod === 'cod' ? o.totalAmount : 0), 0);

  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === 'pending' || o.status === 'confirmed').length;
  const deliveredOrders = orders.filter((o) => o.status === 'delivered').length;

  const totalProducts = await Product.countDocuments({});
  const lowStockProducts = await Product.find({ stock: { $lt: 10 } }).sort({ stock: 1 });

  // Revenue for the last 6 months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const monthlyOrders = await Order.find({
    createdAt: { $gte: sixMonthsAgo },
    status: { $ne: 'cancelled' },
  }).select('totalAmount createdAt');

  const monthlyRevenue = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setMonth(d.getMonth() - i);
    const start = new Date(d.getFullYear(), d.getMonth(), 1, 0, 0, 0, 0);
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 1, 0, 0, 0, 0);
    const monthOrders = monthlyOrders.filter((o) => o.createdAt >= start && o.createdAt < end);
    monthlyRevenue.push({
      month: monthNames[start.getMonth()],
      revenue: monthOrders.reduce((sum, o) => sum + (o.paymentStatus === 'paid' || o.paymentMethod === 'cod' ? o.totalAmount : 0), 0),
      orders: monthOrders.length,
    });
  }

  // Top selling products
  const topProductsAgg = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    { $unwind: '$items' },
    { $group: { _id: '$items.product', totalSold: { $sum: '$items.quantity' }, revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } } } },
    { $sort: { totalSold: -1 } },
    { $limit: 5 },
  ]);
  const topProductIds = topProductsAgg.map((t) => t._id);
  const topProducts = await Product.find({ _id: { $in: topProductIds } });

  const totalCustomers = await Order.distinct('user');

  const stats = {
    totalRevenue,
    totalOrders,
    totalProducts,
    totalCustomers: totalCustomers.length,
    pendingOrders,
    deliveredOrders,
    monthlyRevenue,
    topProducts: topProductIds.map((id, idx) => {
      const agg = topProductsAgg.find((t) => t._id.toString() === id.toString());
      const product = topProducts.find((p) => p._id.toString() === id.toString());
      return { product, sold: agg ? agg.totalSold : 0 };
    }),
    lowStockProducts,
  };

  return stats;
};

module.exports = { getDashboardStats };
