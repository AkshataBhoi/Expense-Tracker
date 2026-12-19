import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Calendar, AlertTriangle, ArrowRight } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency, formatDate } from '../../utils/formatters';

export const UpcomingRecurring: React.FC = () => {
  const { recurring } = useData();
  const navigate = useNavigate();

  // Helper to calculate days remaining
  const getDaysUntilDue = (nextDateStr: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(nextDateStr);
    due.setHours(0, 0, 0, 0);
    const diffTime = due.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Filter and sort upcoming payments (due within 30 days or overdue)
  const upcomingList = recurring
    .map((item) => ({ ...item, daysUntilDue: getDaysUntilDue(item.nextDate) }))
    .sort((a, b) => a.daysUntilDue - b.daysUntilDue)
    .slice(0, 4);

  return (
    <div className="card p-6 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Clock size={18} />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-text tracking-tight">
                Upcoming Recurring Payments
              </h3>
              <p className="text-xs text-muted">Bills & scheduled expenses</p>
            </div>
          </div>

          <button
            onClick={() => navigate('/recurring')}
            className="text-xs font-semibold text-primary hover:underline flex items-center gap-1 shrink-0"
          >
            View All
            <ArrowRight size={13} />
          </button>
        </div>

        {upcomingList.length === 0 ? (
          <p className="text-xs text-muted py-6 text-center">
            No upcoming recurring payments scheduled.
          </p>
        ) : (
          <div className="space-y-3">
            {upcomingList.map((item) => {
              const days = item.daysUntilDue;
              const isOverdue = days < 0;
              const isToday = days === 0;
              const isTomorrow = days === 1;

              const badgeText = isOverdue
                ? `Overdue by ${Math.abs(days)} days`
                : isToday
                ? 'Due today'
                : isTomorrow
                ? 'Due tomorrow'
                : `Due in ${days} days`;

              return (
                <div
                  key={item._id}
                  onClick={() => navigate('/recurring')}
                  className="p-3.5 rounded-xl border border-border bg-bg hover:border-primary/50 transition cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-text truncate">{item.title}</p>
                    <div className="flex items-center gap-2 mt-1 text-[11px]">
                      <span className="text-muted">{item.category}</span>
                      <span className="text-muted">•</span>
                      <span className="text-muted">{formatDate(item.nextDate)}</span>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-xs font-extrabold text-text">
                      {formatCurrency(item.amount)}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md mt-1 ${
                        isOverdue || isToday
                          ? 'bg-danger-light text-danger-dark'
                          : isTomorrow || days <= 3
                          ? 'bg-warning-light text-warning-dark'
                          : 'bg-primary/10 text-primary'
                      }`}
                    >
                      {(isOverdue || isToday) && <AlertTriangle size={10} />}
                      {badgeText}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
