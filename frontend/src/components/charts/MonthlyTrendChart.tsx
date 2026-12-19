import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../utils/formatters';

const fmtK = (v: number) => `₹${(v / 1000).toFixed(0)}k`;

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p style={{ margin: '0 0 4px', fontSize: 12, color: '#94A3B8' }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ margin: '2px 0', color: p.color || '#fff' }}>
          {p.name}: <strong>{formatCurrency(p.value)}</strong>
        </p>
      ))}
    </div>
  );
};

export const MonthlyTrendChart: React.FC = () => {
  const { monthlyTrends } = useData();

  return (
    <div className="card p-6">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-base font-extrabold text-text tracking-tight">
            Monthly Spending & Income Trend
          </h3>
          <p className="text-xs text-muted mt-0.5">
            6-month cash flow trajectory
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs font-semibold">
          <span className="flex items-center gap-1.5 text-muted">
            <span className="w-3 h-1 bg-primary rounded-full" />
            Income
          </span>
          <span className="flex items-center gap-1.5 text-muted">
            <span className="w-3 h-1 bg-danger rounded-full" />
            Expenses
          </span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={monthlyTrends} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={fmtK} tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={44} />
          <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#E2E8F0', strokeWidth: 1 }} />
          <Line type="monotone" dataKey="income" name="Income" stroke="#4F46E5" strokeWidth={2.5} dot={false} activeDot={{ r: 6, fill: '#4F46E5' }} />
          <Line type="monotone" dataKey="expense" name="Expenses" stroke="#EF4444" strokeWidth={2.5} dot={false} activeDot={{ r: 6, fill: '#EF4444' }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};
