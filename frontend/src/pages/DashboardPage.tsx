import React from 'react';
import { StatCards } from '../components/dashboard/StatCards';
import { BudgetProgress } from '../components/dashboard/BudgetProgress';
import { QuickInsights } from '../components/dashboard/QuickInsights';
import { UpcomingRecurring } from '../components/dashboard/UpcomingRecurring';
import { MonthlyTrendChart } from '../components/charts/MonthlyTrendChart';
import { ExpenseDistributionChart } from '../components/charts/ExpenseDistributionChart';
import { WeeklySpendingChart } from '../components/charts/WeeklySpendingChart';
import { IncomeVsExpensesChart } from '../components/charts/IncomeVsExpensesChart';
import { TopCategoriesChart } from '../components/charts/TopCategoriesChart';
import { TransactionsTable } from '../components/transactions/TransactionsTable';
import { useData } from '../context/DataContext';
import { Transaction } from '../types';
import { Plus } from 'lucide-react';

interface DashboardPageProps {
  onOpenAddModal: () => void;
  onEditTransaction: (tx: Transaction) => void;
  onNavigateToTransactions: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  onOpenAddModal,
  onEditTransaction,
  onNavigateToTransactions,
}) => {
  const { filteredTransactions } = useData();

  return (
    <div className="space-y-6 pb-12">
      {/* Page Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-0.5">
            Overview
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
            Financial Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-0.5">
            Real-time analysis of your income, expenses, and cash flow
          </p>
        </div>

        <button
          onClick={onOpenAddModal}
          className="btn-primary py-2.5 px-4 text-xs sm:text-sm flex items-center gap-2 self-start sm:self-auto shrink-0 shadow-sm"
        >
          <Plus size={16} />
          Add Expense
        </button>
      </div>

      {/* Stat Cards */}
      <StatCards />

      {/* Grid Row 1: Line Chart (hidden on mobile) + Budget Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="hidden md:block lg:col-span-2 min-w-0">
          <MonthlyTrendChart />
        </div>
        <div className="lg:col-span-1 min-w-0">
          <BudgetProgress />
        </div>
      </div>

      {/* Grid Row 2: Donut + Income vs Expenses (hidden on mobile) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="min-w-0">
          <ExpenseDistributionChart />
        </div>
        <div className="hidden md:block min-w-0">
          <IncomeVsExpensesChart />
        </div>

        {/* <WeeklySpendingChart /> */}
      </div>

      {/* Grid Row 3: Income vs Expenses + Top Categories */}
      {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TopCategoriesChart />
      </div> */}

      {/* Grid Row 3: Recent Transactions Table + Upcoming Recurring & Quick Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2">
          <TransactionsTable
            transactions={filteredTransactions}
            onEditTransaction={onEditTransaction}
            limit={6}
            showViewAll={true}
            onViewAllClick={onNavigateToTransactions}
          />
        </div>
        <div className="lg:col-span-1 space-y-6">
          <QuickInsights />
          <UpcomingRecurring />
        </div>
      </div>
    </div>
  );
};
