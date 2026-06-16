const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   PUT api/users/me
// @desc    Update user profile details
// @access  Private
router.put(
  '/me',
  auth,
  [
    body('name', 'Name is required').trim().notEmpty(),
    body('phone', 'Please enter a valid 10-digit phone number').isLength({ min: 10, max: 10 }).isNumeric(),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Please enter a valid email address'),
    body('monthlyBudget', 'Monthly budget must be a positive number').optional().isFloat({ min: 0 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map(err => ({ message: err.msg })) });
    }

    const { name, phone, email, monthlyBudget } = req.body;

    try {
      // Check if phone number is already in use by another user
      const existingUser = await User.findOne({ phone });
      if (existingUser && existingUser._id.toString() !== req.userId) {
        return res.status(400).json({ message: 'This phone number is already registered by another user' });
      }

      const updatedFields = {
        name,
        phone,
        email: email || '',
        monthlyBudget: monthlyBudget !== undefined ? Number(monthlyBudget) : 0,
      };

      const user = await User.findByIdAndUpdate(
        req.userId,
        { $set: updatedFields },
        { new: true }
      ).select('-passwordHash');

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json(user);
    } catch (error) {
      console.error('Update profile error:', error.message);
      res.status(500).json({ message: 'Server error updating profile details' });
    }
  }
);

// @route   PUT api/users/change-password
// @desc    Update user password
// @access  Private
router.put(
  '/change-password',
  auth,
  [
    body('currentPassword', 'Current password is required').notEmpty(),
    body('newPassword', 'New password must be at least 6 characters').isLength({ min: 6 }),
    body('confirmPassword', 'Confirm password is required').notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map(err => ({ message: err.msg })) });
    }

    const { currentPassword, newPassword, confirmPassword } = req.body;

    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'New passwords do not match' });
    }

    try {
      const user = await User.findById(req.userId);
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Check current password
      const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isMatch) {
        return res.status(400).json({ message: 'Incorrect current password' });
      }

      // Hash and set new password
      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(newPassword, salt);
      await user.save();

      res.json({ message: 'Password updated successfully' });
    } catch (error) {
      console.error('Change password error:', error.message);
      res.status(500).json({ message: 'Server error changing password' });
    }
  }
);

module.exports = router;
