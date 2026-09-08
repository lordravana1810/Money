import { Expense, Payment, RecurringExpense, UserSettings } from '../types';

const API_BASE = '/api';

export interface BootstrapData {
  expenses: Expense[];
  payments: Payment[];
  recurringExpenses: RecurringExpense[];
  settings: UserSettings | null;
}

export const api = {
  // Bootstrap
  getBootstrapData: async (): Promise<BootstrapData> => {
    const res = await fetch(`${API_BASE}/bootstrap`);
    if (!res.ok) throw new Error('Failed to fetch bootstrap data');
    return res.json();
  },

  // Expenses
  getExpenses: async (): Promise<Expense[]> => {
    const res = await fetch(`${API_BASE}/expenses`);
    if (!res.ok) throw new Error('Failed to fetch expenses');
    return res.json();
  },

  addExpense: async (expense: Omit<Expense, 'id'>): Promise<Expense> => {
    const res = await fetch(`${API_BASE}/expenses`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expense),
    });
    if (!res.ok) throw new Error('Failed to add expense');
    return res.json();
  },

  updateExpense: async (id: string, expense: Partial<Expense>): Promise<Expense> => {
    const res = await fetch(`${API_BASE}/expenses/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(expense),
    });
    if (!res.ok) throw new Error('Failed to update expense');
    return res.json();
  },

  deleteExpense: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/expenses/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete expense');
  },

  // Payments
  getPayments: async (): Promise<Payment[]> => {
    const res = await fetch(`${API_BASE}/payments`);
    if (!res.ok) throw new Error('Failed to fetch payments');
    return res.json();
  },

  addPayment: async (payment: Omit<Payment, 'id'>): Promise<Payment> => {
    const res = await fetch(`${API_BASE}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payment),
    });
    if (!res.ok) throw new Error('Failed to add payment');
    return res.json();
  },

  updatePayment: async (id: string, payment: Partial<Payment>): Promise<Payment> => {
    const res = await fetch(`${API_BASE}/payments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payment),
    });
    if (!res.ok) throw new Error('Failed to update payment');
    return res.json();
  },

  togglePaymentPaid: async (id: string, month: string): Promise<Payment> => {
    const res = await fetch(`${API_BASE}/payments/${id}/toggle-paid`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ month }),
    });
    if (!res.ok) throw new Error('Failed to toggle payment paid status');
    return res.json();
  },

  deletePayment: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/payments/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete payment');
  },

  // Recurring Expenses
  getRecurring: async (): Promise<RecurringExpense[]> => {
    const res = await fetch(`${API_BASE}/recurring`);
    if (!res.ok) throw new Error('Failed to fetch recurring expenses');
    return res.json();
  },

  addRecurring: async (item: Omit<RecurringExpense, 'id'>): Promise<RecurringExpense> => {
    const res = await fetch(`${API_BASE}/recurring`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(item),
    });
    if (!res.ok) throw new Error('Failed to add recurring expense');
    return res.json();
  },

  deleteRecurring: async (id: string): Promise<void> => {
    const res = await fetch(`${API_BASE}/recurring/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Failed to delete recurring expense');
  },

  // User Settings
  getSettings: async (): Promise<UserSettings> => {
    const res = await fetch(`${API_BASE}/settings`);
    if (!res.ok) throw new Error('Failed to fetch settings');
    return res.json();
  },

  updateSettings: async (settings: Partial<UserSettings>): Promise<UserSettings> => {
    const res = await fetch(`${API_BASE}/settings`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings),
    });
    if (!res.ok) throw new Error('Failed to update settings');
    return res.json();
  },

  // Reset & Import
  resetData: async (): Promise<void> => {
    const res = await fetch(`${API_BASE}/reset`, { method: 'POST' });
    if (!res.ok) throw new Error('Failed to reset database');
  },

  importData: async (data: {
    expenses?: Expense[];
    payments?: Payment[];
    recurringExpenses?: RecurringExpense[];
    settings?: UserSettings;
  }): Promise<void> => {
    const res = await fetch(`${API_BASE}/import`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to import data');
  },
};
