const express = require('express');
const { body, query, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Expense = require('../models/Expense');
const auth = require('../middleware/auth');

const router = express.Router();

// Helper to get date boundaries for a given YYYY-MM string
const getMonthBoundaries = (monthStr) => {
  let date = new Date();
  if (monthStr) {
    const [year, month] = monthStr.split('-');
    date = new Date(parseInt(year), parseInt(month) - 1, 1);
  }
  
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 1);
  return { start, end };
};

// @route   GET api/expenses
// @desc    Get paginated expenses for logged in user (with optional category & month filtering)
// @access  Private
router.get(
  '/',
  auth,
  [
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
    query('category').optional().trim(),
    query('month').optional().matches(/^\d{4}-\d{2}$/).withMessage('Month must be in YYYY-MM format'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map(err => ({ message: err.msg })) });
    }

    const page = req.query.page || 1;
    const limit = req.query.limit || 20;
    const skip = (page - 1) * limit;

    const matchQuery = { userId: new mongoose.Types.ObjectId(req.userId) };

    // Apply category filter if provided
    if (req.query.category && req.query.category !== 'All') {
      matchQuery.category = req.query.category;
    }

    // Apply month filter if provided
    if (req.query.month) {
      const { start, end } = getMonthBoundaries(req.query.month);
      matchQuery.date = { $gte: start, $lt: end };
    }

    try {
      const expenses = await Expense.find(matchQuery)
        .sort({ date: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit);

      const totalCount = await Expense.countDocuments(matchQuery);
      const totalPages = Math.ceil(totalCount / limit);

      res.json({
        expenses,
        pagination: {
          totalCount,
          totalPages,
          currentPage: page,
          limit,
        },
      });
    } catch (error) {
      console.error('Fetch expenses error:', error.message);
      res.status(500).json({ message: 'Server error retrieving expenses' });
    }
  }
);

// @route   GET api/expenses/summary
// @desc    Get aggregated expenses totals by category for a specific/current month
// @access  Private
router.get(
  '/summary',
  auth,
  [
    query('month').optional().matches(/^\d{4}-\d{2}$/).withMessage('Month must be in YYYY-MM format'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map(err => ({ message: err.msg })) });
    }

    // Default to current month if not specified
    const monthStr = req.query.month || (() => {
      const d = new Date();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      return `${d.getFullYear()}-${mm}`;
    })();

    const { start, end } = getMonthBoundaries(monthStr);

    try {
      // Aggregation pipeline to get sum per category for this user and month
      const categoriesSummary = await Expense.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(req.userId),
            date: { $gte: start, $lt: end },
          },
        },
        {
          $group: {
            _id: '$category',
            totalAmount: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        {
          $project: {
            category: '$_id',
            totalAmount: 1,
            count: 1,
            _id: 0,
          },
        },
        { $sort: { totalAmount: -1 } },
      ]);

      // Calculate total monthly expenditure
      const totalSpentResult = await Expense.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(req.userId),
            date: { $gte: start, $lt: end },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
      ]);

      const totalSpent = totalSpentResult.length > 0 ? totalSpentResult[0].total : 0;
      const totalCount = totalSpentResult.length > 0 ? totalSpentResult[0].count : 0;

      // Calculate percentages using largest-remainder method so they sum to exactly 100
      let byCategory = [];
      if (totalSpent > 0) {
        const rawPercents = categoriesSummary.map((c) => ({
          ...c,
          rawPercent: (c.totalAmount / totalSpent) * 100,
          percent: Math.floor((c.totalAmount / totalSpent) * 100 * 10) / 10,
        }));

        // Adjust so percentages sum to 100.0
        const currentSum = rawPercents.reduce((s, c) => s + c.percent, 0);
        const diff = Math.round((100 - currentSum) * 10) / 10;
        if (rawPercents.length > 0 && diff !== 0) {
          rawPercents[0].percent = Math.round((rawPercents[0].percent + diff) * 10) / 10;
        }

        byCategory = rawPercents.map(({ category, totalAmount, count, percent }) => ({
          category,
          amount: totalAmount,
          count,
          percent,
        }));
      }

      res.json({
        month: monthStr,
        total: totalSpent,
        totalSpent,
        transactionCount: totalCount,
        totalCount,
        categories: categoriesSummary,
        byCategory,
      });
    } catch (error) {
      console.error('Fetch expense summary error:', error.message);
      res.status(500).json({ message: 'Server error loading expense summary' });
    }
  }
);

// @route   GET api/expenses/trend
// @desc    Get monthly spending totals for the last N months (for bar chart)
// @access  Private
router.get(
  '/trend',
  auth,
  [
    query('months').optional().isInt({ min: 1, max: 24 }).toInt(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map(err => ({ message: err.msg })) });
    }

    const monthsBack = req.query.months || 6;
    const now = new Date();
    const startDate = new Date(now.getFullYear(), now.getMonth() - monthsBack + 1, 1);

    try {
      const trend = await Expense.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(req.userId),
            date: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$date' },
              month: { $month: '$date' },
            },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]);

      // Build full month list (fill missing months with 0)
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const result = [];

      for (let i = 0; i < monthsBack; i++) {
        const d = new Date(now.getFullYear(), now.getMonth() - monthsBack + 1 + i, 1);
        const year = d.getFullYear();
        const month = d.getMonth() + 1;
        const found = trend.find((t) => t._id.year === year && t._id.month === month);
        result.push({
          month: monthNames[month - 1],
          year,
          monthNum: month,
          total: found ? found.total : 0,
          count: found ? found.count : 0,
          isCurrent: year === now.getFullYear() && month === now.getMonth() + 1,
        });
      }

      res.json(result);
    } catch (error) {
      console.error('Fetch expense trend error:', error.message);
      res.status(500).json({ message: 'Server error loading spending trend' });
    }
  }
);

