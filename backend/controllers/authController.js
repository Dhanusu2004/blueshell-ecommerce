const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const asyncHandler = require('../utils/asyncHandler');
const bcrypt = require('bcryptjs');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const errors = req.body.errors || [];
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ success: false, message: 'Please provide your name' });
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    return res.status(400).json({ success: false, message: 'User with this email already exists' });
  }

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase(),
    password: await bcrypt.hash(password, 10),
    role: role === 'admin' ? 'admin' : 'customer',
  });

  const token = generateToken(user);
  res.status(201).json({
    success: true,
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  const isMatch = await require('bcryptjs').compare(password, user.password);
  if (!isMatch) {
    return res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
  const token = generateToken(user);
  res.json({
    success: true,
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
});

const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

const logout = asyncHandler(async (req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required' });
  }
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(200).json({ success: true, message: 'Password reset instructions sent to your email' });
  }
  const resetToken = Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  const resetExpiry = new Date(Date.now() + 60 * 60 * 1000);
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpiry = resetExpiry;
  await user.save({ timestamps: false });
  // In production an email service would send this token. It is returned in the
  // response for local development / testing convenience.
  res.json({
    success: true,
    message: 'Password reset instructions sent to your email',
    resetToken,
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { resetToken, newPassword } = req.body;
  if (!resetToken || !newPassword) {
    return res.status(400).json({ success: false, message: 'Reset token and new password are required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }
  const user = await User.findOne({
    resetPasswordToken: resetToken,
    resetPasswordExpiry: { $gt: new Date() },
  });
  if (!user) {
    return res.status(400).json({ success: false, message: 'Reset token is invalid or has expired' });
  }
  const bcrypt = require('bcryptjs');
  user.password = await bcrypt.hash(newPassword, 10);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpiry = undefined;
  await user.save({ timestamps: false });
  res.json({ success: true, message: 'Password reset successfully' });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'Current and new password are required' });
  }
  const user = await User.findById(req.user._id);
  const isMatch = await require('bcryptjs').compare(currentPassword, user.password);
  if (!isMatch) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'New password must be at least 6 characters' });
  }
  user.password = await require('bcryptjs').hash(newPassword, 10);
  await user.save({ timestamps: false });
  res.json({ success: true, message: 'Password changed successfully' });
});

module.exports = { register, login, getMe, logout, forgotPassword, resetPassword, changePassword };
