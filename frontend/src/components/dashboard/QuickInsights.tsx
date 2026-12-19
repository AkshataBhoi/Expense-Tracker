import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lightbulb, AlertTriangle, CheckCircle, TrendingUp, Repeat, Settings as SettingsIcon } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../utils/formatters';

export const QuickInsights: React.FC = () => {
  const { categorySpending, summary, budgets } = useData();
  const navigate = useNavigate();

  const topCategory = categorySpending.length > 0 ? categorySpending[0] : null;
  const overBudgetCategories = budgets.filter(b => (b.spent ?? 0) > b.limit);

  return (
    <div className="card p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
            <Lightbulb size={18} />
          </div>
          <h3 className="font-extrabold text-base text-text tracking-tight">
            Financial Insights
          </h3>
        </div>

        <div className="space-y-4">
          {topCategory && (
            <div
              onClick={() => navigate('/transactions')}
              className="p-3.5 bg-bg rounded-xl border border-border flex items-start gap-3 cursor-pointer hover:border-primary/50 transition"
            >
              <TrendingUp size={18} className="text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-text">Highest Spending</p>
                <p className="text-xs text-muted mt-0.5">
                  You spent <strong className="text-text">{formatCurrency(topCategory.value)}</strong> on{' '}
                  <span className="font-semibold text-primary">{topCategory.name}</span> ({topCategory.percentage}% of total).
                </p>
              </div>
            </div>
          )}

          {overBudgetCategories.length > 0 ? (
            <div
              onClick={() => navigate('/budgets')}
              className="p-3.5 bg-danger-light/50 rounded-xl border border-danger-light flex items-start gap-3 cursor-pointer hover:border-danger transition"
            >
              <AlertTriangle size={18} className="text-danger mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-danger-dark">Budget Alert</p>
                <p className="text-xs text-muted mt-0.5">
                  You have exceeded your limit in{' '}
                  <strong className="text-danger-dark">
                    {overBudgetCategories.map(b => b.category).join(', ')}
                  </strong>
                  .
                </p>
              </div>
            </div>
          ) : (
            <div
              onClick={() => navigate('/budgets')}
              className="p-3.5 bg-success-light/50 rounded-xl border border-success-light flex items-start gap-3 cursor-pointer hover:border-success transition"
            >
              <CheckCircle size={18} className="text-success mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-semibold text-success-dark">Budgets On Track</p>
                <p className="text-xs text-muted mt-0.5">
                  All category spending is within your defined monthly budget limits.
                </p>
              </div>
            </div>
          )}

          {/* <div
            onClick={() => navigate('/recurring')}
            className="p-3.5 bg-bg rounded-xl border border-border flex items-start gap-3 cursor-pointer hover:border-primary/50 transition"
          >
            <Repeat size={18} className="text-primary mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-text">Recurring Payments</p>
              <p className="text-xs text-muted mt-0.5">
                Keep track of repeating subscriptions, bills, and scheduled payments.
              </p>
            </div>
          </div> */}
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-xs text-muted">
        <span
          onClick={() => navigate('/settings')}
          className="font-semibold text-muted hover:text-text cursor-pointer flex items-center gap-1"
        >
          <SettingsIcon size={12} />
          Settings
        </span>
        <span
          onClick={() => navigate('/budgets')}
          className="font-semibold text-primary cursor-pointer hover:underline"
        >
          View Analytics
        </span>
      </div>
    </div>
  );
};
