const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

/**
 * Protects private routes by verifying the Bearer JWT token
 * and attaching the authenticated user document to req.user.
 */
const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Not authorized. Please log in to continue.'));
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return next(new ApiError(401, 'Not authorized. Authentication token is missing.'));
  }

  if (!process.env.JWT_SECRET) {
    return next(new Error('JWT_SECRET is not configured in environment variables'));
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select('-password');

  if (!user) {
    return next(new ApiError(401, 'Not authorized. User account no longer exists.'));
  }

  req.user = user;
  next();
};

module.exports = { protect };
