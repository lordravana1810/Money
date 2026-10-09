import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { DebtRecord } from '../../types';
import {
  X,
  Calendar,
  Phone,
  User,
  Clock,
  CheckCircle2,
  AlertTriangle,
  History,
  Trash2,
  PlusCircle,
  Edit2,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';

interface DebtDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  debt: DebtRecord | null;
  onEdit: (debt: DebtRecord) => void;
  onRecordRepayment: (debt: DebtRecord) => void;
}

export const DebtDetailModal: React.FC<DebtDetailModalProps> = ({
  isOpen,
  onClose,
  debt,
  onEdit,
  onRecordRepayment,
}) => {
  const { deleteDebtRepayment, settings } = useFinance();

  if (!isOpen || !debt) return null;

  const totalRepaid = debt.repayments
    ? debt.repayments.reduce((sum, r) => sum + r.amount, 0)
    : 0;
  const remainingBalance = Math.max(0, debt.amount - totalRepaid);

  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const isOverdue = remainingBalance > 0 && debt.dueDate < todayStr;

  const handleDeleteRepayment = (repaymentId: string) => {
    if (confirm('Are you sure you want to delete this repayment record?')) {
      deleteDebtRepayment(repaymentId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="w-full max-w-lg bg-surface border border-border rounded-3xl shadow-modal overflow-hidden animate-scaleUp my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle bg-subtle/30">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-surface border border-border">
              <User className="w-4 h-4 text-charcoal-900" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-charcoal-900 tracking-tight">
                {debt.personName}
              </h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                    debt.type === 'given'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-purple-50 text-purple-700 border-purple-200'
                  }`}
                >
                  {debt.type === 'given' ? 'Money I Gave' : 'Money I Borrowed'}
                </span>
                <span
                  className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                    debt.status === 'fully_paid'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : debt.status === 'partially_paid'
                      ? 'bg-blue-50 text-blue-700 border-blue-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}
                >
                  {debt.status === 'fully_paid'
                    ? 'Fully Paid'
                    : debt.status === 'partially_paid'
                    ? 'Partially Paid'
                    : 'Pending'}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-full text-charcoal-400 hover:text-charcoal-900 hover:bg-subtle transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Key Amount Summary Grid */}
          <div className="bg-subtle/50 p-4 rounded-2xl border border-border-subtle grid grid-cols-3 gap-2 text-center">
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-400">
                Original
              </span>
              <span className="text-base font-bold text-charcoal-900">
                {settings.currency}
                {debt.amount.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-400">
                Total Repaid
              </span>
              <span className="text-base font-bold text-emerald-600">
                {settings.currency}
                {totalRepaid.toLocaleString()}
              </span>
            </div>
            <div>
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-400">
                Balance
              </span>
              <span
                className={`text-base font-bold ${
                  remainingBalance === 0 ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {settings.currency}
                {remainingBalance.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Overdue Alert Banner if applicable */}
          {isOverdue && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-2 text-rose-700 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span className="font-medium">
                This debt is overdue! Expected repayment was on{' '}
                {format(parseISO(debt.dueDate), 'dd MMM yyyy')}.
              </span>
            </div>
          )}

          {/* Details Metadata */}
          <div className="space-y-3 bg-surface border border-border rounded-2xl p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-charcoal-400 font-medium">Purpose / Description</span>
              <span className="font-semibold text-charcoal-900">{debt.description}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-charcoal-400 font-medium">Transaction Date</span>
              <span className="font-semibold text-charcoal-900">
                {format(parseISO(debt.date), 'dd MMM yyyy')}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-charcoal-400 font-medium">Due Date</span>
              <span
                className={`font-semibold ${
                  isOverdue ? 'text-rose-600' : 'text-charcoal-900'
                }`}
              >
                {format(parseISO(debt.dueDate), 'dd MMM yyyy')}
              </span>
            </div>
            {debt.phoneNumber && (
              <div className="flex items-center justify-between">
                <span className="text-charcoal-400 font-medium flex items-center gap-1">
                  <Phone className="w-3 h-3" /> Phone Number
                </span>
                <a
                  href={`tel:${debt.phoneNumber}`}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  {debt.phoneNumber}
                </a>
              </div>
            )}
            {debt.notes && (
              <div className="pt-2 border-t border-border-subtle">
                <span className="block text-charcoal-400 font-medium mb-1">Notes</span>
                <p className="text-charcoal-700 leading-relaxed bg-subtle/50 p-2.5 rounded-xl border border-border-subtle">
                  {debt.notes}
                </p>
              </div>
            )}
          </div>

          {/* Repayment History Log */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-charcoal-400 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-charcoal-600" />
                Repayment History ({debt.repayments?.length || 0})
              </h3>
              {remainingBalance > 0 && (
                <button
                  onClick={() => {
                    onClose();
                    onRecordRepayment(debt);
                  }}
                  className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Record Repayment</span>
                </button>
              )}
            </div>

            {!debt.repayments || debt.repayments.length === 0 ? (
              <div className="text-xs text-charcoal-400 py-6 text-center border border-dashed border-border rounded-2xl">
                No repayments recorded yet.
              </div>
            ) : (
              <div className="space-y-2">
                {debt.repayments.map((rep) => (
                  <div
                    key={rep.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-subtle/40 border border-border-subtle text-xs"
                  >
                    <div>
                      <div className="font-semibold text-charcoal-900">
                        {settings.currency}
                        {rep.amount.toLocaleString()}{' '}
                        <span className="font-normal text-charcoal-500">
                          via {rep.paymentMethod}
                        </span>
                      </div>
                      <div className="text-[11px] text-charcoal-400 mt-0.5">
                        {format(parseISO(rep.date), 'dd MMM yyyy')}
                        {rep.notes && ` • ${rep.notes}`}
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteRepayment(rep.id)}
                      className="p-1.5 text-charcoal-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Delete Repayment Record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal Actions Footer */}
        <div className="px-6 py-4 border-t border-border-subtle bg-subtle/30 flex items-center justify-between">
          <button
            onClick={() => {
              onClose();
              onEdit(debt);
            }}
            className="flex items-center gap-1.5 text-xs font-semibold text-charcoal-600 hover:text-charcoal-900 transition-colors"
          >
            <Edit2 className="w-3.5 h-3.5" />
            <span>Edit Debt</span>
          </button>

          <div className="flex items-center gap-3">
            {remainingBalance > 0 && (
              <button
                onClick={() => {
                  onClose();
                  onRecordRepayment(debt);
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-subtle"
              >
                Record Repayment
              </button>
            )}
            <button
              onClick={onClose}
              className="bg-charcoal-900 text-surface text-xs font-semibold px-4 py-2 rounded-xl"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
