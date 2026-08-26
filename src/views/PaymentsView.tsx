import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { Payment } from '../types';
import { PaymentModal } from '../components/modals/PaymentModal';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  CreditCard,
  Plus,
  CheckCircle2,
  Clock,
  Edit2,
  Trash2,
  Calendar,
  AlertCircle,
  Eye,
  X,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';

export const PaymentsView: React.FC = () => {
  const {
    payments,
    selectedMonth,
    togglePaymentPaidStatus,
    deletePayment,
    monthlyPaymentsTotal,
    paidPaymentsTotal,
    remainingPaymentsTotal,
    nextPayment,
    settings,
  } = useFinance();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const [viewingPayment, setViewingPayment] = useState<Payment | null>(null);

  const paidPercentage = Math.round(
    (paidPaymentsTotal / (monthlyPaymentsTotal || 1)) * 100
  );

  // Sort payments by due day
  const sortedPayments = [...payments].sort((a, b) => a.dueDay - b.dueDay);

  const handleEdit = (p: Payment) => {
    setEditingPayment(p);
    setIsModalOpen(true);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete payment obligation "${name}"?`)) {
      deletePayment(id);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header & Primary Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-charcoal-900">
            Payment Tracker
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
            Manage your monthly loans, rent, and recurring credit obligations.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingPayment(null);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2 bg-charcoal-900 hover:bg-charcoal-800 text-surface text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-subtle active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>Add Payment</span>
        </button>
      </div>

      {/* Payment Progress Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Paid This Month */}
        <div className="bg-surface border border-border p-5 rounded-2xl shadow-subtle">
          <div className="flex items-center justify-between text-xs text-charcoal-400 font-semibold uppercase tracking-wider mb-2">
            <span>Paid This Month</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-charcoal-900">
            {settings.currency}
            {paidPaymentsTotal.toLocaleString()}
          </div>
          <div className="mt-2 text-xs text-charcoal-500">
            {payments.filter((p) => p.paidMonths?.includes(selectedMonth)).length} of{' '}
            {payments.length} obligations settled
          </div>
        </div>

        {/* Remaining This Month */}
        <div className="bg-surface border border-border p-5 rounded-2xl shadow-subtle">
          <div className="flex items-center justify-between text-xs text-charcoal-400 font-semibold uppercase tracking-wider mb-2">
            <span>Remaining Due</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-charcoal-900">
            {settings.currency}
            {remainingPaymentsTotal.toLocaleString()}
          </div>
          <div className="mt-2 text-xs text-charcoal-500">
            Out of {settings.currency}
            {monthlyPaymentsTotal.toLocaleString()} total
          </div>
        </div>

        {/* Completion Progress percentage */}
        <div className="bg-surface border border-border p-5 rounded-2xl shadow-subtle flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-charcoal-400 font-semibold uppercase tracking-wider mb-2">
            <span>Progress Percentage</span>
            <span className="font-bold text-charcoal-900">{paidPercentage}%</span>
          </div>
          <ProgressBar value={paidPercentage} height="h-3" status="safe" />
          <div className="mt-2 text-xs text-charcoal-500">
            {paidPercentage === 100
              ? 'All payments paid!'
              : `${100 - paidPercentage}% remaining`}
          </div>
        </div>
      </div>

      {/* Next Upcoming Payment Spotlight */}
      {nextPayment && (
        <div className="bg-surface border-2 border-charcoal-900/10 p-5 rounded-2xl shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-2xl bg-charcoal-900 text-surface">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400">
                Next Upcoming Payment
              </div>
              <h3 className="text-lg font-bold text-charcoal-900 mt-0.5">
                {nextPayment.name}
              </h3>
              <p className="text-xs text-charcoal-500 flex items-center gap-1 mt-0.5">
                <Calendar className="w-3 h-3 text-charcoal-400" />
                Due on Every {nextPayment.dueDay}th
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 self-end sm:self-center">
            <div className="text-right">
              <span className="text-xl font-bold text-charcoal-900">
                {settings.currency}
                {nextPayment.amount.toLocaleString()}
              </span>
              <div className="text-[11px] text-amber-700 font-medium">Upcoming</div>
            </div>
            <button
              onClick={() => togglePaymentPaidStatus(nextPayment.id)}
              className="bg-emerald-600 hover:bg-emerald-700 text-surface text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-subtle"
            >
              Mark as Paid
            </button>
          </div>
        </div>
      )}

      {/* Payments List Table / Cards */}
      <div className="bg-surface border border-border rounded-2xl shadow-subtle overflow-hidden">
        <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
          <h2 className="text-sm font-semibold text-charcoal-900">
            Monthly Obligations ({payments.length})
          </h2>
          <span className="text-xs font-mono text-charcoal-400">
            Total: {settings.currency}
            {monthlyPaymentsTotal.toLocaleString()}
          </span>
        </div>

        <div className="divide-y divide-border-subtle">
          {sortedPayments.map((p) => {
            const isPaid = p.paidMonths?.includes(selectedMonth);

            return (
              <div
                key={p.id}
                className={`p-4 sm:px-6 flex items-center justify-between gap-4 transition-all ${
                  isPaid ? 'bg-subtle/30 opacity-60' : 'hover:bg-subtle/50'
                }`}
              >
                {/* Due Date & Name */}
                <div className="flex items-center gap-3.5">
                  <div
                    className={`w-10 h-10 rounded-xl flex flex-col items-center justify-center font-bold text-xs border ${
                      isPaid
                        ? 'bg-subtle text-charcoal-400 border-border'
                        : 'bg-charcoal-900 text-surface border-charcoal-900'
                    }`}
                  >
                    <span className="text-[9px] uppercase font-medium leading-none">
                      DAY
                    </span>
                    <span className="text-sm leading-none mt-0.5">{p.dueDay}</span>
                  </div>

                  <div>
                    <h3
                      className={`text-sm font-semibold ${
                        isPaid
                          ? 'line-through text-charcoal-400'
                          : 'text-charcoal-900'
                      }`}
                    >
                      {p.name}
                    </h3>
                    <p className="text-xs text-charcoal-400">
                      {p.frequency === 'Once'
                        ? `One-time • ${p.dueDay}${p.dueDay === 1 ? 'st' : p.dueDay === 2 ? 'nd' : p.dueDay === 3 ? 'rd' : 'th'} of month`
                        : `Every ${p.dueDay}${p.dueDay === 1 ? 'st' : p.dueDay === 2 ? 'nd' : p.dueDay === 3 ? 'rd' : 'th'} of month • ${p.frequency}`}
                    </p>
                  </div>
                </div>

                {/* Amount & Status & Actions */}
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div
                      className={`text-sm font-bold ${
                        isPaid ? 'text-charcoal-400' : 'text-charcoal-900'
                      }`}
                    >
                      {settings.currency}
                      {p.amount.toLocaleString()}
                    </div>
                    <span
                      className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full mt-0.5 ${
                        isPaid
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/60'
                          : 'bg-amber-50 text-amber-700 border border-amber-200/60'
                      }`}
                    >
                      {isPaid ? 'Paid' : 'Upcoming'}
                    </span>
                  </div>

                  {/* Quick Toggle Action */}
                  <button
                    onClick={() => togglePaymentPaidStatus(p.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                      isPaid
                        ? 'bg-subtle text-charcoal-600 border-border hover:bg-border'
                        : 'bg-emerald-600 text-surface border-emerald-600 hover:bg-emerald-700'
                    }`}
                  >
                    {isPaid ? 'Mark Unpaid' : 'Mark Paid'}
                  </button>

                  {/* Actions Dropdown / Icons */}
                  <div className="hidden sm:flex items-center gap-1">
                    <button
                      onClick={() => setViewingPayment(p)}
                      className="p-1.5 text-charcoal-400 hover:text-charcoal-900 hover:bg-subtle rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleEdit(p)}
                      className="p-1.5 text-charcoal-400 hover:text-charcoal-900 hover:bg-subtle rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(p.id, p.name)}
                      className="p-1.5 text-charcoal-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Payment Edit/Add Modal */}
      <PaymentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialData={editingPayment}
      />

      {/* Payment View Modal */}
      {viewingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-surface border border-border rounded-3xl p-6 shadow-modal space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-charcoal-900">
                Payment Details
              </h3>
              <button
                onClick={() => setViewingPayment(null)}
                className="p-1 text-charcoal-400 hover:text-charcoal-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 bg-subtle/50 p-4 rounded-2xl text-xs">
              <div className="flex justify-between">
                <span className="text-charcoal-400">Name</span>
                <span className="font-semibold text-charcoal-900">
                  {viewingPayment.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-400">Amount</span>
                <span className="font-bold text-charcoal-900">
                  {settings.currency}
                  {viewingPayment.amount.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-400">Due Day</span>
                <span className="font-semibold text-charcoal-900">
                  Every {viewingPayment.dueDay}th of month
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-400">Frequency</span>
                <span className="font-semibold text-charcoal-900">
                  {viewingPayment.frequency}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-400">Status for {selectedMonth}</span>
                <span className="font-semibold text-emerald-700">
                  {viewingPayment.paidMonths?.includes(selectedMonth)
                    ? 'Paid'
                    : 'Upcoming / Unpaid'}
                </span>
              </div>
            </div>

            <button
              onClick={() => setViewingPayment(null)}
              className="w-full py-2.5 bg-charcoal-900 text-surface text-xs font-semibold rounded-xl"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
