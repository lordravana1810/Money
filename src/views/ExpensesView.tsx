import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Expense, ExpenseCategory, DateFilter } from '../types';
import { ExpenseModal } from '../components/modals/ExpenseModal';
import {
  Plus,
  Receipt,
  Search,
  Filter,
  Edit2,
  Trash2,
  Calendar,
  CreditCard,
} from 'lucide-react';
import { format, parseISO, isToday, isYesterday, isThisWeek } from 'date-fns';

const CATEGORIES: (ExpenseCategory | 'All')[] = [
  'All',
  'Food',
  'Travel',
  'Shopping',
  'Bills',
  'Subscriptions',
  'Health',
  'Entertainment',
  'Education',
  'Family',
  'Personal',
  'Other',
];

export const ExpensesView: React.FC = () => {
  const {
    expenses,
    selectedMonth,
    deleteExpense,
    isAddExpenseOpen,
    setIsAddExpenseOpen,
    monthlyExpensesTotal,
    settings,
  } = useFinance();

  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [dateFilter, setDateFilter] = useState<DateFilter>('month');
  const [categoryFilter, setCategoryFilter] = useState<ExpenseCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Filter expenses for current month first
  const currentMonthExpenses = expenses.filter((e) =>
    e.date.startsWith(selectedMonth)
  );

  // Apply filters
  const filteredExpenses = currentMonthExpenses.filter((exp) => {
    const expDate = parseISO(exp.date);

    // Date Filter
    if (dateFilter === 'today' && !isToday(expDate)) return false;
    if (dateFilter === 'week' && !isThisWeek(expDate)) return false;

    // Category Filter
    if (categoryFilter !== 'All' && exp.category !== categoryFilter) return false;

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchDesc = exp.description.toLowerCase().includes(q);
      const matchCat = exp.category.toLowerCase().includes(q);
      const matchMethod = exp.paymentMethod.toLowerCase().includes(q);
      const matchAmount = exp.amount.toString().includes(q);
      const matchNote = exp.note?.toLowerCase().includes(q) || false;
      if (!matchDesc && !matchCat && !matchMethod && !matchAmount && !matchNote) {
        return false;
      }
    }

    return true;
  });

  // Calculate Expense Summary Stats (Prompt #6)
  const totalFilteredSpent = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  
  // Daily average (days passed in current month or 30)
  const daysInMonth = 30;
  const dailyAverage = Math.round(monthlyExpensesTotal / daysInMonth);

  // Largest expense
  const largestExpense = currentMonthExpenses.length > 0
    ? Math.max(...currentMonthExpenses.map((e) => e.amount))
    : 0;

  // Category Breakdown for Horizontal Bars (Prompt #7)
  const categoryTotals: { [cat: string]: number } = {};
  currentMonthExpenses.forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  const sortedCategoryBars = Object.entries(categoryTotals)
    .map(([cat, total]) => ({ cat, total }))
    .sort((a, b) => b.total - a.total);

  const highestCategory = sortedCategoryBars[0]?.cat || 'None';

  // Group filtered expenses chronologically by Date String (YYYY-MM-DD)
  const groupedExpenses: { [dateStr: string]: Expense[] } = {};
  filteredExpenses.forEach((exp) => {
    if (!groupedExpenses[exp.date]) {
      groupedExpenses[exp.date] = [];
    }
    groupedExpenses[exp.date].push(exp);
  });

  // Sort dates descending
  const sortedDates = Object.keys(groupedExpenses).sort((a, b) => (a < b ? 1 : -1));

  const handleEdit = (exp: Expense) => {
    setEditingExpense(exp);
    setIsAddExpenseOpen(true);
  };

  const handleDelete = (id: string, desc: string) => {
    if (confirm(`Are you sure you want to delete expense "${desc}"?`)) {
      deleteExpense(id);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-charcoal-900">
          Expense Tracker
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
          Log and manage your daily transactions with single-click ease.
        </p>
      </div>

      {/* Expense Summary Grid (Prompt #6) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* Total Spent */}
        <div className="bg-surface border border-border p-4 rounded-2xl shadow-subtle col-span-2 sm:col-span-1">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
            Total Spent Month
          </div>
          <div className="text-xl sm:text-2xl font-bold text-charcoal-900 mt-1">
            {settings.currency}
            {monthlyExpensesTotal.toLocaleString()}
          </div>
        </div>

        {/* Daily Average */}
        <div className="bg-surface border border-border p-4 rounded-2xl shadow-subtle">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
            Daily Average
          </div>
          <div className="text-xl sm:text-2xl font-bold text-charcoal-900 mt-1">
            {settings.currency}
            {dailyAverage.toLocaleString()}
          </div>
        </div>

        {/* Highest Category */}
        <div className="bg-surface border border-border p-4 rounded-2xl shadow-subtle">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
            Top Category
          </div>
          <div className="text-xl sm:text-2xl font-bold text-charcoal-900 mt-1 truncate">
            {highestCategory}
          </div>
        </div>

        {/* Largest Expense */}
        <div className="bg-surface border border-border p-4 rounded-2xl shadow-subtle">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
            Largest Expense
          </div>
          <div className="text-xl sm:text-2xl font-bold text-charcoal-900 mt-1">
            {settings.currency}
            {largestExpense.toLocaleString()}
          </div>
        </div>

        {/* Number of Expenses */}
        <div className="bg-surface border border-border p-4 rounded-2xl shadow-subtle">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
            Total Count
          </div>
          <div className="text-xl sm:text-2xl font-bold text-charcoal-900 mt-1">
            {currentMonthExpenses.length} items
          </div>
        </div>
      </div>

      {/* Category Breakdown Horizontal Bars (Prompt #7) */}
      {sortedCategoryBars.length > 0 && (
        <div className="bg-surface border border-border p-6 rounded-2xl shadow-subtle space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
            Category Breakdown
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
            {sortedCategoryBars.map(({ cat, total }) => {
              const pct = Math.round((total / (monthlyExpensesTotal || 1)) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-charcoal-800 font-medium">{cat}</span>
                    <span className="text-charcoal-900 font-semibold">
                      {settings.currency}
                      {total.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-subtle rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-charcoal-900 h-1.5 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter Controls Bar */}
      <div className="bg-surface border border-border p-4 rounded-2xl shadow-subtle space-y-3">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Quick Date Filters */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            <span className="text-xs font-semibold text-charcoal-400 mr-1 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              Filter:
            </span>
            {(['month', 'today', 'week', 'all'] as DateFilter[]).map((f) => (
              <button
                key={f}
                onClick={() => setDateFilter(f)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                  dateFilter === f
                    ? 'bg-charcoal-900 text-surface'
                    : 'bg-subtle/80 text-charcoal-600 hover:bg-subtle'
                }`}
              >
                {f === 'month'
                  ? 'This Month'
                  : f === 'today'
                  ? 'Today'
                  : f === 'week'
                  ? 'This Week'
                  : 'All Time'}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-charcoal-400" />
            <input
              type="text"
              placeholder="Search expenses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-subtle/60 border border-border rounded-xl pl-8 pr-3 py-1.5 text-xs text-charcoal-900 placeholder-charcoal-400 focus:outline-none focus:border-charcoal-900"
            />
          </div>
        </div>

        {/* Category Pills Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-border-subtle">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? 'bg-charcoal-900 text-surface'
                  : 'bg-subtle text-charcoal-500 hover:text-charcoal-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Chronological Expenses List (Prompt #4) */}
      <div className="space-y-6">
        {sortedDates.length === 0 ? (
          <div className="bg-surface border border-border p-12 rounded-2xl text-center space-y-3">
            <Receipt className="w-8 h-8 text-charcoal-300 mx-auto" />
            <div className="text-sm font-semibold text-charcoal-900">
              No matching expenses found
            </div>
            <p className="text-xs text-charcoal-400 max-w-sm mx-auto">
              Try adjusting your filters or click "+ Add Expense" to record a new expense.
            </p>
          </div>
        ) : (
          sortedDates.map((dateStr) => {
            const dateObj = parseISO(dateStr);
            const isTodayDate = isToday(dateObj);
            const isYesterdayDate = isYesterday(dateObj);

            const displayHeader = isTodayDate
              ? 'TODAY'
              : isYesterdayDate
              ? 'YESTERDAY'
              : format(dateObj, 'dd MMMM yyyy').toUpperCase();

            const dayExps = groupedExpenses[dateStr];
            const dayTotal = dayExps.reduce((sum, e) => sum + e.amount, 0);

            return (
              <div key={dateStr} className="space-y-2">
                {/* Date Header */}
                <div className="flex items-center justify-between px-2 text-xs font-semibold text-charcoal-400 tracking-wider">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>{displayHeader}</span>
                  </div>
                  <span>
                    {settings.currency}
                    {dayTotal.toLocaleString()}
                  </span>
                </div>

                {/* Day's Expense Cards */}
                <div className="bg-surface border border-border rounded-2xl shadow-subtle divide-y divide-border-subtle overflow-hidden">
                  {dayExps.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-4 flex items-center justify-between gap-4 hover:bg-subtle/50 transition-colors"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="p-2.5 rounded-xl bg-subtle text-charcoal-900 font-bold text-xs">
                          {exp.category.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-charcoal-900">
                            {exp.description}
                          </h4>
                          <div className="text-[11px] text-charcoal-400 flex items-center gap-2 mt-0.5">
                            <span>{exp.category}</span>
                            <span>•</span>
                            <span>{exp.paymentMethod}</span>
                            {exp.note && (
                              <>
                                <span>•</span>
                                <span className="italic text-charcoal-500">
                                  "{exp.note}"
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-charcoal-900">
                          {settings.currency}
                          {exp.amount.toLocaleString()}
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleEdit(exp)}
                            className="p-1.5 text-charcoal-400 hover:text-charcoal-900 hover:bg-subtle rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(exp.id, exp.description)}
                            className="p-1.5 text-charcoal-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add / Edit Expense Modal */}
      <ExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => {
          setIsAddExpenseOpen(false);
          setEditingExpense(null);
        }}
        initialData={editingExpense}
      />
    </div>
  );
};
