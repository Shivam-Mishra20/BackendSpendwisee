// src/routes/expenses.js
const router = require('express').Router();
const {
  getExpenses, getExpenseById, createExpense,
  updateExpense, deleteExpense, getExpenseSummary,
} = require('../controllers/expenseController');
const { protect } = require('../middleware/auth');
const { validateCreateExpense, validateUpdateExpense, validateMongoId } = require('../middleware/validate');

// Every expense route requires a valid JWT
router.use(protect);

router.get(    '/summary',  getExpenseSummary);         // MUST be before /:id
router.get(    '/',         getExpenses);
router.post(   '/',         validateCreateExpense, createExpense);
router.get(    '/:id',      validateMongoId,       getExpenseById);
router.put(    '/:id',      validateUpdateExpense, updateExpense);
router.delete( '/:id',      validateMongoId,       deleteExpense);

module.exports = router;
