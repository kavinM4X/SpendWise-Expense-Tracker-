const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

// @route   POST api/auth/register
// @desc    Register a user
// @access  Public
router.post(
  '/register',
  authLimiter,
  [
    body('name', 'Name is required and cannot be empty').trim().notEmpty(),
    body('phone', 'Please enter a valid 10-digit phone number').isLength({ min: 10, max: 10 }).isNumeric(),
    body('password', 'Password must be at least 6 characters').isLength({ min: 6 }),
    body('confirmPassword', 'Confirm password is required').notEmpty(),
    body('email').optional({ checkFalsy: true }).isEmail().withMessage('Please enter a valid email address'),
  ],
  async (req, res) => {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map(err => ({ message: err.msg })) });
    }

    const { name, phone, password, confirmPassword, email } = req.body;

    // Validate password confirmation
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }

    try {
      // Check if user already exists
      let user = await User.findOne({ phone });
      if (user) {
        return res.status(400).json({ message: 'A user with this phone number already exists' });
      }

      // Create new user and hash password (bcrypt with 10 salt rounds)
      user = new User({
        name,
        phone,
        email: email || '',
        passwordHash: '',
      });

      const salt = await bcrypt.genSalt(10);
      user.passwordHash = await bcrypt.hash(password, salt);

      await user.save();

      // Return JWT (expiry 7 days)
      const payload = { userId: user._id };
      jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
        if (err) throw err;
        res.status(201).json({
          token,
          user: {
            id: user._id,
            name: user.name,
            phone: user.phone,
            email: user.email,
            monthlyBudget: user.monthlyBudget,
          },
        });
      });
    } catch (error) {
      console.error('Registration error:', error.message);
      res.status(500).json({ message: 'Server error during registration' });
    }
  }
);

// @route   POST api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post(
  '/login',
  authLimiter,
  [
    body('phone', 'Please enter a valid 10-digit phone number').isLength({ min: 10, max: 10 }).isNumeric(),
    body('password', 'Password is required').notEmpty(),
  ],
  async (req, res) => {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map(err => ({ message: err.msg })) });
    }

    const { phone, password } = req.body;

    try {
      // Check for user
      const user = await User.findOne({ phone });
      if (!user) {
        return res.status(400).json({ message: 'Invalid phone number or password' });
      }

      // Check password
      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return res.status(400).json({ message: 'Invalid phone number or password' });
      }

      // Return JWT (expiry 7 days)
      const payload = { userId: user._id };
      jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' }, (err, token) => {
        if (err) throw err;
        res.json({
          token,
          user: {
            id: user._id,
            name: user.name,
            phone: user.phone,
            email: user.email,
            monthlyBudget: user.monthlyBudget,
          },
        });
      });
    } catch (error) {
      console.error('Login error:', error.message);
      res.status(500).json({ message: 'Server error during login' });
    }
  }
);

// @route   GET api/auth/me
// @desc    Get current user details
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-passwordHash');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Fetch user error:', error.message);
    res.status(500).json({ message: 'Server error retrieving profile details' });
  }
});

module.exports = router;
