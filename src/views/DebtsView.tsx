import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { DebtRecord, DebtType, DebtStatus } from '../types';
import { SummaryCard } from '../components/ui/SummaryCard';
import { DebtModal } from '../components/modals/DebtModal';
import { RepaymentModal } from '../components/modals/RepaymentModal';
import { DebtDetailModal } from '../components/modals/DebtDetailModal';
import {
  HandCoins,
  Plus,
  Search,
  Filter,
  ArrowUpDown,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Eye,
  Edit2,
  Trash2,
  DollarSign,
  Phone,
  Calendar,
  Layers,
  ArrowUpRight,
  ArrowDownLeft,
} from 'lucide-react';
import { format, parseISO } from 'date-fns';

type DueDateFilter = 'all' | 'overdue' | 'due_this_month' | 'due_today';
type SortOption = 'date_desc' | 'date_asc' | 'amount_desc' | 'amount_asc' | 'due_date_asc' | 'balance_desc';

export const DebtsView: React.FC = () => {
  const {
    debts,
    totalDebtGiven,
    totalAmountRepaid,
    pendingDebt,
    totalDebtIOwe,
    deleteDebt,
    settings,
  } = useFinance();

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingDebt, setEditingDebt] = useState<DebtRecord | null>(null);
  const [repaymentDebt, setRepaymentDebt] = useState<DebtRecord | null>(null);
  const [viewingDebt, setViewingDebt] = useState<DebtRecord | null>(null);

  // Search & Filters state
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | DebtType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | DebtStatus>('all');
  const [dueDateFilter, setDueDateFilter] = useState<DueDateFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');

  const todayStr = format(new Date(), 'yyyy-MM-dd');

  // Filter & Sort debts
  const filteredDebts = debts.filter((debt) => {
    // Search filter
    const matchesSearch =
      debt.personName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      debt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (debt.phoneNumber && debt.phoneNumber.includes(searchQuery));

    if (!matchesSearch) return false;

    // Type filter
    if (typeFilter !== 'all' && debt.type !== typeFilter) return false;

    // Status filter
    if (statusFilter !== 'all' && debt.status !== statusFilter) return false;

    // Repayments & Balance
    const repaid = debt.repayments
      ? debt.repayments.reduce((sum, r) => sum + r.amount, 0)
      : 0;
    const balance = debt.amount - repaid;

    // Due Date filter
    if (dueDateFilter === 'overdue') {
      if (!(balance > 0 && debt.dueDate < todayStr)) return false;
    } else if (dueDateFilter === 'due_today') {
      if (debt.dueDate !== todayStr) return false;
    } else if (dueDateFilter === 'due_this_month') {
      const currentMonthStr = format(new Date(), 'yyyy-MM');
      if (!debt.dueDate.startsWith(currentMonthStr)) return false;
    }

    return true;
  });

  // Sort debts
  const sortedDebts = [...filteredDebts].sort((a, b) => {
    const repaidA = a.repayments ? a.repayments.reduce((sum, r) => sum + r.amount, 0) : 0;
    const balanceA = a.amount - repaidA;

    const repaidB = b.repayments ? b.repayments.reduce((sum, r) => sum + r.amount, 0) : 0;
    const balanceB = b.amount - repaidB;

    switch (sortBy) {
      case 'date_desc':
        return new Date(b.date).getTime() - new Date(a.date).getTime();
      case 'date_asc':
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      case 'amount_desc':
        return b.amount - a.amount;
      case 'amount_asc':
        return a.amount - b.amount;
      case 'due_date_asc':
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      case 'balance_desc':
        return balanceB - balanceA;
      default:
        return 0;
    }
  });

  const handleDelete = (debt: DebtRecord) => {
    if (confirm(`Are you sure you want to delete the debt record for "${debt.personName}"?`)) {
      deleteDebt(debt.id);
    }
  };

  const handleEdit = (debt: DebtRecord) => {
    setEditingDebt(debt);
    setIsAddModalOpen(true);
  };

  const handleRecordRepayment = (debt: DebtRecord) => {
    setRepaymentDebt(debt);
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header & Prominent Add Debt Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-charcoal-900">
            Debts & Loans
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
            Track money lent to friends & family and obligations you owe to others.
          </p>
        </div>

        <button
          onClick={() => {
            setEditingDebt(null);
            setIsAddModalOpen(true);
          }}
          className="flex items-center gap-2 bg-charcoal-900 hover:bg-charcoal-800 text-surface text-xs font-semibold px-4.5 py-2.5 rounded-xl transition-all shadow-subtle active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Debt</span>
        </button>
      </div>

      {/* 4 Overview Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Debt Given */}
        <SummaryCard
          label="Total Debt Given"
          value={`${settings.currency}${totalDebtGiven.toLocaleString()}`}
          icon={ArrowUpRight}
          subtitle="Money lent to other people"
        />

        {/* Total Amount Repaid */}
        <SummaryCard
          label="Total Amount Repaid"
          value={`${settings.currency}${totalAmountRepaid.toLocaleString()}`}
          icon={CheckCircle2}
          subtitle="Received back from people"
        />

        {/* Pending Debt (Lent) */}
        <SummaryCard
          label="Pending Debt"
          value={`${settings.currency}${pendingDebt.toLocaleString()}`}
          icon={Clock}
          isPrimary={true}
          badgeText={pendingDebt > 0 ? 'To Collect' : 'All Clear'}
          subtitle="People still owe you"
        />

        {/* Total Debt I Owe */}
        <SummaryCard
          label="Total Debt I Owe"
          value={`${settings.currency}${totalDebtIOwe.toLocaleString()}`}
          icon={ArrowDownLeft}
          subtitle="Money borrowed from others"
        />
      </div>

      {/* Control Bar: Search & Filters */}
      <div className="bg-surface border border-border p-4 rounded-2xl shadow-subtle flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-400" />
          <input
            type="text"
            placeholder="Search by person name or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-subtle/60 border border-border rounded-xl pl-9 pr-4 py-2 text-xs text-charcoal-900 focus:outline-none focus:border-charcoal-900 transition-colors"
          />
        </div>

        {/* Filters Group */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Debt Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as any)}
            className="bg-subtle/60 border border-border rounded-xl px-3 py-2 text-xs text-charcoal-700 font-medium focus:outline-none focus:border-charcoal-900 cursor-pointer"
          >
            <option value="all">All Debt Types</option>
            <option value="given">Money I Gave</option>
            <option value="borrowed">Money I Borrowed</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="bg-subtle/60 border border-border rounded-xl px-3 py-2 text-xs text-charcoal-700 font-medium focus:outline-none focus:border-charcoal-900 cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="partially_paid">Partially Paid</option>
            <option value="fully_paid">Fully Paid</option>
          </select>

          {/* Due Date Filter */}
          <select
            value={dueDateFilter}
            onChange={(e) => setDueDateFilter(e.target.value as any)}
            className="bg-subtle/60 border border-border rounded-xl px-3 py-2 text-xs text-charcoal-700 font-medium focus:outline-none focus:border-charcoal-900 cursor-pointer"
          >
            <option value="all">All Due Dates</option>
            <option value="overdue">Overdue Debts ⚠️</option>
            <option value="due_this_month">Due This Month</option>
            <option value="due_today">Due Today</option>
          </select>

          {/* Sort Selector */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-subtle/60 border border-border rounded-xl px-3 py-2 text-xs text-charcoal-700 font-medium focus:outline-none focus:border-charcoal-900 cursor-pointer"
          >
            <option value="date_desc">Newest First</option>
            <option value="date_asc">Oldest First</option>
            <option value="due_date_asc">Due Date (Earliest)</option>
            <option value="amount_desc">Amount (High to Low)</option>
            <option value="amount_asc">Amount (Low to High)</option>
            <option value="balance_desc">Balance (High to Low)</option>
          </select>
        </div>
      </div>

      {/* Debt Records Table Container */}
      <div className="bg-surface border border-border rounded-2xl shadow-subtle overflow-hidden">
        <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
          <h2 className="text-sm font-semibold text-charcoal-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-charcoal-400" />
            <span>Debt Records ({sortedDebts.length})</span>
          </h2>
        </div>

        {sortedDebts.length === 0 ? (
          <div className="p-12 text-center">
            <HandCoins className="w-10 h-10 text-charcoal-300 mx-auto mb-3" />
            <h3 className="text-sm font-semibold text-charcoal-700">No debt records found</h3>
            <p className="text-xs text-charcoal-400 mt-1 max-w-sm mx-auto">
              {searchQuery || typeFilter !== 'all' || statusFilter !== 'all' || dueDateFilter !== 'all'
                ? 'Try adjusting your search terms or active filters.'
                : 'Click "+ Add Debt" above to create your first debt record.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-subtle/50 text-charcoal-400 font-semibold uppercase text-[10px] tracking-wider border-b border-border-subtle">
                  <th className="py-3.5 px-6">Person</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 text-right">Original Amount</th>
                  <th className="py-3.5 px-4 text-right">Repaid</th>
                  <th className="py-3.5 px-4 text-right">Balance</th>
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Due Date</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle">
                {sortedDebts.map((debt) => {
                  const repaid = debt.repayments
                    ? debt.repayments.reduce((sum, r) => sum + r.amount, 0)
                    : 0;
                  const balance = Math.max(0, debt.amount - repaid);
                  const isOverdue = balance > 0 && debt.dueDate < todayStr;

                  return (
                    <tr
                      key={debt.id}
                      className="hover:bg-subtle/30 transition-colors group"
                    >
                      {/* Person Name & Purpose */}
                      <td className="py-4 px-6">
                        <div className="font-semibold text-charcoal-900">{debt.personName}</div>
                        <div className="text-[11px] text-charcoal-400 mt-0.5 truncate max-w-[180px]">
                          {debt.description}
                        </div>
                        {debt.phoneNumber && (
                          <div className="text-[10px] text-charcoal-400 flex items-center gap-1 mt-0.5">
                            <Phone className="w-2.5 h-2.5 text-charcoal-400" />
                            <span>{debt.phoneNumber}</span>
                          </div>
                        )}
                      </td>

                      {/* Debt Type Badge */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-block text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
                            debt.type === 'given'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80'
                              : 'bg-purple-50 text-purple-700 border-purple-200/80'
                          }`}
                        >
                          {debt.type === 'given' ? 'Money Given' : 'Money Borrowed'}
                        </span>
                      </td>

                      {/* Original Amount */}
                      <td className="py-4 px-4 text-right font-bold text-charcoal-900">
                        {settings.currency}
                        {debt.amount.toLocaleString()}
                      </td>

                      {/* Repaid Amount */}
                      <td className="py-4 px-4 text-right font-medium text-emerald-600">
                        {settings.currency}
                        {repaid.toLocaleString()}
                      </td>

                      {/* Remaining Balance */}
                      <td className="py-4 px-4 text-right font-bold">
                        <span
                          className={balance === 0 ? 'text-emerald-600' : 'text-rose-600'}
                        >
                          {settings.currency}
                          {balance.toLocaleString()}
                        </span>
                      </td>

                      {/* Date */}
                      <td className="py-4 px-4 text-charcoal-500 font-medium">
                        {format(parseISO(debt.date), 'dd MMM yyyy')}
                      </td>

                      {/* Due Date */}
                      <td className="py-4 px-4 font-medium">
                        <div
                          className={`flex items-center gap-1 ${
                            isOverdue ? 'text-rose-600 font-bold' : 'text-charcoal-700'
                          }`}
                        >
                          {isOverdue && <AlertTriangle className="w-3 h-3 text-rose-600 shrink-0" />}
                          <span>{format(parseISO(debt.dueDate), 'dd MMM yyyy')}</span>
                        </div>
                        {isOverdue && (
                          <span className="text-[9px] font-bold text-rose-600 bg-rose-50 border border-rose-200 px-1.5 py-0.2 rounded-full inline-block mt-0.5">
                            Overdue
                          </span>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td className="py-4 px-4">
                        <span
                          className={`inline-block text-[10px] font-semibold px-2.5 py-0.5 rounded-full border ${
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
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Record Repayment Action */}
                          {balance > 0 && (
                            <button
                              onClick={() => handleRecordRepayment(debt)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-semibold transition-all shadow-subtle flex items-center gap-1 mr-1"
                              title="Record Repayment"
                            >
                              <DollarSign className="w-3 h-3" />
                              <span className="hidden sm:inline">Repay</span>
                            </button>
                          )}

                          {/* View details */}
                          <button
                            onClick={() => setViewingDebt(debt)}
                            className="p-1.5 text-charcoal-400 hover:text-charcoal-900 hover:bg-subtle rounded-lg transition-colors"
                            title="View Debt Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit debt */}
                          <button
                            onClick={() => handleEdit(debt)}
                            className="p-1.5 text-charcoal-400 hover:text-charcoal-900 hover:bg-subtle rounded-lg transition-colors"
                            title="Edit Debt"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          {/* Delete debt */}
                          <button
                            onClick={() => handleDelete(debt)}
                            className="p-1.5 text-charcoal-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Debt Modal */}
      <DebtModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        initialData={editingDebt}
      />

      {/* Record Repayment Modal */}
      <RepaymentModal
        isOpen={!!repaymentDebt}
        onClose={() => setRepaymentDebt(null)}
        debt={repaymentDebt}
      />

      {/* View Debt Details Modal */}
      <DebtDetailModal
        isOpen={!!viewingDebt}
        onClose={() => setViewingDebt(null)}
        debt={viewingDebt}
        onEdit={handleEdit}
        onRecordRepayment={handleRecordRepayment}
      />
    </div>
  );
};
