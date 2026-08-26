export type ExpenseCategory =
  | 'Food'
  | 'Travel'
  | 'Shopping'
  | 'Bills'
  | 'Subscriptions'
  | 'Health'
  | 'Entertainment'
  | 'Education'
  | 'Family'
  | 'Personal'
  | 'Other';

export type PaymentMethod =
  | 'Cash'
  | 'UPI'
  | 'Debit Card'
  | 'Credit Card'
  | 'Bank Transfer'
  | 'Other';

export interface Expense {
  id: string;
  amount: number;
  category: ExpenseCategory;
  description: string;
  date: string; // YYYY-MM-DD format
  paymentMethod: PaymentMethod;
  note?: string;
  recurring?: boolean;
}

export interface Payment {
  id: string;
  name: string;
  amount: number;
  dueDay: number; // 1-31
  dueDate?: string; // YYYY-MM-DD for one-time payments
  frequency: 'Monthly' | 'Quarterly' | 'Yearly' | 'Once';
  status?: 'paid' | 'upcoming' | 'unpaid';
  paidMonths?: string[]; // Array of 'YYYY-MM' strings representing months where this payment is marked paid
  category?: string;
}

export interface RecurringExpense {
  id: string;
  name: string;
  amount: number;
  dueDay: number;
  frequency: string;
  category: ExpenseCategory;
}

export interface UserSettings {
  userName: string;
  monthlyIncome: number;
  monthlyBudget: number;
  currency: string;
}

export type ActiveTab =
  | 'overview'
  | 'expenses'
  | 'payments'
  | 'calendar'
  | 'reports'
  | 'settings';

export type DateFilter = 'all' | 'today' | 'week' | 'month';
