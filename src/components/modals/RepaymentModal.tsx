import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { DebtRecord, PaymentMethod } from '../../types';
import { X, Check, DollarSign } from 'lucide-react';
import { format } from 'date-fns';

const PAYMENT_METHODS: PaymentMethod[] = [
  'Cash',
  'UPI',
  'Bank Transfer',
  'Debit Card',
  'Credit Card',
  'Other',
];

interface RepaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  debt: DebtRecord | null;
}

export const RepaymentModal: React.FC<RepaymentModalProps> = ({
  isOpen,
  onClose,
  debt,
}) => {
  const { addDebtRepayment, settings } = useFinance();

  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Compute current total repaid and remaining balance before new repayment
  const totalRepaidSoFar = debt?.repayments
    ? debt.repayments.reduce((sum, r) => sum + r.amount, 0)
    : 0;
  const outstandingBalance = debt ? Math.max(0, debt.amount - totalRepaidSoFar) : 0;

  const numericAmount = parseFloat(amount) || 0;
  const newRemainingBalance = Math.max(0, outstandingBalance - numericAmount);

  useEffect(() => {
    if (isOpen) {
      setAmount(outstandingBalance > 0 ? outstandingBalance.toString() : '');
      setDate(format(new Date(), 'yyyy-MM-dd'));
      setPaymentMethod('UPI');
      setNotes('');
      setErrorMsg('');
    }
  }, [isOpen, debt]);

  if (!isOpen || !debt) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMsg('Please enter a valid positive repayment amount.');
      return;
    }

    if (numericAmount > outstandingBalance + 0.01) {
      setErrorMsg(
        `Repayment amount cannot exceed the outstanding balance of ${settings.currency}${outstandingBalance.toLocaleString()}.`
      );
      return;
    }

    addDebtRepayment(debt.id, {
      amount: numericAmount,
      date,
      paymentMethod,
      notes: notes.trim() || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="w-full max-w-md bg-surface border border-border rounded-3xl shadow-modal overflow-hidden animate-scaleUp my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-50 text-emerald-700">
              <DollarSign className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-charcoal-900 tracking-tight">
                Record Repayment
              </h2>
              <p className="text-[11px] text-charcoal-500">
                {debt.personName} • {debt.type === 'given' ? 'Money Given' : 'Money Borrowed'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-charcoal-400 hover:text-charcoal-900 hover:bg-subtle transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {errorMsg}
            </div>
          )}

          {/* Balance Overview Card */}
          <div className="bg-subtle/50 p-4 rounded-2xl border border-border-subtle grid grid-cols-2 gap-4 text-center">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-400">
                Outstanding Balance
              </span>
              <span className="text-lg font-bold text-rose-600">
                {settings.currency}
                {outstandingBalance.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-400">
                New Balance After
              </span>
              <span className="text-lg font-bold text-emerald-600">
                {settings.currency}
                {newRemainingBalance.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Repayment Amount input */}
          <div>
            <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
              Repayment Amount ({settings.currency}) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-charcoal-400">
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
                className="w-full bg-surface border border-border rounded-xl pl-8 pr-4 py-2.5 text-sm font-bold text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
              />
            </div>
          </div>

          {/* Repayment Date */}
          <div>
            <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
              Repayment Date
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-surface border border-border rounded-xl px-3.5 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors cursor-pointer"
            />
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
                    className={`px-2 py-2 rounded-xl text-xs font-medium text-center transition-all border ${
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

          {/* Optional Notes */}
          <div>
            <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
              Repayment Notes (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Part payment via GPay..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-surface border border-border rounded-xl px-3.5 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-border text-xs font-semibold text-charcoal-600 hover:bg-subtle transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-5 py-2.5 rounded-xl transition-all shadow-subtle active:scale-[0.98]"
            >
              <Check className="w-4 h-4" />
              <span>Record Repayment</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
