import React, { FC } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../utils/formatters';

const CATEGORY_COLORS: { [key: string]: string } = {
  'Food & Dining': '#F59E0B',
  Shopping: '#EC4899',
  'Bills & Utilities': '#EF4444',
  Transport: '#3B82F6',
  Entertainment: '#8B5CF6',
  Healthcare: '#10B981',
  Education: '#6366F1',
  Travel: '#14B8A6',
};

export const ExpenseDistributionChart: FC = () => {
  const navigate = useNavigate();
  const { categorySpending, summary } = useData();

  const dataWithColors = categorySpending.map((item: any) => ({
    ...item,
    color: CATEGORY_COLORS[item.name] || '#64748B',
  }));

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-5">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Expense Distribution
          </h3>

          <p className="text-xs text-slate-500 mt-1">
            By category for selected range
          </p>
        </div>

        {/* Budget navigation */}
        <button
          type="button"
          onClick={() => navigate('/budgets')}
          className="shrink-0 text-xs font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-colors"
        >
          View Budget →
        </button>
      </div>

      {categorySpending.length === 0 ? (
        <div className="h-48 flex items-center justify-center text-xs text-slate-500">
          No expenses tracked in this period.
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-6 items-center">
          {/* Pie Chart */}
          <div className="relative w-44 h-44 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dataWithColors}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {dataWithColors.map((entry: any) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                      stroke="none"
                    />
                  ))}
                </Pie>

                {/* Visible Light Tooltip */}
                <Tooltip
                  formatter={(value: any) => [
                    formatCurrency(Number(value)),
                    'Amount',
                  ]}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                    color: '#0F172A',
                    fontSize: '12px',
                    padding: '8px 12px',
                  }}
                  labelStyle={{
                    color: '#0F172A',
                    fontWeight: 600,
                    marginBottom: '4px',
                  }}
                  itemStyle={{
                    color: '#334155',
                    fontWeight: 500,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Text */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                Spent
              </span>

              <span className="text-xs font-bold text-slate-900">
                {formatCurrency(summary.totalExpense, false)}
              </span>
            </div>
          </div>

          {/* Category List */}
          <div className="flex-1 space-y-2.5 w-full min-w-0">
            {dataWithColors
              .slice(0, 5)
              .map(
                ({
                  name,
                  value,
                  color,
                  percentage,
                }: {
                  name: string;
                  value: number;
                  color: string;
                  percentage: number;
                }) => (
                  <div
                    key={name}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: color }}
                      />

                      <span className="font-medium text-slate-700 truncate">
                        {name}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-slate-500 font-medium">
                        {percentage}%
                      </span>

                      <span className="font-extrabold text-slate-900 min-w-[65px] text-right">
                        {formatCurrency(value)}
                      </span>
                    </div>
                  </div>
                )
              )}
          </div>
        </div>
      )}
    </div>
  );
};