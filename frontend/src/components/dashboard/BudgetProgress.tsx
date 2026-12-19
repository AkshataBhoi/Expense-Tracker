import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../utils/formatters';

export const BudgetProgress: React.FC = () => {
  const { budgets, summary, transactions } = useData();
  const navigate = useNavigate();

  const totalBudget = budgets.reduce((acc, b) => acc + b.limit, 0);
  const totalSpent = transactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => acc + t.amount, 0);
  const pct = totalBudget > 0 ? Math.min(100, Math.round((totalSpent / totalBudget) * 100)) : 0;
  const remaining = Math.max(0, totalBudget - totalSpent);

  const r = 56;
  const circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;

  return (
    <div className="card p-6 flex flex-col justify-between">
      <div>
        <div
          className="flex justify-between items-start mb-4 cursor-pointer group"
          onClick={() => navigate('/budgets')}
        >
          <div>
            <h3 className="text-base font-extrabold text-text tracking-tight group-hover:text-primary transition-colors">
              Budget Progress
            </h3>
            <p className="text-xs text-muted mt-0.5">Monthly allocation status</p>
          </div>
          <span className={`badge ${pct > 90 ? 'badge-danger' : pct > 75 ? 'badge-warning' : 'badge-success'}`}>
            {pct > 90 ? 'Exceeded' : pct > 75 ? 'Warning' : 'Healthy'}
          </span>
        </div>

        {/* Circular Progress & Stat */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-4 sm:gap-5 my-3">
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 shrink-0">
            <svg className="w-full h-full" viewBox="0 0 128 128">
              <circle cx={64} cy={64} r={r} fill="none" stroke="#F1F5F9" strokeWidth={10} />
              <circle
                cx={64}
                cy={64}
                r={r}
                fill="none"
                stroke="url(#budgetGrad)"
                strokeWidth={10}
                strokeLinecap="round"
                strokeDasharray={circ}
                strokeDashoffset={offset}
                transform="rotate(-90 64 64)"
                className="transition-all duration-1000 ease-out"
              />
              <defs>
                <linearGradient id="budgetGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#4F46E5" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-extrabold text-text tracking-tight leading-none">
                {pct}%
              </span>
              <span className="text-[11px] text-muted mt-1 font-medium">used</span>
            </div>
          </div>

          <div className="flex-1">
            <p className="text-xs text-muted font-medium">Total Spent</p>
            <h4 className="text-xl font-extrabold text-text tracking-tight my-0.5">
              {formatCurrency(totalSpent)}
            </h4>
            <p className="text-xs text-muted">of {formatCurrency(totalBudget)} limit</p>
            <div className="flex justify-between items-center text-xs mt-3">
              <span className="text-muted">Remaining</span>
              <span className="font-bold text-success-dark">{formatCurrency(remaining)}</span>
            </div>
          </div>
        </div>

        {/* Mini Category Budgets */}
        <div className="space-y-3 mt-4 pt-4 border-t border-border">
          {budgets.slice(0, 4).map(b => {
            const spent = b.spent ?? 0;
            const bPct = b.limit > 0 ? Math.min(100, Math.round((spent / b.limit) * 100)) : 0;
            const isOver = spent > b.limit;
            return (
              <div key={b._id}>
                <div className="flex justify-between items-center gap-2 text-xs mb-1">
                  <span className="font-medium text-text truncate">{b.category}</span>
                  <span className={`font-semibold shrink-0 ${isOver ? 'text-danger' : 'text-text'}`}>
                    {formatCurrency(spent)} / {formatCurrency(b.limit)} ({bPct}%)
                  </span>
                </div>
                <div className="h-1.5 bg-bg rounded-full overflow-hidden border border-border/50">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isOver ? 'bg-danger' : bPct > 80 ? 'bg-warning' : 'bg-primary'
                    }`}
                    style={{ width: `${bPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
