import React from 'react';
import { useFinance } from '../context/FinanceContext';
import { MonthDropdown } from '../components/ui/MonthDropdown';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  BarChart3,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Layers,
} from 'lucide-react';
import { format, parseISO, getDaysInMonth } from 'date-fns';

export const ReportsView: React.FC = () => {
  const {
    expenses,
    payments,
    settings,
    selectedMonth,
    setSelectedMonth,
  } = useFinance();

  // Current month expenses total
  const currentExpenses = expenses.filter((e) => e.date.startsWith(selectedMonth));
  const currentExpensesTotal = currentExpenses.reduce((sum, e) => sum + e.amount, 0);

  // Previous month (July 2026) calculation
  const prevMonthStr = selectedMonth === '2026-08' ? '2026-07' : '2026-08';
  const prevExpenses = expenses.filter((e) => e.date.startsWith(prevMonthStr));
  const prevExpensesTotal = prevExpenses.reduce((sum, e) => sum + e.amount, 0);

  const paymentsTotal = payments.reduce((sum, p) => sum + p.amount, 0);

  const currentRemaining = settings.monthlyIncome - currentExpensesTotal - paymentsTotal;
  const prevRemaining = settings.monthlyIncome - prevExpensesTotal - paymentsTotal;

  // Category breakdown for current month
  const categoryTotals: { [cat: string]: number } = {};
  currentExpenses.forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  const sortedCategories = Object.entries(categoryTotals)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  // Daily trend data for current month (days 1 to 31)
  const dailyDataMap: { [day: number]: number } = {};
  currentExpenses.forEach((e) => {
    const day = parseInt(e.date.split('-')[2], 10);
    dailyDataMap[day] = (dailyDataMap[day] || 0) + e.amount;
  });

  // Calculate exact days in selected month
  const monthDateObj = parseISO(`${selectedMonth}-01`);
  const daysInSelectedMonth = getDaysInMonth(monthDateObj);

  const dailyTrendData = Array.from({ length: daysInSelectedMonth }, (_, i) => i + 1).map((day) => ({
    day: `${day}`,
    amount: dailyDataMap[day] || 0,
  }));

  const expenseDiff = currentExpensesTotal - prevExpensesTotal;
  const expenseDiffPct = prevExpensesTotal
    ? Math.round((expenseDiff / prevExpensesTotal) * 100)
    : 0;

  // Available months list (Jan 2026 - Dec 2026)
  const availableMonths = [
    { value: '2026-01', label: 'January 2026' },
    { value: '2026-02', label: 'February 2026' },
    { value: '2026-03', label: 'March 2026' },
    { value: '2026-04', label: 'April 2026' },
    { value: '2026-05', label: 'May 2026' },
    { value: '2026-06', label: 'June 2026' },
    { value: '2026-07', label: 'July 2026' },
    { value: '2026-08', label: 'August 2026' },
    { value: '2026-09', label: 'September 2026' },
    { value: '2026-10', label: 'October 2026' },
    { value: '2026-11', label: 'November 2026' },
    { value: '2026-12', label: 'December 2026' },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-charcoal-900">
            Monthly Reports
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
            Deep financial analytics, category distributions, and month-over-month trends.
          </p>
        </div>

        {/* Month Selector */}
        <MonthDropdown />
      </div>

      {/* Financial Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Income */}
        <div className="bg-surface border border-border p-5 rounded-2xl shadow-subtle">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
            Monthly Income
          </div>
          <div className="text-2xl font-bold text-charcoal-900 mt-1">
            {settings.currency}
            {settings.monthlyIncome.toLocaleString()}
          </div>
        </div>

        {/* Expenses */}
        <div className="bg-surface border border-border p-5 rounded-2xl shadow-subtle">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
            Expenses
          </div>
          <div className="text-2xl font-bold text-charcoal-900 mt-1">
            {settings.currency}
            {currentExpensesTotal.toLocaleString()}
          </div>
        </div>

        {/* Payments */}
        <div className="bg-surface border border-border p-5 rounded-2xl shadow-subtle">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
            Payment Commitments
          </div>
          <div className="text-2xl font-bold text-charcoal-900 mt-1">
            {settings.currency}
            {paymentsTotal.toLocaleString()}
          </div>
        </div>

        {/* Remaining Money */}
        <div className="bg-surface border-2 border-emerald-500/30 p-5 rounded-2xl shadow-subtle">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700">
            Remaining Money
          </div>
          <div className="text-2xl font-bold text-charcoal-900 mt-1">
            {settings.currency}
            {currentRemaining.toLocaleString()}
          </div>
        </div>

        {/* Savings */}
        <div className="bg-surface border border-border p-5 rounded-2xl shadow-subtle">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
            Est. Net Savings
          </div>
          <div className="text-2xl font-bold text-charcoal-900 mt-1">
            {settings.currency}
            {Math.max(0, currentRemaining).toLocaleString()}
          </div>
        </div>
      </div>

      {/* Month-over-Month Comparison Cards */}
      <div className="bg-surface border border-border p-6 rounded-2xl shadow-subtle space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-400 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-charcoal-900" />
          Month-over-Month Comparison (July vs August)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Expenses Comparison */}
          <div className="bg-subtle/40 border border-border-subtle p-5 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-charcoal-700">
                Monthly Expenses
              </span>
              <span
                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full flex items-center gap-0.5 ${
                  expenseDiff > 0
                    ? 'bg-rose-50 text-rose-700 border border-rose-200'
                    : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                }`}
              >
                {expenseDiff > 0 ? (
                  <ArrowUpRight className="w-3 h-3" />
                ) : (
                  <ArrowDownRight className="w-3 h-3" />)}
                {Math.abs(expenseDiffPct)}% vs July
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <div className="text-[11px] text-charcoal-400">July 2026</div>
                <div className="text-lg font-semibold text-charcoal-700 mt-0.5">
                  {settings.currency}
                  {prevExpensesTotal.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-charcoal-400">August 2026</div>
                <div className="text-lg font-bold text-charcoal-900 mt-0.5">
                  {settings.currency}
                  {currentExpensesTotal.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          {/* Payments Comparison */}
          <div className="bg-subtle/40 border border-border-subtle p-5 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-charcoal-700">
                Payment Obligations
              </span>
              <span className="text-[11px] font-semibold bg-subtle text-charcoal-600 px-2 py-0.5 rounded-full border border-border">
                Fixed 0% Diff
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <div className="text-[11px] text-charcoal-400">July 2026</div>
                <div className="text-lg font-semibold text-charcoal-700 mt-0.5">
                  {settings.currency}
                  {paymentsTotal.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-charcoal-400">August 2026</div>
                <div className="text-lg font-bold text-charcoal-900 mt-0.5">
                  {settings.currency}
                  {paymentsTotal.toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Daily Spending Trend Chart */}
      <div className="bg-surface border border-border p-6 rounded-2xl shadow-subtle space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
          Daily Spending Trend ({format(parseISO(`${selectedMonth}-01`), 'MMMM yyyy')})
        </h3>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis
                dataKey="day"
                tick={{ fontSize: 10, fill: '#71717a' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: '#71717a' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `${v}`}
              />
              <Tooltip
                cursor={{ fill: '#f4f4f5' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-charcoal-900 text-surface p-2.5 rounded-xl text-xs shadow-modal">
                        <div className="font-medium text-[11px] text-charcoal-300">
                          Day {data.day}
                        </div>
                        <div className="font-bold text-sm">
                          {settings.currency}
                          {data.amount.toLocaleString()}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="amount" fill="#09090b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Category Expense Breakdown */}
      <div className="bg-surface border border-border p-6 rounded-2xl shadow-subtle space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
          Category Distribution
        </h3>

        {sortedCategories.length === 0 ? (
          <div className="text-xs text-charcoal-400 py-6 text-center">
            No expenses recorded for this month.
          </div>
        ) : (
          <div className="space-y-3">
            {sortedCategories.map(({ category, amount }) => {
              const pct = Math.round((amount / (currentExpensesTotal || 1)) * 100);
              return (
                <div key={category} className="space-y-1">
                  <div className="flex justify-between text-xs font-medium">
                    <span className="text-charcoal-900 font-semibold">{category}</span>
                    <span className="text-charcoal-700">
                      {settings.currency}
                      {amount.toLocaleString()} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-subtle rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-charcoal-900 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
