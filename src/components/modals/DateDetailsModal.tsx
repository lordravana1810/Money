import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Expense, Payment } from '../../types';
import { X, CreditCard, Receipt, Calendar as CalendarIcon } from 'lucide-react';
import { format, parseISO } from 'date-fns';

interface DateDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string; // YYYY-MM-DD
  dayExpenses: Expense[];
  dayPayments: Payment[];
}

export const DateDetailsModal: React.FC<DateDetailsModalProps> = ({
  isOpen,
  onClose,
  selectedDate,
  dayExpenses,
  dayPayments,
}) => {
  const { settings } = useFinance();

  if (!isOpen || !selectedDate) return null;

  const totalExpenseAmount = dayExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalPaymentAmount = dayPayments.reduce((sum, p) => sum + p.amount, 0);
  const formattedDate = format(parseISO(selectedDate), 'dd MMMM yyyy').toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md bg-surface border border-border rounded-3xl shadow-modal overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle bg-subtle/30">
          <div className="flex items-center gap-2">
            <CalendarIcon className="w-4 h-4 text-charcoal-500" />
            <h2 className="text-xs font-semibold uppercase tracking-wider text-charcoal-900">
              {formattedDate}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-charcoal-400 hover:text-charcoal-900 hover:bg-subtle transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {/* Payments Due Section */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-charcoal-700 uppercase tracking-wider mb-2">
              <span className="flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-charcoal-400" />
                Payments Due ({dayPayments.length})
              </span>
              <span>
                {settings.currency}
                {totalPaymentAmount.toLocaleString()}
              </span>
            </div>

            {dayPayments.length === 0 ? (
              <div className="text-xs text-charcoal-400 py-3 text-center border border-dashed border-border rounded-xl">
                No payment obligations on this date.
              </div>
            ) : (
              <div className="space-y-2">
                {dayPayments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-subtle/60 border border-border-subtle"
                  >
                    <div>
                      <div className="text-xs font-semibold text-charcoal-900">
                        {p.name}
                      </div>
                      <div className="text-[11px] text-charcoal-400">
                        Recurring {p.frequency}
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-charcoal-900">
                      {settings.currency}
                      {p.amount.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Expenses Recorded Section */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-charcoal-700 uppercase tracking-wider mb-2">
              <span className="flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-charcoal-400" />
                Expenses Recorded ({dayExpenses.length})
              </span>
              <span>
                {settings.currency}
                {totalExpenseAmount.toLocaleString()}
              </span>
            </div>

            {dayExpenses.length === 0 ? (
              <div className="text-xs text-charcoal-400 py-3 text-center border border-dashed border-border rounded-xl">
                No expenses logged on this date.
              </div>
            ) : (
              <div className="space-y-2">
                {dayExpenses.map((e) => (
                  <div
                    key={e.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-surface border border-border"
                  >
                    <div>
                      <div className="text-xs font-semibold text-charcoal-900">
                        {e.description}
                      </div>
                      <div className="text-[11px] text-charcoal-400">
                        {e.category} • {e.paymentMethod}
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-charcoal-900">
                      {settings.currency}
                      {e.amount.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Total Spent Summary Box */}
          <div className="pt-2 border-t border-border-subtle flex items-center justify-between">
            <span className="text-xs font-medium text-charcoal-500">
              Total Day Outflow
            </span>
            <span className="text-sm font-bold text-charcoal-900">
              {settings.currency}
              {(totalExpenseAmount + totalPaymentAmount).toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
