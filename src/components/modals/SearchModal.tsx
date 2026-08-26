import React, { useState, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Search, X, Receipt, CreditCard, ArrowRight } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export const SearchModal: React.FC = () => {
  const { isSearchOpen, setIsSearchOpen, expenses, payments, settings, setActiveTab } = useFinance();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
      if (e.key === 'Escape' && isSearchOpen) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isSearchOpen, setIsSearchOpen]);

  if (!isSearchOpen) return null;

  const trimmed = query.trim().toLowerCase();

  const matchingExpenses = trimmed
    ? expenses.filter(
        (e) =>
          e.description.toLowerCase().includes(trimmed) ||
          e.category.toLowerCase().includes(trimmed) ||
          e.paymentMethod.toLowerCase().includes(trimmed) ||
          e.amount.toString().includes(trimmed) ||
          (e.note && e.note.toLowerCase().includes(trimmed))
      )
    : expenses.slice(0, 5);

  const matchingPayments = trimmed
    ? payments.filter(
        (p) =>
          p.name.toLowerCase().includes(trimmed) ||
          p.amount.toString().includes(trimmed)
      )
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-charcoal-900/40 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-xl bg-surface border border-border rounded-3xl shadow-modal overflow-hidden animate-scaleUp">
        {/* Search input header */}
        <div className="flex items-center gap-3 px-5 py-3.5 border-b border-border-subtle">
          <Search className="w-4 h-4 text-charcoal-400" />
          <input
            type="text"
            autoFocus
            placeholder="Search Swiggy, Food, UPI, ₹250..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-sm text-charcoal-900 placeholder-charcoal-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="text-xs text-charcoal-400 hover:text-charcoal-700"
            >
              Clear
            </button>
          )}
          <button
            onClick={() => setIsSearchOpen(false)}
            className="p-1 rounded-full text-charcoal-400 hover:text-charcoal-900 hover:bg-subtle transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Results */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-4">
          {matchingPayments.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400 px-2 mb-2">
                Payments ({matchingPayments.length})
              </div>
              <div className="space-y-1">
                {matchingPayments.map((p) => (
                  <div
                    key={p.id}
                    onClick={() => {
                      setIsSearchOpen(false);
                      setActiveTab('payments');
                    }}
                    className="flex items-center justify-between p-3 rounded-2xl hover:bg-subtle/80 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-subtle text-charcoal-600">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-charcoal-900">
                          {p.name}
                        </div>
                        <div className="text-[11px] text-charcoal-400">
                          Every {p.dueDay}th
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-charcoal-900">
                        {settings.currency}
                        {p.amount.toLocaleString()}
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-charcoal-400" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400 px-2 mb-2">
              {query ? `Expenses (${matchingExpenses.length})` : 'Recent Expenses'}
            </div>

            {matchingExpenses.length === 0 ? (
              <div className="text-center py-8 text-xs text-charcoal-400">
                No matching expenses found for "{query}"
              </div>
            ) : (
              <div className="space-y-1">
                {matchingExpenses.map((exp) => (
                  <div
                    key={exp.id}
                    onClick={() => {
                      setIsSearchOpen(false);
                      setActiveTab('expenses');
                    }}
                    className="flex items-center justify-between p-3 rounded-2xl hover:bg-subtle/80 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-xl bg-subtle text-charcoal-600">
                        <Receipt className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-charcoal-900">
                          {exp.description}
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-charcoal-400 mt-0.5">
                          <span>{exp.category}</span>
                          <span>•</span>
                          <span>{exp.paymentMethod}</span>
                          <span>•</span>
                          <span>{format(parseISO(exp.date), 'dd MMM')}</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-xs font-semibold text-charcoal-900">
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
    </div>
  );
};
