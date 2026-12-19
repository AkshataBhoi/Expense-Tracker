import React from 'react';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../utils/formatters';

const fmtK = (v: number) => `₹${(v / 1000).toFixed(0)}k`;

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p style={{ margin: '0 0 4px', fontSize: 12, color: '#94A3B8' }}>{label}</p>
      <p style={{ margin: 0, color: '#fff' }}>
        Spent: <strong>{formatCurrency(payload[0].value)}</strong>
      </p>
    </div>
  );
};

export const WeeklySpendingChart: React.FC = () => {
  const { weeklySpending } = useData();

  const maxIndex = weeklySpending.reduce(
    (maxIdx, item, idx, arr) => (item.amount > arr[maxIdx].amount ? idx : maxIdx),
    0
  );

  return (
    <div className="card p-6">
      <h3 className="text-base font-extrabold text-text tracking-tight mb-0.5">
        Weekly Spending Pattern
      </h3>
      <p className="text-xs text-muted mb-5">Current week breakdown (Mon–Sun)</p>

      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={weeklySpending} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barSize={28}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={fmtK} tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={44} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F8FAFC' }} />
          <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
            {weeklySpending.map((_, i) => (
              <Cell key={i} fill={i === maxIndex ? '#4F46E5' : '#EEF2FF'} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
