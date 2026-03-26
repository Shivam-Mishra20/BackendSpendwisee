// src/store/index.js  (replace existing store in Expo project)
// Replaces local SQLite with real backend API calls.
// Drop-in replacement — same interface as the old store.
import { create } from 'zustand';
import { expenseAPI } from '../services/api';

// ── Transaction Store ──────────────────────────────────────────────────────────
export const useTransactionStore = create((set, get) => ({
  transactions:         [],
  filteredTransactions: [],
  isLoading:            false,
  error:                null,

  // Load all transactions from backend
  loadTransactions: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await expenseAPI.getAll({ limit: 500, sort: '-date' });
      const transactions = res.data.expenses;
      set({ transactions, filteredTransactions: transactions, isLoading: false });
    } catch (e) {
      set({ error: e.message, isLoading: false });
    }
  },

  // Add new transaction
  addTransaction: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const res = await expenseAPI.create({
        title:    data.notes || data.category,
        amount:   data.amount,
        type:     data.type,
        category: data.category,
        date:     data.date,
        notes:    data.notes || '',
      });
      const newTx = _mapExpenseToTransaction(res.data);
      set((state) => ({
        transactions:         [newTx, ...state.transactions],
        filteredTransactions: [newTx, ...state.filteredTransactions],
        isLoading: false,
      }));
      return newTx;
    } catch (e) {
      set({ error: e.message, isLoading: false });
      throw e;
    }
  },

  // Update existing transaction
  updateTransaction: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const res = await expenseAPI.update(id, {
        ...(data.notes     !== undefined && { title: data.notes || data.category }),
        ...(data.amount    !== undefined && { amount: data.amount }),
        ...(data.type      !== undefined && { type: data.type }),
        ...(data.category  !== undefined && { category: data.category }),
        ...(data.date      !== undefined && { date: data.date }),
        ...(data.notes     !== undefined && { notes: data.notes }),
      });
      const updated = _mapExpenseToTransaction(res.data);
      set((state) => ({
        transactions:         state.transactions.map((t) => t.id === id ? updated : t),
        filteredTransactions: state.filteredTransactions.map((t) => t.id === id ? updated : t),
        isLoading: false,
      }));
    } catch (e) {
      set({ error: e.message, isLoading: false });
      throw e;
    }
  },

  // Delete transaction
  deleteTransaction: async (id) => {
    try {
      await expenseAPI.delete(id);
      set((state) => ({
        transactions:         state.transactions.filter((t) => t.id !== id),
        filteredTransactions: state.filteredTransactions.filter((t) => t.id !== id),
      }));
    } catch (e) {
      set({ error: e.message });
      throw e;
    }
  },

  // Client-side search (filter already-loaded data)
  searchTransactions: (query) => {
    const q = query.toLowerCase();
    set((state) => ({
      filteredTransactions: state.transactions.filter(
        (t) =>
          t.category.includes(q) ||
          (t.notes || '').toLowerCase().includes(q) ||
          String(t.amount).includes(q)
      ),
    }));
  },

  // Client-side filter by date range + category
  filterTransactions: (startDate, endDate, category) => {
    set((state) => ({
      filteredTransactions: state.transactions.filter((t) => {
        const d = new Date(t.date);
        const inRange =
          (!startDate || d >= new Date(startDate)) &&
          (!endDate   || d <= new Date(endDate));
        const inCat = !category || t.category === category;
        return inRange && inCat;
      }),
    }));
  },

  resetFilter: () =>
    set((state) => ({ filteredTransactions: state.transactions })),
}));

// ── Budget Store ───────────────────────────────────────────────────────────────
// Budgets remain local for now (can be moved to backend as needed)
export const useBudgetStore = create((set) => ({
  budgets:   [],
  isLoading: false,

  loadBudgets: async () => set({ budgets: [], isLoading: false }),

  upsertBudget: async (data) => {
    set((state) => {
      const existing = state.budgets.find(
        (b) => b.category === data.category && b.month === data.month
      );
      if (existing) {
        return {
          budgets: state.budgets.map((b) =>
            b.id === existing.id ? { ...b, amount: data.amount } : b
          ),
        };
      }
      return {
        budgets: [...state.budgets, { ...data, id: Date.now().toString() }],
      };
    });
  },

  deleteBudget: async (id) =>
    set((state) => ({ budgets: state.budgets.filter((b) => b.id !== id) })),
}));

// ── Settings Store (unchanged) ────────────────────────────────────────────────
export const useSettingsStore = create((set) => ({
  theme:                'dark',
  currency:             'INR',
  notificationsEnabled: false,

  setTheme:                (theme) => set({ theme }),
  setCurrency:             (currency) => set({ currency }),
  setNotificationsEnabled: (v) => set({ notificationsEnabled: v }),
  loadSettings:            async () => {},
}));

// ── Helper: map backend Expense → frontend Transaction shape ──────────────────
function _mapExpenseToTransaction(expense) {
  return {
    id:         expense._id,
    amount:     expense.amount,
    type:       expense.type,
    category:   expense.category,
    date:       expense.date,
    notes:      expense.notes || expense.title || '',
    receiptUri: expense.receiptUrl || null,
    createdAt:  expense.createdAt,
  };
}