// @route   GET api/expenses/daily
// @desc    Get daily spending totals for a given month (for line/area chart)
// @access  Private
router.get(
  '/daily',
  auth,
  [
    query('month').optional().matches(/^\d{4}-\d{2}$/).withMessage('Month must be in YYYY-MM format'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map(err => ({ message: err.msg })) });
    }

    const monthStr = req.query.month || (() => {
      const d = new Date();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      return `${d.getFullYear()}-${mm}`;
    })();

    const { start, end } = getMonthBoundaries(monthStr);

    try {
      const daily = await Expense.aggregate([
        {
          $match: {
            userId: new mongoose.Types.ObjectId(req.userId),
            date: { $gte: start, $lt: end },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$date' },
              month: { $month: '$date' },
              day: { $dayOfMonth: '$date' },
            },
            total: { $sum: '$amount' },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
      ]);

      // Build full day list for the month (fill missing days with 0)
      const [year, month] = monthStr.split('-').map(Number);
      const daysInMonth = new Date(year, month, 0).getDate();
      const result = [];

      for (let day = 1; day <= daysInMonth; day++) {
        const found = daily.find((d) => d._id.day === day);
        result.push({
          date: `${monthStr}-${String(day).padStart(2, '0')}`,
          day,
          total: found ? found.total : 0,
          count: found ? found.count : 0,
        });
      }

      res.json(result);
    } catch (error) {
      console.error('Fetch daily expenses error:', error.message);
      res.status(500).json({ message: 'Server error loading daily expenses' });
    }
  }
);

// @route   POST api/expenses
// @desc    Create a new expense
// @access  Private
router.post(
  '/',
  auth,
  [
    body('category', 'A valid category is required').isIn(['Food', 'Fuel', 'Travel', 'Shopping', 'Bills', 'Others']),
    body('amount', 'Amount must be a positive number').isFloat({ min: 0.01 }),
    body('date', 'A valid date is required').isISO8601(),
    body('note').optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map(err => ({ message: err.msg })) });
    }

    const { category, amount, date, note } = req.body;

    // Validate that the date is not in the future
    const expenseDate = new Date(date);
    const today = new Date();
    if (expenseDate > today) {
      return res.status(400).json({ message: 'Expense date cannot be in the future' });
    }

    try {
      const newExpense = new Expense({
        userId: req.userId,
        category,
        amount: Number(amount),
        date: expenseDate,
        note: note || '',
      });

      const expense = await newExpense.save();
      res.status(201).json(expense);
    } catch (error) {
      console.error('Create expense error:', error.message);
      res.status(500).json({ message: 'Server error saving expense' });
    }
  }
);

// @route   PUT api/expenses/:id
// @desc    Update an expense
// @access  Private
router.put(
  '/:id',
  auth,
  [
    body('category', 'A valid category is required').isIn(['Food', 'Fuel', 'Travel', 'Shopping', 'Bills', 'Others']),
    body('amount', 'Amount must be a positive number').isFloat({ min: 0.01 }),
    body('date', 'A valid date is required').isISO8601(),
    body('note').optional().trim(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array().map(err => ({ message: err.msg })) });
    }

    const { category, amount, date, note } = req.body;

    // Validate that date is not in the future
    const expenseDate = new Date(date);
    const today = new Date();
    if (expenseDate > today) {
      return res.status(400).json({ message: 'Expense date cannot be in the future' });
    }

    try {
      let expense = await Expense.findById(req.params.id);

      if (!expense) {
        return res.status(404).json({ message: 'Expense record not found' });
      }

      // Check ownership
      if (expense.userId.toString() !== req.userId) {
        return res.status(401).json({ message: 'User not authorized' });
      }

      // Perform update
      expense = await Expense.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            category,
            amount: Number(amount),
            date: expenseDate,
            note: note || '',
          },
        },
        { new: true }
      );

      res.json(expense);
    } catch (error) {
      console.error('Update expense error:', error.message);
      if (error.kind === 'ObjectId') {
        return res.status(404).json({ message: 'Expense record not found' });
      }
      res.status(500).json({ message: 'Server error updating expense' });
    }
  }
);

// @route   DELETE api/expenses/:id
// @desc    Delete an expense
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense record not found' });
    }

    // Check ownership
    if (expense.userId.toString() !== req.userId) {
      return res.status(401).json({ message: 'User not authorized' });
    }

    await expense.deleteOne();

    res.json({ message: 'Expense record deleted successfully' });
  } catch (error) {
    console.error('Delete expense error:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Expense record not found' });
    }
    res.status(500).json({ message: 'Server error deleting expense' });
  }
});

module.exports = router;
