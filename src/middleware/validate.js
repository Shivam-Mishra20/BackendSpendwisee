// src/middleware/validate.js
const { body, param, validationResult } = require('express-validator');

// Run accumulated rules and short-circuit with 400 if any fail
const handleErrors = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors:  result.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const CATEGORIES = [
  'food', 'transport', 'shopping', 'health', 'entertainment',
  'bills', 'education', 'travel', 'personal', 'home',
  'fitness', 'salary', 'freelance', 'investment', 'gift',
  'rental', 'other',
];

// ── Auth ──────────────────────────────────────────────────────────────────────
const validateRegister = [
  body('name').trim().notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 60 }).withMessage('Name: 2–60 characters'),
  body('email').trim().notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required')
    .isLength({ min: 8 }).withMessage('Password: minimum 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase and a number'),
  handleErrors,
];

const validateLogin = [
  body('email').trim().notEmpty().withMessage('Email required').isEmail().normalizeEmail(),
  body('password').notEmpty().withMessage('Password required'),
  handleErrors,
];

// ── Expenses ──────────────────────────────────────────────────────────────────
const validateCreateExpense = [
  body('title').trim().notEmpty().withMessage('Title is required')
    .isLength({ max: 120 }).withMessage('Title: max 120 characters'),
  body('amount').notEmpty().withMessage('Amount is required')
    .isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('type').notEmpty().withMessage('Type is required')
    .isIn(['income', 'expense']).withMessage('Type: income or expense'),
  body('category').notEmpty().withMessage('Category is required')
    .isIn(CATEGORIES).withMessage('Invalid category'),
  body('date').optional().isISO8601().withMessage('Invalid date'),
  body('notes').optional().trim().isLength({ max: 500 }).withMessage('Notes: max 500 characters'),
  handleErrors,
];

const validateUpdateExpense = [
  param('id').isMongoId().withMessage('Invalid expense ID'),
  body('title').optional().trim().notEmpty().withMessage('Title cannot be empty')
    .isLength({ max: 120 }).withMessage('Title: max 120 characters'),
  body('amount').optional().isFloat({ min: 0.01 }).withMessage('Amount must be > 0'),
  body('type').optional().isIn(['income', 'expense']).withMessage('Type: income or expense'),
  body('category').optional().isIn(CATEGORIES).withMessage('Invalid category'),
  body('date').optional().isISO8601().withMessage('Invalid date'),
  body('notes').optional().trim().isLength({ max: 500 }).withMessage('Notes: max 500 chars'),
  handleErrors,
];

const validateMongoId = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  handleErrors,
];

module.exports = { validateRegister, validateLogin, validateCreateExpense, validateUpdateExpense, validateMongoId };
