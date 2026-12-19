import React, {FC} from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Wallet,
  Receipt,
  ArrowLeftRight,
  BarChart3,
  PieChart,
  Repeat,
  Target,
  Settings,
  TrendingUp,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Accounts', path: '/accounts', icon: Wallet },
  { name: 'Transactions', path: '/transactions', icon: Receipt },
  // { name: 'Cash Flow', path: '/cash-flow', icon: ArrowLeftRight },
  // { name: 'Reports', path: '/reports', icon: BarChart3 },
  { name: 'Budgets', path: '/budgets', icon: PieChart },
  { name: 'Recurring', path: '/recurring', icon: Repeat },
  // { name: 'Goals', path: '/goals', icon: Target },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <aside className="w-64 bg-white border-r border-border h-screen flex flex-col justify-between p-5 select-none shrink-0 hidden md:flex">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 mb-8">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shadow-md shadow-primary/20">
            <TrendingUp size={20} className="stroke-[2.5]" />
          </div>
          <div>
            <h1 className="font-extrabold text-xl tracking-tight text-text leading-none">
              Spend
            </h1>
            <p className="text-[11px] font-semibold text-muted tracking-wider uppercase mt-0.5">
              Financial Control
            </p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ name, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `sidebar-item ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={18} />
              <span className="font-medium text-sm">{name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* User Footer Profile */}
      <div className="pt-4 border-t border-border flex items-center justify-between px-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm border border-primary/20 overflow-hidden">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0) || 'A'
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-bold text-text truncate max-w-[110px]">
              {user?.name || 'Arjun Bhoi'}
            </span>
            <span className="text-[11px] text-muted truncate max-w-[110px]">
              {user?.email || 'arjun@spend.com'}
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={logout}
          title="Logout"
          aria-label="Log out"
          className="text-muted hover:text-danger p-2 rounded-lg hover:bg-danger/10 transition-colors"
        >
          <LogOut size={17} />
        </button>
      </div>
    </aside>
  );
};
