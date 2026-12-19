import React, { useState, useEffect } from 'react';
import type { FC, FormEvent } from 'react';
import { X, Plus, Check } from 'lucide-react';
import { useData } from '../../context/DataContext';
import { INITIAL_CATEGORIES, INITIAL_ACCOUNTS } from '../../data/mockData';
import { Transaction, TransactionType, PaymentMethod } from '../../types';

interface TransactionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialData?: Transaction | null;
}

export const TransactionFormModal: FC<TransactionFormModalProps> = ({
  isOpen,
  onClose,
  initialData,
}) => {
  const { categories, accounts, addTransaction, updateTransaction } = useData();
  const availableCategories = categories.length > 0 ? categories : INITIAL_CATEGORIES;
  const availableAccounts = accounts.length > 0 ? accounts : INITIAL_ACCOUNTS;

  const [type, setType] = useState<TransactionType>('expense');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [account, setAccount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [merchant, setMerchant] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredCategories = availableCategories.filter(
    c => c.type === type || c.type === 'both'
  );

  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setDescription(initialData.description);
      setAmount(initialData.amount.toString());
      setCategory(initialData.category);
      setAccount(initialData.account);
      setPaymentMethod(initialData.paymentMethod);
      setDate(initialData.date ? initialData.date.split('T')[0] : new Date().toISOString().split('T')[0]);
      setMerchant(initialData.merchant || '');
    } else {
      setType('expense');
      setDescription('');
      setAmount('');
      const defaultExpenseCats = availableCategories.filter(
        c => c.type === 'expense' || c.type === 'both'
      );
      setCategory(defaultExpenseCats[0]?.name || availableCategories[0]?.name || 'Food & Dining');
      setAccount(availableAccounts[0]?.name || 'HDFC Salary Account');
      setPaymentMethod('UPI');
      setDate(new Date().toISOString().split('T')[0]);
      setMerchant('');
    }
    setError('');
  }, [initialData, isOpen, availableCategories, availableAccounts]);

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    const matchingCategories = availableCategories.filter(
      c => c.type === newType || c.type === 'both'
    );
    if (!matchingCategories.some(c => c.name === category) && matchingCategories.length > 0) {
      setCategory(matchingCategories[0].name);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const numAmount = parseFloat(amount);
    if (!description.trim()) {
      setError('Please enter a valid description');
      return;
    }
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Amount must be greater than zero');
      return;
    }

    setIsSubmitting(true);

    try {
      if (initialData) {
        await updateTransaction(initialData._id, {
          type,
          description: description.trim(),
          amount: numAmount,
          category: category || filteredCategories[0]?.name || 'Other',
          account: account || availableAccounts[0]?.name || 'Cash Wallet',
          paymentMethod,
          date,
          merchant: merchant.trim() || undefined,
        });
      } else {
        await addTransaction({
          type,
          description: description.trim(),
          amount: numAmount,
          category: category || filteredCategories[0]?.name || 'Other',
          account: account || availableAccounts[0]?.name || 'Cash Wallet',
          paymentMethod,
          date,
          merchant: merchant.trim() || undefined,
          status: 'completed',
        });
      }
      onClose();
    } catch (err) {
      setError('Failed to save transaction. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-text/40 backdrop-blur-xs" onClick={onClose} />

      {/* Modal Card */}
      <div className="card relative w-full max-w-lg p-6 sm:p-8 max-h-[90vh] overflow-y-auto z-10 shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-extrabold text-text tracking-tight">
              {initialData ? 'Edit Transaction' : 'Add New Transaction'}
            </h2>
            <p className="text-xs text-muted mt-0.5">
              Record an income or expense transaction
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:text-text hover:bg-bg transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-danger-light text-danger-dark text-xs font-semibold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Switcher */}
          <div>
            <label className="text-xs font-semibold text-text block mb-1.5">
              Transaction Type
            </label>
            <div className="grid grid-cols-2 gap-2 bg-bg p-1 rounded-xl border border-border">
              <button
                type="button"
                onClick={() => handleTypeChange('expense')}
                className={`py-2 text-xs font-bold rounded-lg transition-all ${
                  type === 'expense'
                    ? 'bg-danger text-white shadow-sm'
                    : 'text-muted hover:text-text'
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange('income')}
                className={`py-2 text-xs font-bold rounded-lg transition-all ${
                  type === 'income'
                    ? 'bg-success text-white shadow-sm'
                    : 'text-muted hover:text-text'
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-text block mb-1.5">
              Description / Title
            </label>
            <input
              type="text"
              placeholder="e.g. Swiggy order, Monthly Salary"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text bg-white focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all"
              required
            />
          </div>

          {/* Amount & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-text block mb-1.5">
                Amount (₹)
              </label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm font-bold text-text bg-white focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all"
                required
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-text block mb-1.5">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text bg-white focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all"
                required
              />
            </div>
          </div>

          {/* Category & Account */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-text block mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text bg-white focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all"
              >
                {filteredCategories.map(c => (
                  <option key={c._id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-text block mb-1.5">
                Account
              </label>
              <select
                value={account}
                onChange={e => setAccount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text bg-white focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all"
              >
                {availableAccounts.map(a => (
                  <option key={a._id} value={a.name}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Payment Method & Merchant */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-text block mb-1.5">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text bg-white focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all"
              >
                {['UPI', 'Credit Card', 'Debit Card', 'Bank Transfer', 'Cash', 'Auto Pay'].map(m => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-semibold text-text block mb-1.5">
                Merchant / Payee (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. Swiggy, Amazon"
                value={merchant}
                onChange={e => setMerchant(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-border text-sm text-text bg-white focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all"
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 pt-4 border-t border-border mt-6">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl border border-border text-sm font-semibold text-muted hover:text-text hover:bg-bg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary flex-1 justify-center py-2.5 text-sm"
            >
              {isSubmitting ? (
                <span>Saving...</span>
              ) : (
                <>
                  <Check size={16} />
                  <span>{initialData ? 'Update Transaction' : 'Save Transaction'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
