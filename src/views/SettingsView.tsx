import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { RecurringExpense } from '../types';
import {
  User,
  Wallet,
  PieChart,
  Repeat,
  Plus,
  Trash2,
  Download,
  Upload,
  RefreshCw,
  Check,
} from 'lucide-react';

export const SettingsView: React.FC = () => {
  const {
    settings,
    updateSettings,
    recurringExpenses,
    addRecurringExpense,
    deleteRecurringExpense,
    exportData,
    importData,
    resetToDefault,
  } = useFinance();

  // Settings form state
  const [userName, setUserName] = useState(settings.userName);
  const [monthlyIncome, setMonthlyIncome] = useState(settings.monthlyIncome.toString());
  const [monthlyBudget, setMonthlyBudget] = useState(settings.monthlyBudget.toString());
  const [currency, setCurrency] = useState(settings.currency);

  const [savedSuccess, setSavedSuccess] = useState(false);

  // New recurring expense form state
  const [recName, setRecName] = useState('');
  const [recAmount, setRecAmount] = useState('');
  const [recDueDay, setRecDueDay] = useState(1);
  const [recCategory, setRecCategory] = useState<any>('Subscriptions');

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      userName: userName.trim() || 'Maneesh',
      monthlyIncome: parseFloat(monthlyIncome) || 0,
      monthlyBudget: parseFloat(monthlyBudget) || 0,
      currency: currency.trim() || '₹',
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const handleAddRecurring = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = parseFloat(recAmount);
    if (!recName.trim() || isNaN(amt) || amt <= 0) return;

    addRecurringExpense({
      name: recName.trim(),
      amount: amt,
      dueDay: Number(recDueDay),
      frequency: 'Every month',
      category: recCategory,
    });

    setRecName('');
    setRecAmount('');
    setRecDueDay(1);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      if (content) {
        const success = await importData(content);
        if (success) {
          alert('Data imported successfully!');
        } else {
          alert('Failed to import JSON file. Please check file format.');
        }
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (
      confirm(
        'Are you sure you want to reset all data back to the default seed payments and expenses?'
      )
    ) {
      resetToDefault();
      alert('Data reset to defaults.');
    }
  };

  return (
    <div className="space-y-8 max-w-4xl animate-fadeIn">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-charcoal-900">
          Settings & Preferences
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
          Customize your profile, financial parameters, recurring subscriptions, and data backups.
        </p>
      </div>

      {/* Profile & Financial Parameters Card */}
      <div className="bg-surface border border-border p-6 rounded-2xl shadow-subtle space-y-5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal-400 flex items-center gap-2">
          <User className="w-4 h-4 text-charcoal-900" />
          Financial Configuration
        </h2>

        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                User Name
              </label>
              <input
                type="text"
                required
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                Currency Symbol
              </label>
              <input
                type="text"
                required
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                Monthly Fixed Income ({settings.currency})
              </label>
              <input
                type="number"
                step="any"
                required
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs font-semibold text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                Monthly Spending Budget ({settings.currency})
              </label>
              <input
                type="number"
                step="any"
                required
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs font-semibold text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
              />
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              className="bg-charcoal-900 hover:bg-charcoal-800 text-surface text-xs font-semibold px-5 py-2.5 rounded-xl transition-all shadow-subtle flex items-center gap-2 active:scale-[0.98]"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>Saved!</span>
                </>
              ) : (
                <span>Save Parameters</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Recurring Expenses Management (Prompt #11) */}
      <div className="bg-surface border border-border p-6 rounded-2xl shadow-subtle space-y-5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal-400 flex items-center gap-2">
          <Repeat className="w-4 h-4 text-charcoal-900" />
          Recurring Expenses (Netflix, Gym, Electricity)
        </h2>

        {/* Existing recurring items list */}
        <div className="space-y-2">
          {recurringExpenses.map((rec) => (
            <div
              key={rec.id}
              className="flex items-center justify-between p-3.5 rounded-xl bg-subtle/50 border border-border-subtle"
            >
              <div>
                <div className="text-xs font-semibold text-charcoal-900">
                  {rec.name}
                </div>
                <div className="text-[11px] text-charcoal-400">
                  {settings.currency}
                  {rec.amount.toLocaleString()} • Every {rec.dueDay}th of month •{' '}
                  {rec.category}
                </div>
              </div>
              <button
                onClick={() => deleteRecurringExpense(rec.id)}
                className="p-1.5 text-charcoal-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                title="Delete recurring item"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Add new recurring expense form */}
        <form
          onSubmit={handleAddRecurring}
          className="pt-3 border-t border-border-subtle grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-[11px] font-medium text-charcoal-500 mb-1">
              Name
            </label>
            <input
              type="text"
              placeholder="e.g. Netflix, Gym"
              required
              value={recName}
              onChange={(e) => setRecName(e.target.value)}
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-charcoal-500 mb-1">
              Amount ({settings.currency})
            </label>
            <input
              type="number"
              placeholder="649"
              required
              value={recAmount}
              onChange={(e) => setRecAmount(e.target.value)}
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-medium text-charcoal-500 mb-1">
              Due Day
            </label>
            <select
              value={recDueDay}
              onChange={(e) => setRecDueDay(Number(e.target.value))}
              className="w-full bg-surface border border-border rounded-xl px-3 py-2 text-xs text-charcoal-900 focus:outline-none cursor-pointer"
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                <option key={d} value={d}>
                  Day {d}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="bg-charcoal-900 text-surface text-xs font-semibold py-2 px-4 rounded-xl flex items-center justify-center gap-1 hover:bg-charcoal-800"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Subscription</span>
          </button>
        </form>
      </div>

      {/* Data Backup & Persistence Management (Prompt #13) */}
      <div className="bg-surface border border-border p-6 rounded-2xl shadow-subtle space-y-4">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal-400 flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-charcoal-900" />
          Data Backup & LocalStorage Controls
        </h2>

        <div className="flex flex-wrap items-center gap-3">
          {/* Export JSON */}
          <button
            onClick={exportData}
            className="flex items-center gap-2 bg-subtle hover:bg-border text-charcoal-900 text-xs font-semibold px-4 py-2.5 rounded-xl border border-border transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Backup (JSON)</span>
          </button>

          {/* Import JSON */}
          <label className="flex items-center gap-2 bg-subtle hover:bg-border text-charcoal-900 text-xs font-semibold px-4 py-2.5 rounded-xl border border-border cursor-pointer transition-colors">
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>

          {/* Reset to Seed Data */}
          <button
            onClick={handleReset}
            className="flex items-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold px-4 py-2.5 rounded-xl border border-rose-200 transition-colors ml-auto"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Reset to Initial Defaults</span>
          </button>
        </div>
      </div>
    </div>
  );
};
