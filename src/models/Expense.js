// src/models/Expense.js
const mongoose = require('mongoose');

const CATEGORIES = [
  'food', 'transport', 'shopping', 'health', 'entertainment',
  'bills', 'education', 'travel', 'personal', 'home',
  'fitness', 'salary', 'freelance', 'investment', 'gift',
  'rental', 'other',
];

const expenseSchema = new mongoose.Schema(
  {
    // ── Ownership — EVERY query filters on this ───────────────────────────────
    userId: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
      index:    true,
    },

    title: {
      type:      String,
      required:  [true, 'Title is required'],
      trim:      true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },

    amount: {
      type:     Number,
      required: [true, 'Amount is required'],
      min:      [0.01, 'Amount must be greater than 0'],
    },

    type: {
      type:    String,
      enum:    { values: ['income', 'expense'], message: 'Type must be income or expense' },
      default: 'expense',
    },

    category: {
      type:    String,
      enum:    { values: CATEGORIES, message: 'Invalid category' },
      default: 'other',
    },

    date:  { type: Date, default: Date.now },
    notes: { type: String, trim: true, maxlength: [500, 'Notes: max 500 chars'], default: '' },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => { delete ret.__v; return ret; } },
  }
);

// Compound indexes — fast per-user queries
expenseSchema.index({ userId: 1, date: -1 });
expenseSchema.index({ userId: 1, type: 1 });
expenseSchema.index({ userId: 1, category: 1 });

module.exports = mongoose.model('Expense', expenseSchema);
