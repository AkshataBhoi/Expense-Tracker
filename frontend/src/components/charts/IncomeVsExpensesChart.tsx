import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../utils/formatters';

const fmtK = (v: number) => `₹${(v / 1000).toFixed(0)}k`;

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p style={{ margin: '0 0 4px', fontSize: 12, color: '#94A3B8' }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.name} style={{ margin: '2px 0', color: p.fill || '#fff' }}>
          {p.name}: <strong>{formatCurrency(p.value)}</strong>
        </p>
      ))}
    </div>
  );
};

export const IncomeVsExpensesChart: React.FC = () => {
  const { monthlyTrends } = useData();

  return (
    <div className="card p-6">
      <div className="flex justify-between items-start mb-5">
        <div>
          <h3 className="text-base font-extrabold text-text tracking-tight">
            Income vs Expenses
          </h3>
          <p className="text-xs text-muted mt-0.5">Monthly side-by-side comparison</p>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={monthlyTrends} margin={{ top: 4, right: 4, left: 0, bottom: 0 }} barCategoryGap="30%" barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
          <YAxis tickFormatter={fmtK} tick={{ fontSize: 12, fill: '#94A3B8' }} axisLine={false} tickLine={false} width={44} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F8FAFC' }} />
          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: 12, color: '#64748B', paddingTop: 8 }}
          />
          <Bar dataKey="income" name="Income" fill="#4F46E5" radius={[6, 6, 0, 0]} />
          <Bar dataKey="expense" name="Expenses" fill="#FCA5A5" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
