import React from 'react';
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

export const TopCategoriesChart: React.FC = () => {
  const { categorySpending } = useData();

  const topItems = categorySpending.slice(0, 5);

  return (
    <div className="card p-6">
      <h3 className="text-base font-extrabold text-text tracking-tight mb-0.5">
        Top Spending Categories
      </h3>
      <p className="text-xs text-muted mb-6">Ranked by total expense volume</p>

      {topItems.length === 0 ? (
        <div className="h-40 flex items-center justify-center text-xs text-muted">
          No categories tracked yet.
        </div>
      ) : (
        <div className="space-y-4">
          {topItems.map(({ name, value, percentage }) => {
            const color = CATEGORY_COLORS[name] || '#64748B';
            return (
              <div key={name}>
                <div className="flex justify-between items-center text-xs mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: color }} />
                    <span className="font-semibold text-text">{name}</span>
                  </div>
                  <span className="font-extrabold text-text">{formatCurrency(value)}</span>
                </div>
                <div className="h-2 bg-bg rounded-full overflow-hidden border border-border/40">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: color,
                    }}
                  />
                </div> 
              </div>
            );
          })}
        </div> 
      )}
    </div>
  );
};
