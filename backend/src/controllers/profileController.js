const User = require('../models/User');
const { AppError } = require('../middleware/errorHandler');

/**
 * GET /api/profile
 * Return the authenticated user's profile.
 */
async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select('_id name email createdAt updatedAt');
    if (!user) {
      return next(new AppError(404, 'User not found.'));
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/profile
 * Update the authenticated user's own name and/or email.
 */
async function updateProfile(req, res, next) {
  try {
    const { name, email } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return next(new AppError(404, 'User not found.'));
    }

    if (email !== undefined) {
      const normalizedEmail = email.trim().toLowerCase();
      const existing = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: req.user.id },
      });

      if (existing) {
        return next(new AppError(409, 'An account with this email already exists.'));
      }

      user.email = normalizedEmail;
    }

    if (name !== undefined) {
      user.name = name.trim();
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user,
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * PUT /api/profile/password
 * Securely change the authenticated user's password after verifying the current password.
 */
async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+passwordHash');

    if (!user) {
      return next(new AppError(404, 'User not found.'));
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return next(new AppError(401, 'Current password is incorrect.'));
    }

    user.passwordHash = await User.hashPassword(newPassword);
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
};
