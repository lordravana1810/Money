import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { DebtRecord, DebtType, DebtStatus } from '../../types';
import { X, Check, HandCoins } from 'lucide-react';
import { format, addMonths } from 'date-fns';

interface DebtModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: DebtRecord | null;
}

export const DebtModal: React.FC<DebtModalProps> = ({
  isOpen,
  onClose,
  initialData,
}) => {
  const { addDebt, editDebt, settings } = useFinance();

  const [personName, setPersonName] = useState('');
  const [type, setType] = useState<DebtType>('given');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => format(new Date(), 'yyyy-MM-dd'));
  const [dueDate, setDueDate] = useState(() => format(addMonths(new Date(), 1), 'yyyy-MM-dd'));
  const [description, setDescription] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState<DebtStatus>('pending');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (initialData) {
      setPersonName(initialData.personName);
      setType(initialData.type);
      setAmount(initialData.amount.toString());
      setDate(initialData.date);
      setDueDate(initialData.dueDate);
      setDescription(initialData.description);
      setPhoneNumber(initialData.phoneNumber || '');
      setNotes(initialData.notes || '');
      setStatus(initialData.status);
      setErrorMsg('');
    } else {
      setPersonName('');
      setType('given');
      setAmount('');
      setDate(format(new Date(), 'yyyy-MM-dd'));
      setDueDate(format(addMonths(new Date(), 1), 'yyyy-MM-dd'));
      setDescription('');
      setPhoneNumber('');
      setNotes('');
      setStatus('pending');
      setErrorMsg('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('Please enter a valid positive debt amount.');
      return;
    }

    if (!personName.trim()) {
      setErrorMsg("Person's name is required.");
      return;
    }

    if (!description.trim()) {
      setErrorMsg('Purpose / Description is required.');
      return;
    }

    if (initialData) {
      editDebt(initialData.id, {
        personName: personName.trim(),
        type,
        amount: parsedAmount,
        date,
        dueDate,
        description: description.trim(),
        phoneNumber: phoneNumber.trim() || undefined,
        notes: notes.trim() || undefined,
        status,
      });
    } else {
      addDebt({
        personName: personName.trim(),
        type,
        amount: parsedAmount,
        date,
        dueDate,
        description: description.trim(),
        phoneNumber: phoneNumber.trim() || undefined,
        notes: notes.trim() || undefined,
        status,
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="w-full max-w-lg bg-surface border border-border rounded-3xl shadow-modal overflow-hidden animate-scaleUp my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border-subtle">
          <div className="flex items-center gap-2">
            <HandCoins className="w-4 h-4 text-charcoal-900" />
            <h2 className="text-sm font-semibold text-charcoal-900 tracking-tight">
              {initialData ? 'Edit Debt Record' : 'Add New Debt'}
            </h2>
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

          {/* Debt Type Selector */}
          <div>
            <label className="block text-xs font-medium text-charcoal-500 mb-2">
              Debt Type
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setType('given')}
                className={`py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all border ${
                  type === 'given'
                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                    : 'bg-surface text-charcoal-600 border-border hover:border-charcoal-300'
                }`}
              >
                <span>Money I Gave (Lent)</span>
              </button>

              <button
                type="button"
                onClick={() => setType('borrowed')}
                className={`py-2.5 px-4 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all border ${
                  type === 'borrowed'
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : 'bg-surface text-charcoal-600 border-border hover:border-charcoal-300'
                }`}
              >
                <span>Money I Borrowed</span>
              </button>
            </div>
          </div>

          {/* Amount input */}
          <div className="bg-subtle/50 p-4 rounded-2xl border border-border-subtle text-center">
            <label className="block text-[11px] font-semibold uppercase tracking-wider text-charcoal-400 mb-1">
              {type === 'given' ? 'Amount Lent' : 'Amount Borrowed'} ({settings.currency})
            </label>
            <div className="relative inline-flex items-center justify-center">
              <span className="text-3xl font-bold text-charcoal-900 mr-1">
                {settings.currency}
              </span>
              <input
                type="number"
                step="any"
                required
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-44 text-3xl font-bold text-charcoal-900 bg-transparent focus:outline-none text-left tracking-tight placeholder-charcoal-300"
              />
            </div>
          </div>

          {/* Person Name & Phone Number */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                Person's Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Rahul Sharma"
                value={personName}
                onChange={(e) => setPersonName(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                Phone Number (Optional)
              </label>
              <input
                type="tel"
                placeholder="+91 98765 43210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
              />
            </div>
          </div>

          {/* Purpose / Description */}
          <div>
            <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
              Purpose / Description <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Medical emergency, trip advance, rent help"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-surface border border-border rounded-xl px-3.5 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
            />
          </div>

          {/* Transaction Date & Due Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                Date Given / Borrowed
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
                Expected Due Date
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-surface border border-border rounded-xl px-3.5 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors cursor-pointer"
              />
            </div>
          </div>

          {/* Status Selection */}
          <div>
            <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
              Current Status
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setStatus('pending')}
                className={`py-2 px-2 rounded-xl text-[11px] font-medium transition-all border ${
                  status === 'pending'
                    ? 'bg-amber-500 text-white border-amber-500'
                    : 'bg-surface text-charcoal-600 border-border hover:border-charcoal-300'
                }`}
              >
                Pending
              </button>
              <button
                type="button"
                onClick={() => setStatus('partially_paid')}
                className={`py-2 px-2 rounded-xl text-[11px] font-medium transition-all border ${
                  status === 'partially_paid'
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-surface text-charcoal-600 border-border hover:border-charcoal-300'
                }`}
              >
                Partially Paid
              </button>
              <button
                type="button"
                onClick={() => setStatus('fully_paid')}
                className={`py-2 px-2 rounded-xl text-[11px] font-medium transition-all border ${
                  status === 'fully_paid'
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-surface text-charcoal-600 border-border hover:border-charcoal-300'
                }`}
              >
                Fully Paid
              </button>
            </div>
          </div>

          {/* Notes optional */}
          <div>
            <label className="block text-xs font-medium text-charcoal-500 mb-1.5">
              Additional Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Terms of repayment, payment mode preference..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-surface border border-border rounded-xl p-3 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors resize-none"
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
              className="flex items-center gap-2 bg-charcoal-900 hover:bg-charcoal-800 text-surface font-semibold text-xs px-5 py-2.5 rounded-xl transition-all shadow-subtle active:scale-[0.98]"
            >
              <Check className="w-4 h-4" />
              <span>{initialData ? 'Save Changes' : 'Save Debt'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
