import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Expense,
  Payment,
  UserSettings,
  RecurringExpense,
  ActiveTab,
} from '../types';
import {
  INITIAL_EXPENSES,
  INITIAL_PAYMENTS,
  INITIAL_SETTINGS,
  INITIAL_RECURRING_EXPENSES,
  JULY_2026_EXPENSES,
} from '../utils/seedData';
import { format } from 'date-fns';

interface FinanceContextType {
  expenses: Expense[];
  payments: Payment[];
  recurringExpenses: RecurringExpense[];
  settings: UserSettings;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedMonth: string; // YYYY-MM
  setSelectedMonth: (month: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isAddExpenseOpen: boolean;
  setIsAddExpenseOpen: (open: boolean) => void;
  
  // Actions
  addExpense: (expense: Omit<Expense, 'id'>) => void;
  editExpense: (id: string, expense: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;
  
  togglePaymentPaidStatus: (id: string) => void;
  addPayment: (payment: Omit<Payment, 'id'>) => void;
  editPayment: (id: string, payment: Partial<Payment>) => void;
  deletePayment: (id: string) => void;
  
  addRecurringExpense: (item: Omit<RecurringExpense, 'id'>) => void;
  deleteRecurringExpense: (id: string) => void;
  
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  resetToDefault: () => void;
  exportData: () => void;
  importData: (jsonString: string) => boolean;

  // Calculated metrics for active month
  monthlyExpensesTotal: number;
  monthlyPaymentsTotal: number;
  paidPaymentsTotal: number;
  remainingPaymentsTotal: number;
  moneyLeft: number;
  nextPayment: Payment | null;
  budgetSpentPercentage: number;
  budgetStatus: 'safe' | 'near_limit' | 'over_budget';
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_EXPENSES = 'maneesh_finance_expenses_v1';
const LOCAL_STORAGE_KEY_PAYMENTS = 'maneesh_finance_payments_v1';
const LOCAL_STORAGE_KEY_SETTINGS = 'maneesh_finance_settings_v1';
const LOCAL_STORAGE_KEY_RECURRING = 'maneesh_finance_recurring_v1';

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-08'); // Default August 2026
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);

  // Initialize state from LocalStorage or seed data
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_EXPENSES);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return [...INITIAL_EXPENSES, ...JULY_2026_EXPENSES];
  });

  const [payments, setPayments] = useState<Payment[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_PAYMENTS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_PAYMENTS;
  });

  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_SETTINGS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_SETTINGS;
  });

  const [recurringExpenses, setRecurringExpenses] = useState<RecurringExpense[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_RECURRING);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_RECURRING_EXPENSES;
  });

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_EXPENSES, JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_PAYMENTS, JSON.stringify(payments));
  }, [payments]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_RECURRING, JSON.stringify(recurringExpenses));
  }, [recurringExpenses]);

  // Expenses filtered for current active month
  const monthlyExpenses = expenses.filter(e => e.date.startsWith(selectedMonth));
  const monthlyExpensesTotal = monthlyExpenses.reduce((sum, e) => sum + e.amount, 0);

  // Payments calculations
  const monthlyPaymentsTotal = payments.reduce((sum, p) => sum + p.amount, 0);
  
  const paidPayments = payments.filter(p => p.paidMonths?.includes(selectedMonth));
  const paidPaymentsTotal = paidPayments.reduce((sum, p) => sum + p.amount, 0);
  const remainingPaymentsTotal = monthlyPaymentsTotal - paidPaymentsTotal;

  // Money Left calculation: Income - Expenses - Payments
  const moneyLeft = settings.monthlyIncome - monthlyExpensesTotal - monthlyPaymentsTotal;

  // Budget calculations
  const budgetSpentPercentage = Math.min(100, Math.round((monthlyExpensesTotal / settings.monthlyBudget) * 100));
  let budgetStatus: 'safe' | 'near_limit' | 'over_budget' = 'safe';
  if (monthlyExpensesTotal > settings.monthlyBudget) {
    budgetStatus = 'over_budget';
  } else if (monthlyExpensesTotal >= settings.monthlyBudget * 0.85) {
    budgetStatus = 'near_limit';
  }

  // Calculate Next Payment spotlight
  // Current day in august 2026 is assumed 26, or match closest upcoming unpaid dueDay
  const unpaidPayments = payments.filter(p => !p.paidMonths?.includes(selectedMonth));
  // Sort by dueDay
  const sortedUnpaid = [...unpaidPayments].sort((a, b) => a.dueDay - b.dueDay);
  
  // Find next payment due on or after current day (26), or fallback to first unpaid
  const currentDay = 26; 
  const nextPayment = sortedUnpaid.find(p => p.dueDay >= currentDay) || sortedUnpaid[0] || null;

  // Actions
  const addExpense = (newExp: Omit<Expense, 'id'>) => {
    const created: Expense = {
      ...newExp,
      id: 'exp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
    };
    setExpenses(prev => [created, ...prev]);
  };

  const editExpense = (id: string, updated: Partial<Expense>) => {
    setExpenses(prev => prev.map(e => (e.id === id ? { ...e, ...updated } : e)));
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const togglePaymentPaidStatus = (id: string) => {
    setPayments(prev =>
      prev.map(p => {
        if (p.id !== id) return p;
        const paidMonths = p.paidMonths || [];
        const isPaid = paidMonths.includes(selectedMonth);
        const updatedMonths = isPaid
          ? paidMonths.filter(m => m !== selectedMonth)
          : [...paidMonths, selectedMonth];
        return {
          ...p,
          paidMonths: updatedMonths,
        };
      })
    );
  };

  const addPayment = (newPay: Omit<Payment, 'id'>) => {
    const created: Payment = {
      ...newPay,
      id: 'pay-' + Date.now(),
      paidMonths: newPay.paidMonths || [],
    };
    setPayments(prev => [...prev, created]);
  };

  const editPayment = (id: string, updated: Partial<Payment>) => {
    setPayments(prev => prev.map(p => (p.id === id ? { ...p, ...updated } : p)));
  };

  const deletePayment = (id: string) => {
    setPayments(prev => prev.filter(p => p.id !== id));
  };

  const addRecurringExpense = (item: Omit<RecurringExpense, 'id'>) => {
    const created: RecurringExpense = {
      ...item,
      id: 'rec-' + Date.now(),
    };
    setRecurringExpenses(prev => [...prev, created]);
  };

  const deleteRecurringExpense = (id: string) => {
    setRecurringExpenses(prev => prev.filter(r => r.id !== id));
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const resetToDefault = () => {
    setExpenses([...INITIAL_EXPENSES, ...JULY_2026_EXPENSES]);
    setPayments(INITIAL_PAYMENTS);
    setSettings(INITIAL_SETTINGS);
    setRecurringExpenses(INITIAL_RECURRING_EXPENSES);
    localStorage.removeItem(LOCAL_STORAGE_KEY_EXPENSES);
    localStorage.removeItem(LOCAL_STORAGE_KEY_PAYMENTS);
    localStorage.removeItem(LOCAL_STORAGE_KEY_SETTINGS);
    localStorage.removeItem(LOCAL_STORAGE_KEY_RECURRING);
  };

  const exportData = () => {
    const data = {
      expenses,
      payments,
      settings,
      recurringExpenses,
      exportDate: new Date().toISOString(),
    };
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(data, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `maneesh_finance_backup_${format(new Date(), 'yyyy-MM-dd')}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const importData = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.expenses && parsed.payments && parsed.settings) {
        setExpenses(parsed.expenses);
        setPayments(parsed.payments);
        setSettings(parsed.settings);
        if (parsed.recurringExpenses) setRecurringExpenses(parsed.recurringExpenses);
        return true;
      }
    } catch (e) {
      console.error(e);
    }
    return false;
  };

  return (
    <FinanceContext.Provider
      value={{
        expenses,
        payments,
        recurringExpenses,
        settings,
        activeTab,
        setActiveTab,
        selectedMonth,
        setSelectedMonth,
        isSearchOpen,
        setIsSearchOpen,
        isAddExpenseOpen,
        setIsAddExpenseOpen,
        addExpense,
        editExpense,
        deleteExpense,
        togglePaymentPaidStatus,
        addPayment,
        editPayment,
        deletePayment,
        addRecurringExpense,
        deleteRecurringExpense,
        updateSettings,
        resetToDefault,
        exportData,
        importData,
        monthlyExpensesTotal,
        monthlyPaymentsTotal,
        paidPaymentsTotal,
        remainingPaymentsTotal,
        moneyLeft,
        nextPayment,
        budgetSpentPercentage,
        budgetStatus,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
};
