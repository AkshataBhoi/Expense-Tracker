import React, { useState, useMemo } from 'react';
import type { FC } from 'react';
import { Plus } from 'lucide-react';
import { TransactionsTable } from '../components/transactions/TransactionsTable';
import { TransactionFilters } from '../components/transactions/TransactionFilters';
import { useData } from '../context/DataContext';
import { Transaction } from '../types';

interface TransactionsPageProps {
  onOpenAddModal: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

export const TransactionsPage: FC<TransactionsPageProps> = ({
  onOpenAddModal,
  onEditTransaction,
}) => {
  const { filteredTransactions } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const processedTransactions = useMemo(() => {
    return filteredTransactions.filter(tx => {
      // Type check
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      // Category check
      if (categoryFilter !== 'all' && tx.category !== categoryFilter) return false;
      // Search check
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const descMatch = tx.description.toLowerCase().includes(q);
        const merchantMatch = tx.merchant?.toLowerCase().includes(q);
        const catMatch = tx.category.toLowerCase().includes(q);
        return descMatch || merchantMatch || catMatch;
      }
      return true;
    });
  }, [filteredTransactions, typeFilter, categoryFilter, searchQuery]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('all');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-text tracking-tight">
            Transactions
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Manage, filter, and track all your financial transactions
          </p>
        </div>
        <button onClick={onOpenAddModal} className="btn-primary py-2.5 px-4 text-xs sm:text-sm self-start sm:self-auto">
          <Plus size={16} />
          Add Transaction
        </button>
      </div>

      {/* Filters Bar */}
      <TransactionFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        typeFilter={typeFilter}
        setTypeFilter={setTypeFilter}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        onReset={handleResetFilters}
      />

      {/* Transactions Table */}
      <TransactionsTable
        transactions={processedTransactions}
        onEditTransaction={onEditTransaction}
      />
    </div>
  );
};
