const jwt = require('jsonwebtoken');

const generateToken = (user) =>
  jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

module.exports = generateToken;
