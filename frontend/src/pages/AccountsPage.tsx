import React, { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import {
  Wallet,
  Plus,
  CreditCard,
  Landmark,
  PiggyBank,
  Banknote,
  Trash2,
  X,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { formatCurrency } from '../utils/formatters';

export const AccountsPage: FC = () => {
  const {
    accounts,
    addAccount,
    deleteAccount,
    refreshAccounts,
  } = useData();

  useEffect(() => {
    refreshAccounts();
  }, [refreshAccounts]);
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<'bank' | 'credit' | 'savings' | 'cash'>('bank');
  const [balance, setBalance] = useState('');

  const getAccountIcon = (accType: string) => {
    switch (accType) {
      case 'bank':
        return Landmark;
      case 'credit':
        return CreditCard;
      case 'savings':
        return PiggyBank;
      default:
        return Banknote;
    }
  };

  const handleAdd = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const numericBalance = Number(balance);
    if (!name.trim() || isNaN(numericBalance)) return;

    const normalizedBalance =
      type === 'credit' && numericBalance !== 0
        ? -Math.abs(numericBalance)
        : numericBalance;

    addAccount({
      name: name.trim(),
      type,
      balance: normalizedBalance,
    });
    setName('');
    setBalance('');
    setType('bank');
    setShowModal(false);
  };

  const totalAssets = accounts
    .filter(a => a.balance > 0)
    .reduce((acc, a) => acc + a.balance, 0);

  const totalLiabilities = accounts
    .filter(a => a.balance < 0)
    .reduce((acc, a) => acc + Math.abs(a.balance), 0);

  const hasOverdrawnAsset = accounts.some(a => a.type !== 'credit' && a.balance < 0);

  const handleDelete = async (accountId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this account?'
    );

    if (!confirmed) return;

    try {
      await deleteAccount(accountId);
    } catch (error) {
      console.error('Failed to delete account:', error);
    }
  };


  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
            Accounts
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Manage your liquid assets, bank accounts, savings, and credit cards
          </p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary py-2.5 px-4 text-xs sm:text-sm self-start sm:self-auto">
          <Plus size={16} />
          Add Account
        </button>
      </div>

      {/* Account Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
        <div className="card p-5 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <p className="text-xs font-semibold text-muted uppercase tracking-wider">
              Total Liquid Assets
            </p>
            <div className="w-8 h-8 rounded-xl bg-success-light text-success-dark flex items-center justify-center shrink-0">
              <Landmark size={16} />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-success-dark tracking-tight break-words">
            {formatCurrency(totalAssets)}
          </h2>
          <p className="text-xs text-muted mt-1">Bank, Savings & Cash</p>
        </div>
        <div className="card p-5 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <p className="text-xs font-semibold text-muted uppercase tracking-wider">
              {hasOverdrawnAsset ? 'Liabilities & Overdrafts' : 'Credit Card Liabilities'}
            </p>
            <div className="w-8 h-8 rounded-xl bg-danger-light text-danger-dark flex items-center justify-center shrink-0">
              <CreditCard size={16} />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-danger-dark tracking-tight break-words">
            {formatCurrency(totalLiabilities)}
          </h2>
          <p className="text-xs text-muted mt-1">
            {hasOverdrawnAsset ? 'Credit dues & negative balances' : 'Outstanding dues'}
          </p>
        </div>
        <div className="card p-5 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-2">
            <p className="text-xs font-semibold text-muted uppercase tracking-wider">
              Net Account Worth
            </p>
            <div className="w-8 h-8 rounded-xl bg-primary-light text-primary flex items-center justify-center shrink-0">
              <Wallet size={16} />
            </div>
          </div>
          <h2 className="text-2xl font-extrabold text-text tracking-tight break-words">
            {formatCurrency(totalAssets - totalLiabilities)}
          </h2>
          <p className="text-xs text-muted mt-1">Across all accounts</p>
        </div>
      </div>

      {/* Account List Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {accounts.map(acc => {
          const Icon = getAccountIcon(acc.type);
          const isCredit = acc.type === 'credit';
          const isNegative = acc.balance < 0;
          const balanceLabel = isCredit
            ? acc.balance > 0
              ? 'Credit Surplus'
              : 'Outstanding Dues'
            : 'Current Balance';
          const displayedBalance = isCredit ? Math.abs(acc.balance) : acc.balance;

          return (
            <div key={acc._id} className="card p-5 sm:p-6 flex flex-col justify-between min-w-0 hover:shadow-card-hover transition-all">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shadow-xs shrink-0"
                    style={{ backgroundColor: acc.color || '#4F46E5' }}
                  >
                    <Icon size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-extrabold text-base text-text truncate">{acc.name}</h3>
                    <p className="text-xs text-muted capitalize mt-0.5">{acc.type} account</p>
                  </div>
                </div>
                {acc.isDefault && (
                  <span className="badge badge-primary shrink-0">Primary</span>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-border flex items-end justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[11px] text-muted font-semibold uppercase tracking-wider block">
                    {balanceLabel}
                  </span>
                  <span
                    className={`text-xl font-extrabold tracking-tight block truncate ${
                      isNegative
                        ? 'text-danger'
                        : isCredit && acc.balance > 0
                        ? 'text-success-dark'
                        : 'text-text'
                    }`}
                  >
                    {formatCurrency(displayedBalance)}
                  </span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDelete(acc._id)}
                    aria-label={`Delete ${acc.name}`}
                    title="Delete account"
                    className="p-2.5 rounded-xl text-slate-500 hover:text-danger hover:bg-danger-light/50 transition"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Account Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-text/40 backdrop-blur-xs" onClick={() => setShowModal(false)} />
          <div className="card relative w-full max-w-md p-5 sm:p-6 max-h-[90vh] overflow-y-auto z-10">
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-lg font-extrabold text-text">Add Financial Account</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
                className="p-2 rounded-lg text-muted hover:text-text hover:bg-bg transition"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-text block mb-1">Account Name</label>
                <input
                  type="text"
                  placeholder="e.g. HDFC Savings, Paytm Wallet"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm outline-none focus:border-primary"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-text block mb-1">Account Type</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as 'bank' | 'credit' | 'savings' | 'cash')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm outline-none bg-white focus:border-primary"
                >
                  <option value="bank">Bank Account</option>
                  <option value="credit">Credit Card</option>
                  <option value="savings">Savings Account</option>
                  <option value="cash">Cash Wallet</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-text block mb-1">
                  {type === 'credit' ? 'Current Outstanding Dues (₹)' : 'Opening Balance (₹)'}
                </label>
                <input
                  type="number"
                  placeholder="0.00"
                  value={balance}
                  onChange={e => setBalance(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm outline-none font-bold focus:border-primary"
                  required
                />
                {type === 'credit' && (
                  <p className="text-[11px] text-muted mt-1">
                    Enter 0 if paid off, or your current billed/unbilled due amount.
                  </p>
                )}
              </div>
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-border text-xs font-semibold text-muted hover:bg-bg transition"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary flex-1 justify-center py-2.5 text-xs">
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
