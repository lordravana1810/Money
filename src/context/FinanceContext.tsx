import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Expense,
  Payment,
  UserSettings,
  RecurringExpense,
  ActiveTab,
  DebtRecord,
  RepaymentRecord,
} from '../types';
import {
  INITIAL_EXPENSES,
  INITIAL_PAYMENTS,
  INITIAL_SETTINGS,
  INITIAL_RECURRING_EXPENSES,
  JULY_2026_EXPENSES,
  INITIAL_DEBTS,
} from '../utils/seedData';
import { format } from 'date-fns';
import { api } from '../services/api';

interface FinanceContextType {
  expenses: Expense[];
  payments: Payment[];
  recurringExpenses: RecurringExpense[];
  debts: DebtRecord[];
  settings: UserSettings;
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  selectedMonth: string; // YYYY-MM
  setSelectedMonth: (month: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  isAddExpenseOpen: boolean;
  setIsAddExpenseOpen: (open: boolean) => void;
  isLoading: boolean;
  dbConnected: boolean;
  
  // Actions
  addExpense: (expense: Omit<Expense, 'id'>) => Promise<void>;
  editExpense: (id: string, expense: Partial<Expense>) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  
  togglePaymentPaidStatus: (id: string) => Promise<void>;
  addPayment: (payment: Omit<Payment, 'id'>) => Promise<void>;
  editPayment: (id: string, payment: Partial<Payment>) => Promise<void>;
  deletePayment: (id: string) => Promise<void>;
  
  addRecurringExpense: (item: Omit<RecurringExpense, 'id'>) => Promise<void>;
  deleteRecurringExpense: (id: string) => Promise<void>;

  addDebt: (debt: Omit<DebtRecord, 'id' | 'repayments'>) => Promise<void>;
  editDebt: (id: string, debt: Partial<DebtRecord>) => Promise<void>;
  deleteDebt: (id: string) => Promise<void>;
  addDebtRepayment: (debtId: string, repayment: Omit<RepaymentRecord, 'id' | 'debtId'>) => Promise<void>;
  deleteDebtRepayment: (repaymentId: string) => Promise<void>;
  
  updateSettings: (newSettings: Partial<UserSettings>) => Promise<void>;
  resetToDefault: () => Promise<void>;
  exportData: () => void;
  importData: (jsonString: string) => Promise<boolean>;

  // Calculated metrics for active month & debts
  monthlyExpensesTotal: number;
  monthlyPaymentsTotal: number;
  paidPaymentsTotal: number;
  remainingPaymentsTotal: number;
  moneyLeft: number;
  nextPayment: Payment | null;
  budgetSpentPercentage: number;
  budgetStatus: 'safe' | 'near_limit' | 'over_budget';

  // Debt metrics
  totalDebtGiven: number;
  totalAmountRepaid: number;
  pendingDebt: number;
  totalDebtIOwe: number;
  overdueDebtsCount: number;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_EXPENSES = 'maneesh_finance_expenses_v1';
const LOCAL_STORAGE_KEY_PAYMENTS = 'maneesh_finance_payments_v1';
const LOCAL_STORAGE_KEY_SETTINGS = 'maneesh_finance_settings_v1';
const LOCAL_STORAGE_KEY_RECURRING = 'maneesh_finance_recurring_v1';
const LOCAL_STORAGE_KEY_DEBTS = 'maneesh_finance_debts_v1';

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [selectedMonth, setSelectedMonth] = useState<string>(() => format(new Date(), 'yyyy-MM'));
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(false);

  // Initial local state setup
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

  const [debts, setDebts] = useState<DebtRecord[]>(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY_DEBTS);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    return INITIAL_DEBTS;
  });

  // Load from PostgreSQL API on mount
  useEffect(() => {
    let isMounted = true;
    const fetchFromDb = async () => {
      try {
        setIsLoading(true);
        const data = await api.getBootstrapData();
        if (isMounted) {
          if (data.expenses) setExpenses(data.expenses);
          if (data.payments) setPayments(data.payments);
          if (data.recurringExpenses) setRecurringExpenses(data.recurringExpenses);
          if (data.settings) setSettings(data.settings);
          if (data.debts) setDebts(data.debts);
          setDbConnected(true);
        }
      } catch (err) {
        console.warn('Backend API connection offline/unreachable. Falling back to LocalStorage.', err);
        if (isMounted) setDbConnected(false);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    fetchFromDb();
    return () => { isMounted = false; };
  }, []);

  // Sync state to local storage as fallback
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

  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY_DEBTS, JSON.stringify(debts));
  }, [debts]);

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
  const unpaidPayments = payments.filter(p => !p.paidMonths?.includes(selectedMonth));
  const sortedUnpaid = [...unpaidPayments].sort((a, b) => a.dueDay - b.dueDay);
  
  const todayStr = format(new Date(), 'yyyy-MM');
  const isCurrentMonthSelected = selectedMonth === todayStr;
  const currentDay = isCurrentMonthSelected ? new Date().getDate() : 1;
  const nextPayment = sortedUnpaid.find(p => p.dueDay >= currentDay) || sortedUnpaid[0] || null;

  // Debt Calculations
  const givenDebts = debts.filter(d => d.type === 'given');
  const borrowedDebts = debts.filter(d => d.type === 'borrowed');

  const totalDebtGiven = givenDebts.reduce((sum, d) => sum + d.amount, 0);

  const totalAmountRepaid = givenDebts.reduce((sum, d) => {
    const reps = d.repayments || [];
    return sum + reps.reduce((rSum, r) => rSum + r.amount, 0);
  }, 0);

  const pendingDebt = givenDebts.reduce((sum, d) => {
    const reps = d.repayments || [];
    const repaid = reps.reduce((rSum, r) => rSum + r.amount, 0);
    return sum + Math.max(0, d.amount - repaid);
  }, 0);

  const totalDebtIOwe = borrowedDebts.reduce((sum, d) => {
    const reps = d.repayments || [];
    const repaid = reps.reduce((rSum, r) => rSum + r.amount, 0);
    return sum + Math.max(0, d.amount - repaid);
  }, 0);

  const todayDateStr = format(new Date(), 'yyyy-MM-dd');
  const overdueDebtsCount = debts.filter(d => {
    const reps = d.repayments || [];
    const repaid = reps.reduce((rSum, r) => rSum + r.amount, 0);
    const balance = d.amount - repaid;
    return balance > 0 && d.dueDate < todayDateStr;
  }).length;

  const calcDebtStatus = (amount: number, reps: RepaymentRecord[] = []): 'pending' | 'partially_paid' | 'fully_paid' => {
    const totalRepaid = reps.reduce((sum, r) => sum + r.amount, 0);
    if (totalRepaid >= amount) return 'fully_paid';
    if (totalRepaid > 0) return 'partially_paid';
    return 'pending';
  };

  // Actions with API sync
  const addExpense = async (newExp: Omit<Expense, 'id'>) => {
    const tempId = 'exp-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const created: Expense = { ...newExp, id: tempId };
    
    // Optimistic update
    setExpenses(prev => [created, ...prev]);

    try {
      const serverExpense = await api.addExpense(newExp);
      setExpenses(prev => prev.map(e => (e.id === tempId ? serverExpense : e)));
    } catch (err) {
      console.error('Failed to save expense to database:', err);
    }
  };

  const editExpense = async (id: string, updated: Partial<Expense>) => {
    setExpenses(prev => prev.map(e => (e.id === id ? { ...e, ...updated } : e)));
    try {
      await api.updateExpense(id, updated);
    } catch (err) {
      console.error('Failed to edit expense in database:', err);
    }
  };

  const deleteExpense = async (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
    try {
      await api.deleteExpense(id);
    } catch (err) {
      console.error('Failed to delete expense from database:', err);
    }
  };

  const togglePaymentPaidStatus = async (id: string) => {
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

    try {
      await api.togglePaymentPaid(id, selectedMonth);
    } catch (err) {
      console.error('Failed to toggle payment status in database:', err);
    }
  };

  const addPayment = async (newPay: Omit<Payment, 'id'>) => {
    const tempId = 'pay-' + Date.now();
    const created: Payment = {
      ...newPay,
      id: tempId,
      paidMonths: newPay.paidMonths || [],
    };
    setPayments(prev => [...prev, created]);

    try {
      const serverPayment = await api.addPayment(newPay);
      setPayments(prev => prev.map(p => (p.id === tempId ? serverPayment : p)));
    } catch (err) {
      console.error('Failed to add payment to database:', err);
    }
  };

  const editPayment = async (id: string, updated: Partial<Payment>) => {
    setPayments(prev => prev.map(p => (p.id === id ? { ...p, ...updated } : p)));
    try {
      await api.updatePayment(id, updated);
    } catch (err) {
      console.error('Failed to edit payment in database:', err);
    }
  };

  const deletePayment = async (id: string) => {
    setPayments(prev => prev.filter(p => p.id !== id));
    try {
      await api.deletePayment(id);
    } catch (err) {
      console.error('Failed to delete payment from database:', err);
    }
  };

  const addRecurringExpense = async (item: Omit<RecurringExpense, 'id'>) => {
    const tempId = 'rec-' + Date.now();
    const created: RecurringExpense = { ...item, id: tempId };
    setRecurringExpenses(prev => [...prev, created]);

    try {
      const serverRec = await api.addRecurring(item);
      setRecurringExpenses(prev => prev.map(r => (r.id === tempId ? serverRec : r)));
    } catch (err) {
      console.error('Failed to add recurring expense to database:', err);
    }
  };

  const deleteRecurringExpense = async (id: string) => {
    setRecurringExpenses(prev => prev.filter(r => r.id !== id));
    try {
      await api.deleteRecurring(id);
    } catch (err) {
      console.error('Failed to delete recurring expense from database:', err);
    }
  };

  // Debt Actions
  const addDebt = async (newDebt: Omit<DebtRecord, 'id' | 'repayments'>) => {
    const tempId = 'debt-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const created: DebtRecord = {
      ...newDebt,
      id: tempId,
      repayments: [],
      status: newDebt.status || 'pending',
    };
    setDebts(prev => [created, ...prev]);

    try {
      const serverDebt = await api.addDebt(newDebt);
      setDebts(prev => prev.map(d => (d.id === tempId ? serverDebt : d)));
    } catch (err) {
      console.error('Failed to add debt to database:', err);
    }
  };

  const editDebt = async (id: string, updated: Partial<DebtRecord>) => {
    setDebts(prev =>
      prev.map(d => {
        if (d.id !== id) return d;
        const merged = { ...d, ...updated };
        const newStatus = calcDebtStatus(merged.amount, merged.repayments);
        return { ...merged, status: newStatus };
      })
    );

    try {
      await api.updateDebt(id, updated);
    } catch (err) {
      console.error('Failed to edit debt in database:', err);
    }
  };

  const deleteDebt = async (id: string) => {
    setDebts(prev => prev.filter(d => d.id !== id));
    try {
      await api.deleteDebt(id);
    } catch (err) {
      console.error('Failed to delete debt from database:', err);
    }
  };

  const addDebtRepayment = async (
    debtId: string,
    repayment: Omit<RepaymentRecord, 'id' | 'debtId'>
  ) => {
    const repId = 'rep-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6);
    const newRep: RepaymentRecord = {
      ...repayment,
      id: repId,
      debtId,
    };

    setDebts(prev =>
      prev.map(d => {
        if (d.id !== debtId) return d;
        const updatedRepayments = [...(d.repayments || []), newRep];
        const newStatus = calcDebtStatus(d.amount, updatedRepayments);
        return {
          ...d,
          repayments: updatedRepayments,
          status: newStatus,
        };
      })
    );

    try {
      const serverDebt = await api.addDebtRepayment(debtId, repayment);
      setDebts(prev => prev.map(d => (d.id === debtId ? serverDebt : d)));
    } catch (err) {
      console.error('Failed to add repayment to database:', err);
    }
  };

  const deleteDebtRepayment = async (repaymentId: string) => {
    setDebts(prev =>
      prev.map(d => {
        const hasRep = (d.repayments || []).some(r => r.id === repaymentId);
        if (!hasRep) return d;
        const updatedReps = (d.repayments || []).filter(r => r.id !== repaymentId);
        const newStatus = calcDebtStatus(d.amount, updatedReps);
        return { ...d, repayments: updatedReps, status: newStatus };
      })
    );

    try {
      const serverDebt = await api.deleteDebtRepayment(repaymentId);
      if (serverDebt) {
        setDebts(prev => prev.map(d => (d.id === serverDebt.id ? serverDebt : d)));
      }
    } catch (err) {
      console.error('Failed to delete repayment from database:', err);
    }
  };

  const updateSettings = async (newSettings: Partial<UserSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
    try {
      await api.updateSettings(newSettings);
    } catch (err) {
      console.error('Failed to update settings in database:', err);
    }
  };

  const resetToDefault = async () => {
    setExpenses([...INITIAL_EXPENSES, ...JULY_2026_EXPENSES]);
    setPayments(INITIAL_PAYMENTS);
    setSettings(INITIAL_SETTINGS);
    setRecurringExpenses(INITIAL_RECURRING_EXPENSES);
    setDebts(INITIAL_DEBTS);
    localStorage.removeItem(LOCAL_STORAGE_KEY_EXPENSES);
    localStorage.removeItem(LOCAL_STORAGE_KEY_PAYMENTS);
    localStorage.removeItem(LOCAL_STORAGE_KEY_SETTINGS);
    localStorage.removeItem(LOCAL_STORAGE_KEY_RECURRING);
    localStorage.removeItem(LOCAL_STORAGE_KEY_DEBTS);
    try {
      await api.resetData();
    } catch (err) {
      console.error('Failed to reset database:', err);
    }
  };

  const exportData = () => {
    const data = {
      expenses,
      payments,
      settings,
      recurringExpenses,
      debts,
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

  const importData = async (jsonString: string): Promise<boolean> => {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.expenses && parsed.payments && parsed.settings) {
        setExpenses(parsed.expenses);
        setPayments(parsed.payments);
        setSettings(parsed.settings);
        if (parsed.recurringExpenses) setRecurringExpenses(parsed.recurringExpenses);
        if (parsed.debts) setDebts(parsed.debts);
        
        try {
          await api.importData(parsed);
        } catch (err) {
          console.error('Failed to import data into database:', err);
        }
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
        debts,
        settings,
        activeTab,
        setActiveTab,
        selectedMonth,
        setSelectedMonth,
        isSearchOpen,
        setIsSearchOpen,
        isAddExpenseOpen,
        setIsAddExpenseOpen,
        isLoading,
        dbConnected,
        addExpense,
        editExpense,
        deleteExpense,
        togglePaymentPaidStatus,
        addPayment,
        editPayment,
        deletePayment,
        addRecurringExpense,
        deleteRecurringExpense,
        addDebt,
        editDebt,
        deleteDebt,
        addDebtRepayment,
        deleteDebtRepayment,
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
        totalDebtGiven,
        totalAmountRepaid,
        pendingDebt,
        totalDebtIOwe,
        overdueDebtsCount,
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
