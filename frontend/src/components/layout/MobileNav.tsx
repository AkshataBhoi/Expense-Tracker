import React from 'react';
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
  X,
  TrendingUp,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
}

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

export const MobileNav: React.FC<MobileNavProps> = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden flex">
      {/* Overlay */}
      <div className="fixed inset-0 bg-text/40 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer */}
      <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col justify-between p-5 z-10">
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-white">
                <TrendingUp size={18} />
              </div>
              <span className="font-extrabold text-lg text-text">Spend</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="p-2 rounded-lg text-muted hover:text-text hover:bg-bg transition-colors"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="flex flex-col gap-1 overflow-y-auto">
            {NAV_ITEMS.map(({ name, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-item min-h-[44px] ${isActive ? 'active' : ''}`
                }
              >
                <Icon size={18} />
                <span className="font-medium text-sm">{name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="pt-4 border-t border-border flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
              {user?.name?.charAt(0) || 'A'}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs font-bold text-text truncate">
                {user?.name || 'User'}
              </span>
              <span className="text-[10px] text-muted truncate">
                {user?.email}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            aria-label="Log out"
            title="Logout"
            className="text-muted hover:text-danger p-2 rounded-lg hover:bg-danger/10 transition-colors shrink-0"
          >
            <LogOut size={17} />
          </button>
        </div>
      </div>
    </div>
  );
};
