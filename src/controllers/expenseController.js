// src/controllers/expenseController.js
const Expense = require('../models/Expense');

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/expenses
// userId is ALWAYS taken from the verified JWT — never from the request body.
// Supports: ?type  ?category  ?month=YYYY-MM  ?startDate  ?endDate
//           ?page  ?limit  ?sort (-date|date|-amount|amount)
// ─────────────────────────────────────────────────────────────────────────────
const getExpenses = async (req, res, next) => {
  try {
    const {
      type, category, month, startDate, endDate,
      page = 1, limit = 500, sort = '-date',
    } = req.query;

    const filter = { userId: req.userId }; // ← ownership filter — never omit this

    if (type && ['income','expense'].includes(type)) filter.type = type;
    if (category) filter.category = category;

    if (month) {
      const start = new Date(`${month}-01T00:00:00.000Z`);
      const end   = new Date(start);
      end.setUTCMonth(end.getUTCMonth() + 1);
      filter.date = { $gte: start, $lt: end };
    } else if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate)   filter.date.$lte = new Date(endDate);
    }

    const pageNum  = Math.max(1, parseInt(page, 10));
    const limitNum = Math.min(500, Math.max(1, parseInt(limit, 10)));
    const skip     = (pageNum - 1) * limitNum;
    const sortMap  = { '-date': { date:-1 }, date:{ date:1 }, '-amount':{ amount:-1 }, amount:{ amount:1 } };

    const [expenses, total] = await Promise.all([
      Expense.find(filter).sort(sortMap[sort] || { date: -1 }).skip(skip).limit(limitNum).lean(),
      Expense.countDocuments(filter),
    ]);

    // Income / expense totals for the UI summary cards
    const agg = await Expense.aggregate([
      { $match: filter },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]);
    const summary = { income: 0, expense: 0, balance: 0, count: 0 };
    agg.forEach((s) => { summary[s._id] = s.total; summary.count += s.count; });
    summary.balance = summary.income - summary.expense;

    res.status(200).json({
      success: true,
      data: {
        expenses,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
          hasMore: pageNum * limitNum < total,
        },
        summary,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/expenses/:id
const getExpenseById = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({ _id: req.params.id, userId: req.userId });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found.' });
    res.status(200).json({ success: true, data: expense });
  } catch (err) {
    next(err);
  }
};

// POST /api/expenses
const createExpense = async (req, res, next) => {
  try {
    const { title, amount, type, category, date, notes } = req.body;
    const expense = await Expense.create({
      userId:   req.userId, // always from JWT
      title,
      amount,
      type:     type     || 'expense',
      category: category || 'other',
      date:     date ? new Date(date) : new Date(),
      notes:    notes || '',
    });
    res.status(201).json({ success: true, message: 'Expense created.', data: expense });
  } catch (err) {
    next(err);
  }
};

// PUT /api/expenses/:id
const updateExpense = async (req, res, next) => {
  try {
    const { title, amount, type, category, date, notes } = req.body;
    const updates = {};
    if (title    !== undefined) updates.title    = title;
    if (amount   !== undefined) updates.amount   = amount;
    if (type     !== undefined) updates.type     = type;
    if (category !== undefined) updates.category = category;
    if (date     !== undefined) updates.date     = new Date(date);
    if (notes    !== undefined) updates.notes    = notes;

    if (!Object.keys(updates).length) {
      return res.status(400).json({ success: false, message: 'No fields to update.' });
    }

    // Ownership check embedded in the filter — atomic + secure
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found or permission denied.' });

    res.status(200).json({ success: true, message: 'Expense updated.', data: expense });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/expenses/:id
const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!expense) return res.status(404).json({ success: false, message: 'Expense not found or permission denied.' });
    res.status(200).json({ success: true, message: 'Expense deleted.' });
  } catch (err) {
    next(err);
  }
};

// GET /api/expenses/summary  — monthly + category breakdown for Analytics screen
const getExpenseSummary = async (req, res, next) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    const userId    = req.userId;
    const yearStart = new Date(`${year}-01-01T00:00:00.000Z`);
    const yearEnd   = new Date(`${year}-12-31T23:59:59.999Z`);

    const [monthly, byCategory] = await Promise.all([
      Expense.aggregate([
        { $match: { userId, date: { $gte: yearStart, $lte: yearEnd } } },
        { $group: { _id: { month: { $month: '$date' }, type: '$type' }, total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { '_id.month': 1 } },
      ]),
      Expense.aggregate([
        { $match: { userId, type: 'expense' } },
        { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
        { $limit: 10 },
      ]),
    ]);

    res.status(200).json({ success: true, data: { monthly, byCategory, year: Number(year) } });
  } catch (err) {
    next(err);
  }
};

module.exports = { getExpenses, getExpenseById, createExpense, updateExpense, deleteExpense, getExpenseSummary };
