import React from 'react';
import type { FC } from 'react';
import { ArrowDownLeft, ArrowUpRight, DollarSign, Wallet } from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatCurrency } from '../utils/formatters';
import { IncomeVsExpensesChart } from '../components/charts/IncomeVsExpensesChart';
import { MonthlyTrendChart } from '../components/charts/MonthlyTrendChart';

export const CashFlowPage: FC = () => {
  const { summary, monthlyTrends } = useData();

  const netCashFlow = summary.totalIncome - summary.totalExpense;

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
          Cash Flow Analysis
        </h1>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Monitor incoming liquidity vs outgoing expenses to optimize net cash retention
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">
              Total Inflow (Income)
            </span>
            <div className="w-8 h-8 rounded-xl bg-success-light text-success-dark flex items-center justify-center">
              <ArrowDownLeft size={18} />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-success-dark tracking-tight">
            {formatCurrency(summary.totalIncome)}
          </h2>
          <p className="text-xs text-muted mt-1">From all income streams</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">
              Total Outflow (Expenses)
            </span>
            <div className="w-8 h-8 rounded-xl bg-danger-light text-danger-dark flex items-center justify-center">
              <ArrowUpRight size={18} />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-danger-dark tracking-tight">
            {formatCurrency(summary.totalExpense)}
          </h2>
          <p className="text-xs text-muted mt-1">Across all categories</p>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">
              Net Cash Flow
            </span>
            <div className="w-8 h-8 rounded-xl bg-primary-light text-primary flex items-center justify-center">
              <Wallet size={18} />
            </div>
          </div>
          <h2 className={`text-2xl font-extrabold tracking-tight ${netCashFlow >= 0 ? 'text-text' : 'text-danger'}`}>
            {formatCurrency(netCashFlow)}
          </h2>
          <p className="text-xs text-muted mt-1">
            {netCashFlow >= 0 ? 'Positive retention' : 'Deficit in cash flow'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <IncomeVsExpensesChart />
        <MonthlyTrendChart />
      </div>
    </div>
  );
};
