const { getDashboardStats } = require('../services/statsService');
const asyncHandler = require('../utils/asyncHandler');
const { admin } = require('../middleware/auth');

const getAdminDashboard = asyncHandler(async (req, res) => {
  const stats = await getDashboardStats();
  res.json({ success: true, stats });
});

module.exports = { getAdminDashboard };
