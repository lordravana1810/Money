import React, { useState, useRef, useEffect } from 'react';
import { useFinance } from '../../context/FinanceContext';
import { Calendar, ChevronDown, Check } from 'lucide-react';

const AVAILABLE_MONTHS = [
  { value: '2026-01', label: 'January 2026' },
  { value: '2026-02', label: 'February 2026' },
  { value: '2026-03', label: 'March 2026' },
  { value: '2026-04', label: 'April 2026' },
  { value: '2026-05', label: 'May 2026' },
  { value: '2026-06', label: 'June 2026' },
  { value: '2026-07', label: 'July 2026' },
  { value: '2026-08', label: 'August 2026' },
  { value: '2026-09', label: 'September 2026' },
  { value: '2026-10', label: 'October 2026' },
  { value: '2026-11', label: 'November 2026' },
  { value: '2026-12', label: 'December 2026' },
];

export const MonthDropdown: React.FC = () => {
  const { selectedMonth, setSelectedMonth } = useFinance();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedItem = AVAILABLE_MONTHS.find((m) => m.value === selectedMonth) || AVAILABLE_MONTHS[7];

  return (
    <div ref={dropdownRef} className="relative inline-block select-none">
      {/* Translucent Glass Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-surface/90 hover:bg-surface border border-border/80 text-charcoal-900 text-xs font-semibold px-3.5 py-2 rounded-2xl shadow-subtle backdrop-blur-xl transition-all duration-200 active:scale-[0.98]"
      >
        <Calendar className="w-3.5 h-3.5 text-charcoal-500" />
        <span>{selectedItem.label}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-charcoal-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Translucent Glass Menu Popover */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-48 bg-surface/90 backdrop-blur-2xl border border-border/80 rounded-2xl shadow-modal p-1.5 z-50 animate-scaleUp space-y-0.5 max-h-64 overflow-y-auto">
          {AVAILABLE_MONTHS.map((month) => {
            const isSelected = month.value === selectedMonth;
            return (
              <button
                key={month.value}
                type="button"
                onClick={() => {
                  setSelectedMonth(month.value);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-xs font-medium rounded-xl transition-all ${
                  isSelected
                    ? 'bg-charcoal-900 text-surface font-semibold shadow-subtle'
                    : 'text-charcoal-600 hover:text-charcoal-900 hover:bg-subtle/80'
                }`}
              >
                <span>{month.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-surface" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
