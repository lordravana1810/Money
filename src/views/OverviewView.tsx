import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { SummaryCard } from '../components/ui/SummaryCard';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  Wallet,
  Receipt,
  CreditCard,
  TrendingUp,
  Plus,
  ArrowRight,
  Edit2,
  Calendar,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';

import { MonthDropdown } from '../components/ui/MonthDropdown';

export const OverviewView: React.FC = () => {
  const {
    settings,
    updateSettings,
    monthlyExpensesTotal,
    monthlyPaymentsTotal,
    moneyLeft,
    nextPayment,
    budgetSpentPercentage,
    budgetStatus,
    expenses,
    payments,
    selectedMonth,
    setActiveTab,
    setIsAddExpenseOpen,
  } = useFinance();

  const [isEditingIncome, setIsEditingIncome] = useState(false);
  const [tempIncome, setTempIncome] = useState(settings.monthlyIncome.toString());

  const handleSaveIncome = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(tempIncome);
    if (!isNaN(parsed) && parsed >= 0) {
      updateSettings({ monthlyIncome: parsed });
    }
    setIsEditingIncome(false);
  };

  // Filter current month expenses
  const currentMonthExpenses = expenses.filter((e) =>
    e.date.startsWith(selectedMonth)
  );

  // Category breakdown for current month
  const categoryTotals: { [cat: string]: number } = {};
  currentMonthExpenses.forEach((e) => {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  });

  const sortedCategories = Object.entries(categoryTotals)
    .map(([cat, total]) => ({ cat, total }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  const topCategory = sortedCategories[0]?.cat || 'None';

  // Dynamic greeting based on current time
  const currentHour = new Date().getHours();
  const greeting =
    currentHour < 12
      ? 'Good morning'
      : currentHour < 17
      ? 'Good afternoon'
      : 'Good evening';

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Greeting & Month Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-charcoal-900">
            Hey, {settings.userName}
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
            Here’s your money overview for {format(parseISO(`${selectedMonth}-01`), 'MMMM yyyy')}.
          </p>
        </div>

        <MonthDropdown />
      </div>

      {/* Main 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Income Card */}
        <SummaryCard
          label="Monthly Income"
          value={`${settings.currency}${settings.monthlyIncome.toLocaleString()}`}
          icon={Wallet}
          subtitle="Fixed or estimated income"
          action={
            <button
              onClick={() => {
                setTempIncome(settings.monthlyIncome.toString());
                setIsEditingIncome(!isEditingIncome);
              }}
              className="text-charcoal-400 hover:text-charcoal-900 transition-colors p-1"
              title="Edit Income"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
          }
        />

        {/* Expenses Card */}
        <SummaryCard
          label="Monthly Expenses"
          value={`${settings.currency}${monthlyExpensesTotal.toLocaleString()}`}
          icon={Receipt}
          subtitle={`${currentMonthExpenses.length} logged expenses`}
        />

        {/* Payments Card */}
        <SummaryCard
          label="Monthly Payments"
          value={`${settings.currency}${monthlyPaymentsTotal.toLocaleString()}`}
          icon={CreditCard}
          subtitle={`${payments.length} recurring obligations`}
        />

        {/* Money Left (Highlight Metric) */}
        <SummaryCard
          label="Money Left"
          value={`${settings.currency}${moneyLeft.toLocaleString()}`}
          icon={TrendingUp}
          isPrimary={true}
          badgeText={moneyLeft >= 0 ? 'Positive Cash Flow' : 'Deficit'}
          subtitle={`Income - Expenses - Payments`}
        />
      </div>

      {/* Inline Income Editor */}
      {isEditingIncome && (
        <form
          onSubmit={handleSaveIncome}
          className="bg-surface border border-border p-4 rounded-2xl flex items-center gap-3 animate-scaleUp max-w-md"
        >
          <span className="text-xs font-medium text-charcoal-600">
            Set Income ({settings.currency}):
          </span>
          <input
            type="number"
            value={tempIncome}
            onChange={(e) => setTempIncome(e.target.value)}
            className="w-32 bg-subtle px-3 py-1.5 rounded-lg text-xs font-bold text-charcoal-900 border border-border focus:outline-none focus:border-charcoal-900"
          />
          <button
            type="submit"
            className="bg-charcoal-900 text-surface text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-charcoal-800"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => setIsEditingIncome(false)}
            className="text-xs text-charcoal-500 hover:text-charcoal-900"
          >
            Cancel
          </button>
        </form>
      )}

      {/* Grid Section: Next Payment Spotlight & Monthly Budget */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Next Payment Spotlight Card */}
        <div className="bg-surface border border-border p-6 rounded-2xl shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                Next Upcoming Payment
              </span>
              <button
                onClick={() => setActiveTab('payments')}
                className="text-xs font-medium text-charcoal-500 hover:text-charcoal-900 flex items-center gap-1 transition-colors"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            {nextPayment ? (
              <div className="bg-subtle/50 border border-border-subtle p-4 rounded-xl flex items-center justify-between">
                <div>
                  <h4 className="text-base font-semibold text-charcoal-900">
                    {nextPayment.name}
                  </h4>
                  <p className="text-xs text-charcoal-500 mt-0.5 flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-charcoal-400" />
                    Due on Every {nextPayment.dueDay}th
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-charcoal-900">
                    {settings.currency}
                    {nextPayment.amount.toLocaleString()}
                  </span>
                  <div className="text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200/60 px-2 py-0.5 rounded-full mt-1 inline-block">
                    Upcoming
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-emerald-50/50 border border-emerald-200/60 p-4 rounded-xl flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span className="text-xs text-emerald-800 font-medium">
                  All payments for this month are complete!
                </span>
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-border-subtle flex items-center justify-between text-xs text-charcoal-500">
            <span>Total Payment Commitment</span>
            <span className="font-semibold text-charcoal-900">
              {settings.currency}
              {monthlyPaymentsTotal.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Monthly Budget Card */}
        <div className="bg-surface border border-border p-6 rounded-2xl shadow-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
                Monthly Spending Budget
              </span>
              <span
                className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                  budgetStatus === 'safe'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : budgetStatus === 'near_limit'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {budgetStatus === 'safe'
                  ? 'Safe'
                  : budgetStatus === 'near_limit'
                  ? 'Near Limit'
                  : 'Over Budget'}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between items-baseline">
                <div>
                  <span className="text-2xl font-bold text-charcoal-900">
                    {settings.currency}
                    {monthlyExpensesTotal.toLocaleString()}
                  </span>
                  <span className="text-xs text-charcoal-400 font-normal ml-1.5">
                    spent of {settings.currency}
                    {settings.monthlyBudget.toLocaleString()}
                  </span>
                </div>
                <span className="text-xs font-semibold text-charcoal-600">
                  {budgetSpentPercentage}%
                </span>
              </div>

              <ProgressBar value={budgetSpentPercentage} status={budgetStatus} height="h-2.5" />
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-border-subtle flex items-center justify-between text-xs text-charcoal-500">
            <span>Remaining Budget</span>
            <span className="font-semibold text-charcoal-900">
              {settings.currency}
              {Math.max(0, settings.monthlyBudget - monthlyExpensesTotal).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* Grid Section: Top Categories & Recent Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Spending Categories Minimal Bar Chart */}
        <div className="bg-surface border border-border p-6 rounded-2xl shadow-subtle lg:col-span-1 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
              Top Categories
            </h3>
            <span className="text-xs text-charcoal-500 font-medium">
              Top: <strong className="text-charcoal-900">{topCategory}</strong>
            </span>
          </div>

          {sortedCategories.length === 0 ? (
            <div className="text-xs text-charcoal-400 py-6 text-center">
              No expense categories recorded yet.
            </div>
          ) : (
            <div className="space-y-3.5">
              {sortedCategories.map(({ cat, total }) => {
                const percentage = Math.round(
                  (total / (monthlyExpensesTotal || 1)) * 100
                );
                return (
                  <div key={cat} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-charcoal-700">{cat}</span>
                      <span className="text-charcoal-900 font-semibold">
                        {settings.currency}
                        {total.toLocaleString()}
                      </span>
                    </div>
                    <div className="w-full bg-subtle rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-charcoal-900 h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Expenses List */}
        <div className="bg-surface border border-border p-6 rounded-2xl shadow-subtle lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-400">
              Recent Expenses
            </h3>
            <button
              onClick={() => setActiveTab('expenses')}
              className="text-xs font-medium text-charcoal-500 hover:text-charcoal-900 flex items-center gap-1 transition-colors"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {currentMonthExpenses.length === 0 ? (
            <div className="text-xs text-charcoal-400 py-8 text-center border border-dashed border-border rounded-xl">
              No expenses logged for this month.
            </div>
          ) : (
            <div className="space-y-2">
              {currentMonthExpenses.slice(0, 5).map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-subtle/40 hover:bg-subtle/80 transition-colors border border-border-subtle"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-surface border border-border text-charcoal-700 font-bold text-xs">
                      {exp.category.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-charcoal-900">
                        {exp.description}
                      </div>
                      <div className="text-[11px] text-charcoal-400 flex items-center gap-2 mt-0.5">
                        <span>{exp.category}</span>
                        <span>•</span>
                        <span>{exp.paymentMethod}</span>
                        <span>•</span>
                        <span>{format(parseISO(exp.date), 'dd MMM')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-charcoal-900">
                    {settings.currency}
                    {exp.amount.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
