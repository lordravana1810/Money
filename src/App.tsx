import React from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { Navbar } from './components/layout/Navbar';
import { MobileNav } from './components/layout/MobileNav';
import { SearchModal } from './components/modals/SearchModal';
import { OverviewView } from './views/OverviewView';
import { ExpensesView } from './views/ExpensesView';
import { PaymentsView } from './views/PaymentsView';
import { DebtsView } from './views/DebtsView';
import { CalendarView } from './views/CalendarView';
import { ReportsView } from './views/ReportsView';
import { SettingsView } from './views/SettingsView';

const MainContent: React.FC = () => {
  const { activeTab } = useFinance();

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 pb-24 lg:pb-8">
      {activeTab === 'overview' && <OverviewView />}
      {activeTab === 'expenses' && <ExpensesView />}
      {activeTab === 'payments' && <PaymentsView />}
      {activeTab === 'debts' && <DebtsView />}
      {activeTab === 'calendar' && <CalendarView />}
      {activeTab === 'reports' && <ReportsView />}
      {activeTab === 'settings' && <SettingsView />}
    </main>
  );
};

export function App() {
  return (
    <FinanceProvider>
      <div className="min-h-screen bg-background text-charcoal-900 flex flex-col antialiased">
        {/* Horizontal Glassmorphic Top Navbar */}
        <Navbar />

        {/* Main Content Workspace */}
        <MainContent />

        {/* Mobile Navigation */}
        <MobileNav />

        {/* Global Search Modal */}
        <SearchModal />
      </div>
    </FinanceProvider>
  );
}

export default App;
