const express = require('express');
const { protect, admin } = require('../middleware/auth');
const { getProfile, updateProfile, getAllUsers, deleteUser } = require('../controllers/userController');

const router = express.Router();

router.get('/profile', protect, getProfile);
router.put('/profile', protect, updateProfile);
router.get('/', protect, admin, getAllUsers);
router.delete('/:id', protect, admin, deleteUser);

module.exports = router;
