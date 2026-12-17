const express = require('express');
const { body } = require('express-validator');
const authenticate = require('../middleware/auth');
const { handleValidationErrors, AppError } = require('../middleware/errorHandler');
const {
  getProfile,
  updateProfile,
  changePassword,
} = require('../controllers/profileController');

const router = express.Router();

// All profile routes require a valid JWT
router.use(authenticate);

router.get('/', getProfile);

router.put(
  '/',
  [
    body('name')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Name must be between 2 and 80 characters.'),
    body('email')
      .optional()
      .trim()
      .isEmail()
      .withMessage('Please provide a valid email address.'),
    (req, _res, next) => {
      if (req.body.name === undefined && req.body.email === undefined) {
        return next(new AppError(400, 'Provide at least name or email to update.'));
      }
      return next();
    },
    handleValidationErrors,
  ],
  updateProfile
);

router.put(
  '/password',
  [
    body('currentPassword').notEmpty().withMessage('Current password is required.'),
    body('newPassword')
      .notEmpty()
      .withMessage('New password is required.')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters long.'),
    handleValidationErrors,
  ],
  changePassword
);

module.exports = router;
