const { validationResult } = require('express-validator');

class AppError extends Error {
  /**
   * Structured application error with HTTP status code and optional validation details.
   */
  constructor(statusCode, message, errors = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.name = 'AppError';
  }
}

/**
 * Check express-validator results and forward a 400 AppError if validation failed.
 */
function handleValidationErrors(req, _res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formatted = result.array().map((item) => ({
    field: item.path || item.param,
    message: item.msg,
  }));

  return next(new AppError(400, formatted[0].message, formatted));
}

/**
 * 404 handler for unmatched API endpoints.
 */
function notFoundHandler(req, _res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

/**
 * Centralized Express error handler.
 */
function errorHandler(err, _req, res, _next) {
  // Invalid MongoDB ObjectId cast
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format.',
    });
  }

  // Mongoose schema validation error
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    return res.status(400).json({
      success: false,
      message: errors[0]?.message || 'Validation failed.',
      errors,
    });
  }

  // MongoDB duplicate key error (e.g., duplicate email)
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    const message =
      field === 'email'
        ? 'An account with this email already exists.'
        : `Duplicate value for ${field}.`;
    return res.status(409).json({
      success: false,
      message,
    });
  }

  // JWT errors if thrown outside auth middleware
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: err.name === 'TokenExpiredError' ? 'Token expired.' : 'Invalid token.',
    });
  }

  const statusCode = err.statusCode || 500;
  const response = {
    success: false,
    message: statusCode >= 500 ? 'Internal server error.' : err.message,
  };

  if (err.errors) {
    response.errors = err.errors;
  }

  if (statusCode >= 500) {
    console.error('Unhandled server error:', err);
  }

  return res.status(statusCode).json(response);
}

module.exports = {
  AppError,
  handleValidationErrors,
  notFoundHandler,
  errorHandler,
};
