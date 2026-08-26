import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { ActiveTab } from '../../types';
import {
  LayoutDashboard,
  Receipt,
  CreditCard,
  Calendar as CalendarIcon,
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
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'expenses', label: 'Expenses', icon: Receipt },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, setIsAddExpenseOpen, settings } = useFinance();

  return (
    <aside className="hidden lg:flex flex-col w-64 border-r border-border bg-surface h-screen sticky top-0 px-4 py-6 justify-between select-none">
      <div className="space-y-6">
        {/* Brand Header */}
        <div className="flex items-center justify-between px-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-charcoal-900 text-surface flex items-center justify-center font-bold text-sm shadow-subtle">
              M
            </div>
            <div>
              <h1 className="font-semibold text-sm text-charcoal-900 tracking-tight leading-none">
                Maneesh
              </h1>
              <p className="text-[11px] text-charcoal-400 font-normal mt-0.5">
                Personal Finance
              </p>
            </div>
          </div>
        </div>

        {/* Quick Action Button */}
        <div className="px-1">
          <button
            onClick={() => setIsAddExpenseOpen(true)}
            className="w-full flex items-center justify-center gap-2 bg-charcoal-900 hover:bg-charcoal-800 text-surface font-medium text-xs py-2.5 px-4 rounded-xl transition-all shadow-subtle hover:shadow-card active:scale-[0.98]"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-subtle text-charcoal-900 font-semibold'
                    : 'text-charcoal-500 hover:text-charcoal-900 hover:bg-subtle/60'
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-charcoal-900' : 'text-charcoal-400'
                  }`}
                />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer Profile status */}
      <div className="pt-4 border-t border-border-subtle px-3 flex items-center justify-between text-xs text-charcoal-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[11px] font-medium text-charcoal-500">Live Sync</span>
        </div>
        <span className="text-[11px] font-mono text-charcoal-400">
          {settings.currency} INR
        </span>
      </div>
    </aside>
  );
};
