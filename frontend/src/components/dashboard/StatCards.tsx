import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Wallet, TrendingUp, TrendingDown, PiggyBank, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../utils/formatters';

export const StatCards: React.FC = () => {
  const { summary } = useData();
  const navigate = useNavigate();

  const cards = [
    {
      title: 'Total Balance',
      amount: summary.totalBalance,
      icon: Wallet,
      color: '#4F46E5',
      bgColor: '#EEF2FF',
      trend: '+12.4%',
      trendUp: true,
      subtext: 'vs last month',
      path: '/accounts',
    },
    {
      title: 'Total Income',
      amount: summary.totalIncome,
      icon: TrendingUp,
      color: '#22C55E',
      bgColor: '#DCFCE7',
      trend: `+${summary.incomeChangePercentage}%`,
      trendUp: true,
      subtext: 'vs last month',
      path: '/transactions',
    },
    {
      title: 'Total Expenses',
      amount: summary.totalExpense,
      icon: TrendingDown,
      color: '#EF4444',
      bgColor: '#FEE2E2',
      trend: `${summary.expenseChangePercentage}%`,
      trendUp: false,
      subtext: 'vs last month',
      path: '/transactions',
    },
    {
      title: 'Net Savings',
      amount: summary.totalSavings,
      icon: PiggyBank,
      color: '#F59E0B',
      bgColor: '#FEF3C7',
      trend: `${summary.savingsRate.toFixed(1)}%`,
      trendUp: summary.savingsRate > 20,
      subtext: 'savings rate',
      path: '/budgets',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {cards.map(({ title, amount, icon: Icon, color, bgColor, trend, trendUp, subtext, path }) => (
        <div
          key={title}
          onClick={() => navigate(path)}
          className="card stat-card p-5 min-w-0 cursor-pointer hover:shadow-card-hover transition-all"
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: bgColor, color }}
            >
              <Icon size={20} />
            </div>
            <div
              className={`flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                trendUp ? 'bg-success-light text-success-dark' : 'bg-danger-light text-danger-dark'
              }`}
            >
              {trendUp ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}
              <span>{trend}</span>
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-semibold text-muted uppercase tracking-wider mb-1 truncate">
              {title}
            </p>
            <h2 className="text-2xl font-extrabold text-text tracking-tight break-words">
              {formatCurrency(amount)}
            </h2>
            <p className="text-[11px] text-muted font-medium mt-1">
              {subtext}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
