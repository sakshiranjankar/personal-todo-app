const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { AppError } = require('./errorHandler');

/**
 * Verify JWT bearer token and attach authenticated user info to req.user.
 * Rejects missing, invalid, or expired tokens without trusting client-supplied user IDs.
 */
async function authenticate(req, _res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError(401, 'Authentication required. Please provide a Bearer token.'));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError(401, 'Authentication token is missing.'));
    }

    if (!process.env.JWT_SECRET) {
      return next(new AppError(500, 'Server authentication configuration is missing.'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('_id name email createdAt');

    if (!user) {
      return next(new AppError(401, 'Authenticated user no longer exists.'));
    }

    req.user = {
      id: user._id.toString(),
      _id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    };

    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(new AppError(401, 'Authentication token has expired.'));
    }
    if (err.name === 'JsonWebTokenError') {
      return next(new AppError(401, 'Invalid authentication token.'));
    }
    return next(err);
  }
}

module.exports = authenticate;
