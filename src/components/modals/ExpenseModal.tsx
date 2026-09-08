import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { ExpenseCategory, PaymentMethod, Expense } from '../../types';
import { X, Check } from 'lucide-react';
import { format } from 'date-fns';

const CATEGORIES: ExpenseCategory[] = [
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

const PAYMENT_METHODS: PaymentMethod[] = [
  'UPI',
  'Credit Card',
  'Debit Card',
  'Cash',
  'Bank Transfer',
  'Other',
];

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Expense | null;
}

export const ExpenseModal: React.FC<ExpenseModalProps> = ({
  isOpen,
  onClose,
  initialData,
}) => {
  const { addExpense, editExpense, settings } = useFinance();

  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [category, setCategory] = useState<ExpenseCategory>('Food');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [date, setDate] = useState<string>(() => format(new Date(), 'yyyy-MM-dd'));
  const [note, setNote] = useState<string>('');

  useEffect(() => {
    if (initialData) {
      setAmount(initialData.amount.toString());
      setDescription(initialData.description);
      setCategory(initialData.category);
      setPaymentMethod(initialData.paymentMethod);
      setDate(initialData.date);
      setNote(initialData.note || '');
    } else {
      setAmount('');
      setDescription('');
      setCategory('Food');
      setPaymentMethod('UPI');
      setDate(format(new Date(), 'yyyy-MM-dd'));
      setNote('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) return;

    if (initialData) {
      editExpense(initialData.id, {
        amount: parsedAmount,
        description: description.trim() || category,
        category,
        paymentMethod,
        date,
        note: note.trim(),
      });
    } else {
      addExpense({
        amount: parsedAmount,
        description: description.trim() || category,
        category,
        paymentMethod,
        date,
        note: note.trim(),
      });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-lg bg-surface border border-border rounded-3xl shadow-modal overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
          <h2 className="text-sm font-semibold text-charcoal-900 tracking-tight">
            {initialData ? 'Edit Expense' : 'Quick Add Expense'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-charcoal-400 hover:text-charcoal-900 hover:bg-subtle transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Amount input - Prominent focus */}
          <div className="bg-subtle/50 p-4 rounded-2xl border border-border-subtle text-center">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-400 mb-1">
              Amount ({settings.currency})
            </label>
            <div className="relative inline-flex items-center justify-center">
              <span className="text-3xl sm:text-4xl font-bold text-charcoal-900 mr-1">
                {settings.currency}
              </span>
              <input
                type="number"
                step="any"
                required
                autoFocus
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-44 text-3xl sm:text-4xl font-bold text-charcoal-900 bg-transparent focus:outline-none text-left tracking-tight placeholder-charcoal-300"
              />
            </div>
          </div>

          {/* Description & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                Description / Title
              </label>
              <input
                type="text"
                placeholder="e.g. Lunch, Uber, Amazon"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors cursor-pointer"
              />
            </div>
          </div>

          {/* Category selection grid */}
          <div>
            <label className="block text-xs font-medium text-charcoal-500 mb-2">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                      isSelected
                        ? 'bg-charcoal-900 text-surface shadow-subtle'
                        : 'bg-subtle/80 text-charcoal-600 hover:bg-subtle hover:text-charcoal-900'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-xs font-medium text-charcoal-500 mb-2">
              Payment Method
            </label>
            <div className="grid grid-cols-3 gap-2">
              {PAYMENT_METHODS.map((method) => {
                const isSelected = paymentMethod === method;
                return (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPaymentMethod(method)}
                    className={`px-3 py-2 rounded-xl text-xs font-medium text-center transition-all border ${
                      isSelected
                        ? 'border-charcoal-900 bg-charcoal-900 text-surface'
                        : 'border-border bg-surface text-charcoal-600 hover:border-charcoal-300'
                    }`}
                  >
                    {method}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Note optional */}
          <div>
            <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
              Note (Optional)
            </label>
            <input
              type="text"
              placeholder="Add additional details..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full bg-surface border border-border rounded-xl px-3.5 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-charcoal-900 hover:bg-charcoal-800 text-surface font-semibold text-xs py-3 rounded-2xl transition-all shadow-subtle active:scale-[0.98]"
            >
              <Check className="w-4 h-4" />
              <span>{initialData ? 'Save Changes' : 'Add Expense'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
