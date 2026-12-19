import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Calendar, AlertTriangle, ArrowRight, CheckCircle } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { formatCurrency } from '../../utils/formatters';

interface NotificationDropdownProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({
  isOpen,
  onClose,
}) => {
  const { recurring } = useData();
  const navigate = useNavigate();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Build notifications from real recurring dataset
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const notifications = recurring
    .map((rec) => {
      const due = new Date(rec.nextDate);
      due.setHours(0, 0, 0, 0);
      const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
      return { ...rec, diffDays };
    })
    .filter((rec) => rec.diffDays <= 7) // Due within a week or overdue
    .sort((a, b) => a.diffDays - b.diffDays);

  return (
    <div
      ref={dropdownRef}
      className="absolute right-0 top-12 w-[min(calc(100vw-2rem),24rem)] bg-white rounded-2xl border border-border shadow-xl z-50 p-4 animate-in fade-in zoom-in-95 duration-150"
    >
      <div className="flex items-center justify-between border-b border-border pb-3 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
            <Bell size={15} />
          </div>
          <h4 className="font-extrabold text-sm text-text">Upcoming Dues & Alerts</h4>
        </div>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
          {notifications.length} {notifications.length === 1 ? 'alert' : 'alerts'}
        </span>
      </div>

      {notifications.length === 0 ? (
        <div className="py-8 text-center">
          <div className="w-10 h-10 mx-auto rounded-full bg-success/10 text-success-dark flex items-center justify-center mb-2">
            <CheckCircle size={18} />
          </div>
          <p className="text-xs font-semibold text-text">All Payments On Track</p>
          <p className="text-[11px] text-muted mt-0.5">No recurring payments due in the next 7 days.</p>
        </div>
      ) : (
        <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
          {notifications.map((n) => {
            const isOverdue = n.diffDays < 0;
            const isToday = n.diffDays === 0;
            const isTomorrow = n.diffDays === 1;

            let message = '';
            if (isOverdue) message = `${n.title} payment of ${formatCurrency(n.amount)} is overdue by ${Math.abs(n.diffDays)} days.`;
            else if (isToday) message = `${n.title} payment of ${formatCurrency(n.amount)} is due today.`;
            else if (isTomorrow) message = `${n.title} payment of ${formatCurrency(n.amount)} is due tomorrow.`;
            else message = `${n.title} payment of ${formatCurrency(n.amount)} is due in ${n.diffDays} days.`;

            return (
              <div
                key={n._id}
                onClick={() => {
                  onClose();
                  navigate('/recurring');
                }}
                className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition hover:shadow-sm ${
                  isOverdue || isToday
                    ? 'bg-danger-light/40 border-danger-light'
                    : isTomorrow
                    ? 'bg-amber-50/50 border-amber-200'
                    : 'bg-bg border-border'
                }`}
              >
                <div className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center ${
                  isOverdue || isToday ? 'bg-danger/10 text-danger' : 'bg-primary/10 text-primary'
                }`}>
                  <Calendar size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-text leading-snug">{message}</p>
                  <span className="text-[10px] text-muted font-semibold mt-1 block">
                    {n.category} • {n.frequency}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="pt-3 mt-3 border-t border-border text-center">
        <button
          onClick={() => {
            onClose();
            navigate('/recurring');
          }}
          className="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1"
        >
          Manage All Recurring Payments
          <ArrowRight size={13} />
        </button>
      </div>
    </div>
  );
};
