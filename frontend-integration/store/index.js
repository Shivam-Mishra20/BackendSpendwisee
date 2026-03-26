// ─────────────────────────────────────────────────────────────────────────────
// COPY TO: src/store/index.js  in your Expo project
// Replaces the local SQLite store with real API calls.
// Same external interface — components need no changes.
// ─────────────────────────────────────────────────────────────────────────────
import { create } from 'zustand';
import { expenseAPI } from '../services/api';

// ── Transaction Store ──────────────────────────────────────────────────────────
export const useTransactionStore = create((set, get) => ({
  transactions:         [],
  filteredTransactions: [],
  isLoading:            false,
  error:                null,

  // Load all transactions from backend for the logged-in user
  loadTransactions: async (params = {}) => {
    set({ isLoading: true, error: null });
    try {
      const res = await expenseAPI.getAll({ limit: 500, sort: '-date', ...params });
      // Map backend shape → frontend shape
      const transactions = res.data.expenses.map(mapExpense);
      set({ transactions, filteredTransactions: transactions, isLoading: false });
    } catch (e) {
      set({ error: e.message, isLoading: false });
    }
  },

  // Add transaction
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
      const tx = mapExpense(res.data);
      set((s) => ({
        transactions:         [tx, ...s.transactions],
        filteredTransactions: [tx, ...s.filteredTransactions],
        isLoading: false,
      }));
      return tx;
    } catch (e) {
      set({ error: e.message, isLoading: false });
      throw e;
    }
  },

  // Update transaction
  updateTransaction: async (id, data) => {
    try {
      const res = await expenseAPI.update(id, {
        ...(data.notes     !== undefined && { title: data.notes || data.category }),
        ...(data.amount    !== undefined && { amount: data.amount }),
        ...(data.type      !== undefined && { type: data.type }),
        ...(data.category  !== undefined && { category: data.category }),
        ...(data.date      !== undefined && { date: data.date }),
        ...(data.notes     !== undefined && { notes: data.notes }),
      });
      const updated = mapExpense(res.data);
      const replace = (arr) => arr.map((t) => t.id === id ? updated : t);
      set((s) => ({
        transactions:         replace(s.transactions),
        filteredTransactions: replace(s.filteredTransactions),
      }));
    } catch (e) {
      set({ error: e.message });
      throw e;
    }
  },

  // Delete transaction
  deleteTransaction: async (id) => {
    try {
      await expenseAPI.delete(id);
      const remove = (arr) => arr.filter((t) => t.id !== id);
      set((s) => ({
        transactions:         remove(s.transactions),
        filteredTransactions: remove(s.filteredTransactions),
      }));
    } catch (e) {
      set({ error: e.message });
      throw e;
    }
  },

  // Client-side text search across loaded data
  searchTransactions: (query) => {
    const q = query.toLowerCase();
    set((s) => ({
      filteredTransactions: s.transactions.filter(
        (t) =>
          t.category.includes(q) ||
          (t.notes || '').toLowerCase().includes(q) ||
          String(t.amount).includes(q)
      ),
    }));
  },

  resetFilter: () =>
    set((s) => ({ filteredTransactions: s.transactions })),
}));

// ── Budget Store (local until you add a budget API) ────────────────────────────
export const useBudgetStore = create((set) => ({
  budgets:   [],
  isLoading: false,

  loadBudgets: async () => set({ budgets: [], isLoading: false }),

  upsertBudget: async (data) => {
    set((s) => {
      const idx = s.budgets.findIndex(
        (b) => b.category === data.category && b.month === data.month
      );
      if (idx >= 0) {
        const updated = [...s.budgets];
        updated[idx]  = { ...updated[idx], amount: data.amount };
        return { budgets: updated };
      }
      return { budgets: [...s.budgets, { ...data, id: String(Date.now()) }] };
    });
  },

  deleteBudget: async (id) =>
    set((s) => ({ budgets: s.budgets.filter((b) => b.id !== id) })),
}));

// ── Settings Store ─────────────────────────────────────────────────────────────
export const useSettingsStore = create((set) => ({
  theme:                'dark',
  currency:             'INR',
  notificationsEnabled: false,

  setTheme:                (theme)    => set({ theme }),
  setCurrency:             (currency) => set({ currency }),
  setNotificationsEnabled: (v)        => set({ notificationsEnabled: v }),
  loadSettings:            async ()   => {},
}));

// ── Map backend Expense → frontend Transaction shape ──────────────────────────
function mapExpense(e) {
  return {
    id:        e._id,
    amount:    e.amount,
    type:      e.type,
    category:  e.category,
    date:      e.date,
    notes:     e.notes || e.title || '',
    createdAt: e.createdAt,
  };
}
