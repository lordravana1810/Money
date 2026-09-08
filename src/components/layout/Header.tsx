import React, { useMemo } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Search, Plus, Calendar } from 'lucide-react';
import { format, addMonths } from 'date-fns';

export const Header: React.FC = () => {
  const {
    setIsSearchOpen,
    setIsAddExpenseOpen,
    selectedMonth,
    setSelectedMonth,
  } = useFinance();

  const monthOptions = useMemo(() => {
    const options = [];
    const now = new Date();
    for (let i = -6; i <= 6; i++) {
      const d = addMonths(now, i);
      options.push({
        value: format(d, 'yyyy-MM'),
        label: format(d, 'MMMM yyyy'),
      });
    }
    if (!options.some((o) => o.value === selectedMonth)) {
      options.push({
        value: selectedMonth,
        label: selectedMonth,
      });
    }
    return options;
  }, [selectedMonth]);

  return (
    <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-md border-b border-border/60 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
      {/* Left: Mobile Brand & Month Selector */}
      <div className="flex items-center gap-3">
        <div className="lg:hidden w-7 h-7 rounded-lg bg-charcoal-900 text-surface flex items-center justify-center font-bold text-xs">
          M
        </div>

        <div className="flex items-center gap-2 bg-surface border border-border px-3 py-1.5 rounded-xl shadow-subtle text-xs font-medium text-charcoal-700">
          <Calendar className="w-3.5 h-3.5 text-charcoal-400" />
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-transparent text-charcoal-900 font-medium focus:outline-none cursor-pointer pr-1"
          >
            {monthOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Right: Search & Add Expense */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Search trigger */}
        <button
          onClick={() => setIsSearchOpen(true)}
          className="flex items-center gap-2 bg-surface border border-border hover:border-charcoal-300 text-charcoal-500 hover:text-charcoal-900 px-3 py-1.5 rounded-xl text-xs transition-all shadow-subtle"
          title="Search (Cmd+K)"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden sm:inline font-medium">Search...</span>
          <kbd className="hidden sm:inline text-[10px] bg-subtle px-1.5 py-0.5 rounded text-charcoal-400 border border-border">
            ⌘K
          </kbd>
        </button>

        {/* Quick Add Expense Button */}
        <button
          onClick={() => setIsAddExpenseOpen(true)}
          className="flex items-center gap-1.5 bg-charcoal-900 hover:bg-charcoal-800 text-surface text-xs font-semibold px-3.5 py-1.5 rounded-xl transition-all shadow-subtle active:scale-[0.98]"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden xs:inline">+ Expense</span>
        </button>
      </div>
    </header>
  );
};
