import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { ActiveTab } from '../../types';
import {
  Home,
  Receipt,
  CreditCard,
  HandCoins,
  Calendar,
  BarChart3,
  Settings,
  Plus,
} from 'lucide-react';

interface NavItem {
  id: ActiveTab;
  label: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'debts', label: 'Debts', icon: HandCoins },
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Navbar: React.FC = () => {
  const { activeTab, setActiveTab, setIsAddExpenseOpen } = useFinance();

  return (
    <header className="sticky top-4 z-50 w-full max-w-7xl mx-auto px-4 sm:px-8 select-none">
      {/* Outer Glassmorphic Floating Container - Linear Obsidian Theme */}
      <div className="relative bg-zinc-950/80 backdrop-blur-[36px] border border-zinc-800/80 rounded-[22px] shadow-[0_12px_40px_rgba(0,0,0,0.35)] px-5 sm:px-8 py-2 flex items-center justify-between min-h-[64px] text-white transition-all duration-300">
        
        {/* Left Section: Compact Glass Logo Button containing KMR Text Logo */}
        <div className="flex items-center">
          <div className="w-10 h-9 rounded-[14px] bg-zinc-900/90 border border-zinc-700/60 flex items-center justify-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)] hover:bg-zinc-800 transition-all duration-200 cursor-pointer group px-2">
            <span className="font-black text-[11px] tracking-wider text-white group-hover:scale-105 transition-transform select-none">
              KMR
            </span>
          </div>
        </div>

        {/* Center Section: Linear Obsidian Horizontal Navigation Items */}
        <nav className="hidden md:flex items-center justify-center flex-1 mx-4 gap-6 lg:gap-10">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative group flex flex-col items-center justify-center py-0.5 transition-all duration-200 ${
                  isActive
                    ? 'text-white font-medium'
                    : 'text-zinc-400 hover:text-zinc-100 font-normal'
                }`}
              >
                <Icon
                  className={`w-4 h-4 mb-0.5 transition-all duration-200 stroke-[1.75] ${
                    isActive ? 'text-white scale-110 drop-shadow-[0_0_8px_rgba(255,255,255,0.6)]' : 'text-zinc-400 group-hover:text-zinc-200'
                  }`}
                />
                <span className="text-[12px] tracking-tight">{item.label}</span>

                {/* Underline Indicator for Active State */}
                {isActive && (
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-8 h-[2px] bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.9)] animate-fadeIn" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Section: Divider & Pill Action Button */}
        <div className="flex items-center gap-4">
          {/* Thin Translucent Vertical Divider */}
          <div className="hidden sm:block w-[1px] h-5 bg-zinc-800" />

          {/* Prominent Glassmorphic Pill Action Button */}
          <button
            onClick={() => setIsAddExpenseOpen(true)}
            className="flex items-center gap-1.5 bg-zinc-800/90 hover:bg-zinc-700/90 border border-zinc-700/70 text-white text-xs font-medium px-4 py-1.5 rounded-full transition-all duration-200 shadow-[0_4px_16px_rgba(0,0,0,0.2)] hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus className="w-3.5 h-3.5 text-white stroke-[2]" />
            <span>Add Expense</span>
          </button>
        </div>
      </div>
    </header>
  );
};
