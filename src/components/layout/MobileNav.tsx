import React from 'react';
import { useFinance } from '../../context/FinanceContext';
import { ActiveTab } from '../../types';
import {
  LayoutDashboard,
  Receipt,
  CreditCard,
  HandCoins,
  Calendar as CalendarIcon,
  BarChart3,
  Settings,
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
  { id: 'debts', label: 'Debts', icon: HandCoins },
  { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab } = useFinance();

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-border px-2 py-2 select-none">
      <div className="flex items-center justify-around">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center w-full py-1 rounded-xl transition-all ${
                isActive ? 'text-charcoal-900 font-semibold' : 'text-charcoal-400 hover:text-charcoal-600'
              }`}
            >
              <div className={`p-1 rounded-lg ${isActive ? 'bg-subtle' : ''}`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[10px] mt-0.5 font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
