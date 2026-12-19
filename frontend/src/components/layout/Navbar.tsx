import React from 'react';
import type { FC } from 'react';
import { Bell, Calendar, Menu } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { DateRange } from '../../types';
import { NotificationDropdown } from './NotificationDropdown';

// const pageConfig: Record<string, { title: string; description: string }> = {
//   "/dashboard": {
//     title: "Financial Dashboard",
//     description: "Real-time analysis of your income, expenses, and cash flow",
//   },
//   "/accounts": {
//     title: "Accounts",
//     description: "Manage your liquid assets, bank accounts, savings, and credit cards",
//   },
//   "/transactions": {
//     title: "Transactions",
//     description: "Manage, filter, and track all your financial transactions",
//   },
//   "/budgets": {
//     title: "Category Budgets",
//     description: "Set and manage monthly spending caps for individual categories",
//   },
//   "/recurring": {
//     title: "Recurring Payments & Bills",
//     description: "Track automated subscriptions, monthly rent, utility bills, and salary schedules",
//   },
//   "/goals": {
//     title: "Financial Goals",
//     description: "Track progress towards your major financial milestones and long-term savings targets",
//   },
//   "/settings": {
//     title: "Settings",
//     description: "Manage your account and application preferences",
//   },
// };

interface NavbarProps {
  onToggleMobileMenu?: () => void;
}

export const Navbar: FC<NavbarProps> = ({ onToggleMobileMenu }) => {
  const { dateRange, setDateRange, recurring } = useData();
  const [isNotificationOpen, setIsNotificationOpen] = React.useState(false);

  const ranges: { label: string; value: DateRange }[] = [
    { label: '7D', value: '7D' },
    { label: '30D', value: '30D' },
    { label: '3M', value: '3M' },
    { label: '6M', value: '6M' },
    { label: '1Y', value: '1Y' },
    { label: 'All', value: 'ALL' },
  ];

  // Calculate active due notifications count
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueCount = recurring.filter((rec) => {
    const due = new Date(rec.nextDate);
    due.setHours(0, 0, 0, 0);
    const diff = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff <= 7;
  }).length;

  return (
    <header className="h-16 bg-white border-b border-border px-4 md:px-8 flex items-center justify-between gap-2 sticky top-0 z-40">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label="Open navigation menu"
          className="md:hidden text-muted hover:text-text p-2.5 rounded-xl hover:bg-bg transition-colors"
        >
          <Menu size={20} />
        </button>
      </div>

      <div className="flex items-center gap-2 sm:gap-4 relative shrink-0">
        {/* Mobile Date Range Selector */}
        <div className="flex md:hidden items-center gap-1.5 bg-bg px-2.5 py-1.5 rounded-xl border border-border">
          <Calendar size={14} className="text-muted shrink-0" />
          <select
            aria-label="Select date range"
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value as DateRange)}
            className="bg-transparent text-xs font-semibold text-text outline-none cursor-pointer"
          >
            {ranges.map(({ label, value }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Tablet & Desktop Date Range Pills */}
        <div className="hidden md:flex items-center gap-1 bg-bg p-1 rounded-xl border border-border">
          <Calendar size={14} className="text-muted ml-2 mr-1" />
          {ranges.map(({ label, value }) => (
            <button
              type="button"
              key={value}
              onClick={() => setDateRange(value)}
              className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                dateRange === value
                  ? 'bg-white text-primary shadow-sm border border-border/50'
                  : 'text-muted hover:text-text'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={() => setIsNotificationOpen((prev) => !prev)}
            title="Notifications"
            aria-label="Notifications"
            className="relative p-2.5 rounded-xl text-muted hover:text-text hover:bg-bg border border-border/60 transition-colors"
          >
            <Bell size={18} />
            {dueCount > 0 && (
              <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
              </span>
            )}
          </button>

          <NotificationDropdown
            isOpen={isNotificationOpen}
            onClose={() => setIsNotificationOpen(false)}
          />
        </div>
      </div>
    </header>
  );
};
