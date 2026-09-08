import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Payment } from '../../types';
import { X, Check } from 'lucide-react';
import { parseISO, format, getDaysInMonth } from 'date-fns';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Payment | null;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  initialData,
}) => {
  const { addPayment, editPayment, settings, selectedMonth } = useFinance();

  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDay, setDueDay] = useState(1);
  const [dueDate, setDueDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [frequency, setFrequency] = useState<'Monthly' | 'Quarterly' | 'Yearly' | 'Once'>('Monthly');

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setAmount(initialData.amount.toString());
      setDueDay(initialData.dueDay);
      setDueDate(initialData.dueDate || format(new Date(), 'yyyy-MM-dd'));
      setFrequency(initialData.frequency);
    } else {
      setName('');
      setAmount('');
      setDueDay(4);
      setDueDate(format(new Date(), 'yyyy-MM-dd'));
      setFrequency('Monthly');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!name.trim() || isNaN(parsedAmount) || parsedAmount <= 0) return;

    let computedDueDay = Number(dueDay);
    if (frequency === 'Once' && dueDate) {
      try {
        computedDueDay = parseISO(dueDate).getDate();
      } catch (err) {
        console.error(err);
      }
    }

    if (initialData) {
      editPayment(initialData.id, {
        name: name.trim(),
        amount: parsedAmount,
        dueDay: computedDueDay,
        dueDate: frequency === 'Once' ? dueDate : undefined,
        frequency,
      });
    } else {
      addPayment({
        name: name.trim(),
        amount: parsedAmount,
        dueDay: computedDueDay,
        dueDate: frequency === 'Once' ? dueDate : undefined,
        frequency,
        paidMonths: [],
      });
    }
    onClose();
  };

  const getOrdinalSuffix = (d: number) => {
    if (d > 3 && d < 21) return 'th';
    switch (d % 10) {
      case 1:  return 'st';
      case 2:  return 'nd';
      case 3:  return 'rd';
      default: return 'th';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-surface border border-border rounded-3xl shadow-modal overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
          <h2 className="text-sm font-semibold text-charcoal-900 tracking-tight">
            {initialData ? 'Edit Payment Obligation' : 'Add Payment Obligation'}
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-charcoal-400 hover:text-charcoal-900 hover:bg-subtle transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
              Payment Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Slice, Rent Advance, Credit Card"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-surface border border-border rounded-xl px-3.5 py-2.5 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
              Amount ({settings.currency})
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-xs font-semibold text-charcoal-400">
                {settings.currency}
              </span>
              <input
                type="number"
                step="any"
                required
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl pl-8 pr-3.5 py-2.5 text-xs text-charcoal-900 font-semibold focus:outline-none focus:border-charcoal-900 transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              {frequency === 'Once' ? (
                <>
                  <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                    Payment Date
                  </label>
                  <input
                    type="date"
                    required
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full bg-surface border border-border rounded-xl px-3 py-2.5 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors cursor-pointer"
                  />
                </>
              ) : (
                <>
                  <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                    Due Day of Month
                  </label>
                  <select
                    value={dueDay}
                    onChange={(e) => setDueDay(Number(e.target.value))}
                    className="w-full bg-surface border border-border rounded-xl px-3 py-2.5 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors cursor-pointer"
                  >
                    {Array.from({ length: getDaysInMonth(parseISO(`${selectedMonth}-01`)) }, (_, i) => i + 1).map((day) => (
                      <option key={day} value={day}>
                        Every {day}{getOrdinalSuffix(day)} of month
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                Frequency / Schedule
              </label>
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value as any)}
                className="w-full bg-surface border border-border rounded-xl px-3 py-2.5 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors cursor-pointer"
              >
                <option value="Monthly">Every month (Monthly)</option>
                <option value="Once">Once (One-time payment)</option>
                <option value="Quarterly">Quarterly (Every 3 months)</option>
                <option value="Yearly">Yearly (Every year)</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-charcoal-900 hover:bg-charcoal-800 text-surface font-semibold text-xs py-3 rounded-2xl transition-all shadow-subtle active:scale-[0.98]"
            >
              <Check className="w-4 h-4" />
              <span>{initialData ? 'Update Payment' : 'Add Payment'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
