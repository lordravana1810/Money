import React, { useState } from 'react';
import { useFinance } from '../context/FinanceContext';
import { DateDetailsModal } from '../components/modals/DateDetailsModal';
import {
  format,
  parseISO,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  getDay,
  getDate,
  addMonths,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight, CreditCard, Receipt } from 'lucide-react';

export const CalendarView: React.FC = () => {
  const { selectedMonth, setSelectedMonth, expenses, payments, settings } = useFinance();
  const [selectedDateStr, setSelectedDateStr] = useState<string | null>(null);

  const monthDate = parseISO(`${selectedMonth}-01`);
  const monthStart = startOfMonth(monthDate);
  const monthEnd = endOfMonth(monthDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Grid offset padding (0 = Sunday, 1 = Monday, etc.)
  const startDayOffset = getDay(monthStart);

  const handlePrevMonth = () => {
    const d = subMonths(monthDate, 1);
    setSelectedMonth(format(d, 'yyyy-MM'));
  };

  const handleNextMonth = () => {
    const d = addMonths(monthDate, 1);
    setSelectedMonth(format(d, 'yyyy-MM'));
  };

  // Find expenses for selected inspected date
  const modalExpenses = selectedDateStr
    ? expenses.filter((e) => e.date === selectedDateStr)
    : [];

  // Find payments due on selected inspected date
  const modalDayNum = selectedDateStr ? getDate(parseISO(selectedDateStr)) : 0;
  const modalPayments = selectedDateStr
    ? payments.filter((p) => p.dueDay === modalDayNum)
    : [];

  const todayDateStr = format(new Date(), 'yyyy-MM-dd');

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Calendar Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-charcoal-900">
            Monthly Calendar
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-500 mt-1">
            Visual breakdown of payment obligations and logged daily expenses.
          </p>
        </div>

        {/* Month Selector Navigation */}
        <div className="flex items-center gap-2 bg-surface border border-border px-3 py-1.5 rounded-2xl shadow-subtle">
          <button
            onClick={handlePrevMonth}
            className="p-1 text-charcoal-400 hover:text-charcoal-900 rounded-lg hover:bg-subtle"
            title="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-charcoal-900 px-2 min-w-[110px] text-center">
            {format(monthDate, 'MMMM yyyy')}
          </span>
          <button
            onClick={handleNextMonth}
            className="p-1 text-charcoal-400 hover:text-charcoal-900 rounded-lg hover:bg-subtle"
            title="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Legend Bar */}
      <div className="flex items-center gap-4 text-xs text-charcoal-500 bg-surface border border-border px-4 py-2.5 rounded-2xl shadow-subtle">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-charcoal-900" />
          <span>Payment Due</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          <span>Expense Recorded</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          <span>Both Due & Spent</span>
        </div>
      </div>

      {/* Calendar Grid Container */}
      <div className="bg-surface border border-border rounded-3xl shadow-subtle p-4 sm:p-6 overflow-hidden">
        {/* Day of Week Headers */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2 text-center">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div
              key={d}
              className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-400 py-1"
            >
              {d}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {/* Empty lead cells */}
          {Array.from({ length: startDayOffset }).map((_, i) => (
            <div
              key={`empty-${i}`}
              className="h-20 sm:h-24 rounded-2xl bg-subtle/20 border border-transparent"
            />
          ))}

          {/* Actual Month Days */}
          {daysInMonth.map((day) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const dayNum = getDate(day);

            // Calculate payments due on this day
            const dayPayments = payments.filter((p) => p.dueDay === dayNum);
            const hasPayments = dayPayments.length > 0;

            // Calculate expenses on this day
            const dayExpenses = expenses.filter((e) => e.date === dateStr);
            const hasExpenses = dayExpenses.length > 0;

            const dayExpenseTotal = dayExpenses.reduce((s, e) => s + e.amount, 0);

            const isToday = dateStr === todayDateStr;

            return (
              <button
                key={dateStr}
                onClick={() => setSelectedDateStr(dateStr)}
                className={`h-20 sm:h-24 p-1.5 sm:p-2.5 rounded-2xl border text-left flex flex-col justify-between transition-all group hover:border-charcoal-900 hover:shadow-subtle ${
                  isToday
                    ? 'border-charcoal-900 bg-subtle/80 font-bold'
                    : 'border-border-subtle bg-surface hover:bg-subtle/40'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-xs font-semibold ${
                      isToday
                        ? 'w-6 h-6 rounded-full bg-charcoal-900 text-surface flex items-center justify-center'
                        : 'text-charcoal-900'
                    }`}
                  >
                    {dayNum}
                  </span>

                  {/* Dot status badges */}
                  <div className="flex items-center gap-1">
                    {hasPayments && hasExpenses ? (
                      <span className="w-2 h-2 rounded-full bg-amber-500" title="Both" />
                    ) : hasPayments ? (
                      <span className="w-2 h-2 rounded-full bg-charcoal-900" title="Payment Due" />
                    ) : hasExpenses ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-500" title="Expense Recorded" />
                    ) : null}
                  </div>
                </div>

                {/* Micro preview content */}
                <div className="space-y-0.5 overflow-hidden">
                  {hasPayments && (
                    <div className="text-[10px] text-charcoal-600 font-medium truncate flex items-center gap-0.5">
                      <CreditCard className="w-2.5 h-2.5 text-charcoal-400 shrink-0" />
                      <span>{dayPayments[0].name}</span>
                    </div>
                  )}
                  {hasExpenses && (
                    <div className="text-[10px] text-emerald-700 font-semibold truncate flex items-center gap-0.5">
                      <Receipt className="w-2.5 h-2.5 text-emerald-500 shrink-0" />
                      <span>
                        {settings.currency}
                        {dayExpenseTotal.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Date Details Modal Drawer */}
      <DateDetailsModal
        isOpen={Boolean(selectedDateStr)}
        onClose={() => setSelectedDateStr(null)}
        selectedDate={selectedDateStr || ''}
        dayExpenses={modalExpenses}
        dayPayments={modalPayments}
      />
    </div>
  );
};
