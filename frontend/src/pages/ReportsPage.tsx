import React from 'react';
import type { FC } from 'react';
import { BarChart3, Download, PieChart, TrendingUp } from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatCurrency } from '../utils/formatters';
import { ExpenseDistributionChart } from '../components/charts/ExpenseDistributionChart';
import { TopCategoriesChart } from '../components/charts/TopCategoriesChart';

export const ReportsPage: FC = () => {
  const { categorySpending, summary } = useData();

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
            Financial Reports & Analytics
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Deep dive spending breakdown, ratios, and category allocation intelligence
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-white text-muted hover:text-text font-semibold text-xs sm:text-sm shadow-xs self-start sm:self-auto"
        >
          <Download size={16} />
          Export Report
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExpenseDistributionChart />
        <TopCategoriesChart />
      </div>

      <div className="card overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-border">
          <h3 className="text-base font-extrabold text-text">Category Breakdown Summary</h3>
          <p className="text-xs text-muted mt-0.5">Categorized total expenses and proportions</p>
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th>Category</th>
                <th className="text-right">Total Spent</th>
                <th className="text-right">Percentage of Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {categorySpending.map(cat => (
                <tr key={cat.name} className="hover:bg-bg/50">
                  <td className="font-semibold text-text text-sm">{cat.name}</td>
                  <td className="text-right font-extrabold text-text text-sm">
                    {formatCurrency(cat.value)}
                  </td>
                  <td className="text-right text-sm text-muted font-medium">
                    {cat.percentage}%
                  </td>
                  <td>
                    <span className="badge badge-primary">Active</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="divide-y divide-border md:hidden">
          {categorySpending.map(cat => (
            <div key={cat.name} className="p-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold text-sm text-text truncate">{cat.name}</p>
                <span className="badge badge-primary mt-1.5">Active</span>
              </div>
              <div className="text-right shrink-0">
                <p className="font-extrabold text-sm text-text">{formatCurrency(cat.value)}</p>
                <p className="text-xs text-muted mt-0.5">{cat.percentage}% of total</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
