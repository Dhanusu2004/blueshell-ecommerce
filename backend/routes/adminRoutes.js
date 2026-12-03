const express = require('express');
const { protect, admin } = require('../middleware/auth');
const { getAdminDashboard } = require('../controllers/adminController');

const router = express.Router();

router.get('/stats', protect, admin, getAdminDashboard);

module.exports = router;
