import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import type { FC, ReactNode } from 'react';
import {
  Transaction,
  Category,
  Account,
  Budget,
  RecurringTransaction,
  Goal,
  DateRange,
  FinancialSummary,
} from '../types';
import {
  calculateFinancialSummary,
  calculateCategorySpending,
  calculateMonthlyTrends,
  calculateWeeklySpending,
  filterTransactionsByDateRange,
  computeAccountBalanceDelta,
} from '../utils/calculations';
import { transactionService } from '../services/transaction.service';
import { categoryService } from '../services/category.service';
import { accountService } from '../services/account.service';
import { budgetService } from '../services/budget.service';
import { recurringService } from '../services/recurring.service';
import { authService } from '../services/auth.service';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface DataContextType {
  transactions: Transaction[];
  filteredTransactions: Transaction[];
  categories: Category[];
  accounts: Account[];
  budgets: Budget[];
  recurring: RecurringTransaction[];
  goals: Goal[];
  dateRange: DateRange;
  setDateRange: (range: DateRange) => void;
  addTransaction: (tx: Omit<Transaction, '_id'>) => Promise<void>;
  updateTransaction: (id: string, tx: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addCategory: (cat: Omit<Category, '_id'>) => Promise<void>;
  updateCategory: (id: string, cat: Partial<Category>) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  addBudget: (b: Omit<Budget, '_id' | 'spent'>) => Promise<void>;
  updateBudget: (id: string, b: Partial<Budget>) => Promise<void>;
  deleteBudget: (id: string) => Promise<void>;
  addAccount: (acc: Omit<Account, '_id'>) => Promise<void>;
  updateAccount: (id: string, acc: Partial<Account>) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  addRecurring: (recurring: Omit<RecurringTransaction, '_id'>) => Promise<void>;
  updateRecurring: (id: string, recurring: Partial<RecurringTransaction>) => Promise<void>;
  deleteRecurring: (id: string) => Promise<void>;
  addGoal: (g: Omit<Goal, '_id'>) => Promise<void>;
  summary: FinancialSummary;
  categorySpending: ReturnType<typeof calculateCategorySpending>;
  monthlyTrends: ReturnType<typeof calculateMonthlyTrends>;
  weeklySpending: ReturnType<typeof calculateWeeklySpending>;
  isLoading: boolean;
  refreshAll: () => Promise<void>;
  refreshAccounts: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [recurring, setRecurring] = useState<RecurringTransaction[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [dateRange, setDateRange] = useState<DateRange>('30D');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const extractApiError = (err: any, fallback: string): string => {
    const status = err.response?.status;
    const msg = err.response?.data?.message || err.message || fallback;
    const endpoint = err.config?.url || err.request?.responseURL;
    const endpointStr = endpoint ? ` [${endpoint}]` : '';
    const statusStr = status ? ` (HTTP ${status})` : '';
    return `${msg}${endpointStr}${statusStr}`;
  };

  const refreshAccounts = useCallback(async () => {
    if (!authService.isAuthenticated()) return;
    try {
      const fetchedAcc = await accountService.getAccounts();
      setAccounts(fetchedAcc || []);
    } catch {
      // Keep current accounts state if background refresh fails
    }
  }, []);

  const refreshAll = useCallback(async () => {
    if (!authService.isAuthenticated()) {
      return;
    }

    setIsLoading(true);

    try {
      const [fetchedTx, fetchedCat, fetchedAcc, fetchedBud, fetchedRec] = await Promise.all([
        transactionService.getTransactions(),
        categoryService.getCategories(),
        accountService.getAccounts(),
        budgetService.getBudgets(),
        recurringService.getRecurring(),
      ]);

      setTransactions(fetchedTx || []);
      setCategories(fetchedCat || []);
      setAccounts(fetchedAcc || []);
      setBudgets(fetchedBud || []);
      setRecurring(fetchedRec || []);
    } catch (err: any) {
      const status = err.response?.status;
      const endpoint = err.config?.url || 'unknown-endpoint';
      const msg = err.response?.data?.message || err.message || 'Failed to load financial data';

      if (status === 401) {
        showToast('Session expired. Please sign in again.', 'error');
      } else {
        console.error(`[DataContext] Failed to load ${endpoint} (HTTP ${status || 'n/a'}):`, msg);
        showToast(extractApiError(err, 'Failed to load financial data from server'), 'error');
      }

      setTransactions([]);
      setCategories([]);
      setAccounts([]);
      setBudgets([]);
      setRecurring([]);
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshAll();
    } else {
      setTransactions([]);
      setCategories([]);
      setAccounts([]);
      setBudgets([]);
      setRecurring([]);
      setGoals([]);
    }
  }, [isAuthenticated, refreshAll]);

  // Filter transactions based on dateRange
  const filteredTransactions = useMemo(() => {
    return filterTransactionsByDateRange(transactions, dateRange);
  }, [transactions, dateRange]);

  // Derived financial analytics
  const summary = useMemo(() => {
    return calculateFinancialSummary(filteredTransactions, budgets);
  }, [filteredTransactions, budgets]);

  const categorySpending = useMemo(() => {
    return calculateCategorySpending(filteredTransactions);
  }, [filteredTransactions]);

  const monthlyTrends = useMemo(() => {
    return calculateMonthlyTrends(transactions);
  }, [transactions]);

  const weeklySpending = useMemo(() => {
    return calculateWeeklySpending(filteredTransactions);
  }, [filteredTransactions]);

  // Update budget spent dynamically based on transactions
  const updatedBudgets = useMemo(() => {
    return budgets.map(b => {
      const spent = transactions
        .filter(t => t.type === 'expense' && t.category === b.category)
        .reduce((acc, t) => acc + t.amount, 0);
      return { ...b, spent };
    });
  }, [budgets, transactions]);

  const adjustAccountsOptimistically = (
    prevAccounts: Account[],
    oldTx: Transaction | null,
    newTx: Transaction | null
  ): Account[] => {
    return prevAccounts.map((acc) => {
      let delta = 0;
      if (oldTx && acc.name === oldTx.account) {
        delta -= computeAccountBalanceDelta(oldTx, acc.type);
      }
      if (newTx && acc.name === newTx.account) {
        delta += computeAccountBalanceDelta(newTx, acc.type);
      }
      return delta !== 0 ? { ...acc, balance: acc.balance + delta } : acc;
    });
  };

  // Actions
  const addTransaction = async (txData: Omit<Transaction, '_id'>) => {
    const tempId = `tx-${Date.now()}`;
    const newTx: Transaction = { ...txData, _id: tempId };
    const previousAccounts = accounts;

    setTransactions(prev => [newTx, ...prev]);
    setAccounts(prev => adjustAccountsOptimistically(prev, null, newTx));

    try {
      const backendTx = await transactionService.createTransaction(txData);
      setTransactions(prev => prev.map(t => (t._id === tempId ? backendTx : t)));
      try {
        const refreshedAccounts = await accountService.getAccounts();
        setAccounts(refreshedAccounts);
      } catch {
        // Optimistic balance update already applied
      }
      showToast(`${txData.type === 'income' ? 'Income' : 'Expense'} transaction recorded successfully`, 'success');
    } catch (err: any) {
      setTransactions(prev => prev.filter(t => t._id !== tempId));
      setAccounts(previousAccounts);
      showToast(extractApiError(err, 'Failed to record transaction'), 'error');
    }
  };

  const updateTransaction = async (id: string, txData: Partial<Transaction>) => {
    const originalTx = transactions.find(t => t._id === id);
    if (!originalTx) return;

    const mergedTx: Transaction = { ...originalTx, ...txData };
    const previousAccounts = accounts;

    setTransactions(prev => prev.map(t => (t._id === id ? mergedTx : t)));
    setAccounts(prev => adjustAccountsOptimistically(prev, originalTx, mergedTx));

    try {
      const backendTx = await transactionService.updateTransaction(id, txData);
      setTransactions(prev => prev.map(t => (t._id === id ? backendTx : t)));
      try {
        const refreshedAccounts = await accountService.getAccounts();
        setAccounts(refreshedAccounts);
      } catch {
        // Optimistic balance update already applied
      }
      showToast('Transaction updated successfully', 'success');
    } catch (err: any) {
      setTransactions(prev => prev.map(t => (t._id === id ? originalTx : t)));
      setAccounts(previousAccounts);
      showToast(extractApiError(err, 'Failed to update transaction'), 'error');
    }
  };

  const deleteTransaction = async (id: string) => {
    const originalTx = transactions.find(t => t._id === id);
    if (!originalTx) return;

    const previousAccounts = accounts;

    setTransactions(prev => prev.filter(t => t._id !== id));
    setAccounts(prev => adjustAccountsOptimistically(prev, originalTx, null));

    try {
      await transactionService.deleteTransaction(id);
      try {
        const refreshedAccounts = await accountService.getAccounts();
        setAccounts(refreshedAccounts);
      } catch {
        // Optimistic balance update already applied
      }
      showToast('Transaction deleted successfully', 'success');
    } catch (err: any) {
      setTransactions(prev => [originalTx, ...prev]);
      setAccounts(previousAccounts);
      showToast(extractApiError(err, 'Failed to delete transaction'), 'error');
    }
  };

  const addCategory = async (catData: Omit<Category, '_id'>) => {
    const tempId = `cat-${Date.now()}`;
    const newCat: Category = { ...catData, _id: tempId };
    setCategories(prev => [...prev, newCat]);

    try {
      const backendCat = await categoryService.createCategory(catData);
      setCategories(prev => prev.map(c => (c._id === tempId ? backendCat : c)));
      showToast('Category created successfully', 'success');
    } catch (err: any) {
      setCategories(prev => prev.filter(c => c._id !== tempId));
      showToast(extractApiError(err, 'Failed to create category'), 'error');
    }
  };

  const updateCategory = async (id: string, catData: Partial<Category>) => {
    const originalCat = categories.find(c => c._id === id);
    if (!originalCat) return;

    setCategories(prev => prev.map(c => (c._id === id ? { ...c, ...catData } : c)));

    try {
      const backendCat = await categoryService.updateCategory(id, catData);
      setCategories(prev => prev.map(c => (c._id === id ? backendCat : c)));
      showToast('Category updated successfully', 'success');
    } catch (err: any) {
      setCategories(prev => prev.map(c => (c._id === id ? originalCat : c)));
      showToast(extractApiError(err, 'Failed to update category'), 'error');
    }
  };

  const deleteCategory = async (id: string) => {
    const originalCat = categories.find(c => c._id === id);
    if (!originalCat) return;

    setCategories(prev => prev.filter(c => c._id !== id));

    try {
      await categoryService.deleteCategory(id);
      showToast('Category deleted successfully', 'success');
    } catch (err: any) {
      setCategories(prev => [...prev, originalCat]);
      showToast(extractApiError(err, 'Failed to delete category'), 'error');
    }
  };

  const addBudget = async (bData: Omit<Budget, '_id' | 'spent'>) => {
    const tempId = `bud-${Date.now()}`;
    const existingIndex = budgets.findIndex(b => b.category === bData.category);
    const originalBudget = existingIndex >= 0 ? budgets[existingIndex] : null;

    setBudgets(prev => {
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = { ...updated[existingIndex], limit: bData.limit };
        return updated;
      }
      return [...prev, { ...bData, _id: tempId, spent: 0 }];
    });

    try {
      const backendBud = await budgetService.createBudget(bData);
      setBudgets(prev => prev.map(b => (b.category === backendBud.category ? { ...backendBud, spent: b.spent || 0 } : b)));
      showToast('Category budget limit saved successfully', 'success');
    } catch (err: any) {
      setBudgets(prev => {
        if (existingIndex >= 0 && originalBudget) {
          const updated = [...prev];
          updated[existingIndex] = originalBudget;
          return updated;
        }
        return prev.filter(b => b._id !== tempId);
      });
      showToast(extractApiError(err, 'Failed to save budget'), 'error');
    }
  };

  const updateBudget = async (id: string, bData: Partial<Budget>) => {
    const originalBudget = budgets.find(b => b._id === id);
    if (!originalBudget) return;

    setBudgets(prev => prev.map(b => (b._id === id ? { ...b, ...bData } : b)));

    try {
      const backendBud = await budgetService.updateBudget(id, bData);
      setBudgets(prev => prev.map(b => (b._id === id ? { ...backendBud, spent: originalBudget.spent || 0 } : b)));
      showToast('Budget updated successfully', 'success');
    } catch (err: any) {
      setBudgets(prev => prev.map(b => (b._id === id ? originalBudget : b)));
      showToast(extractApiError(err, 'Failed to update budget'), 'error');
    }
  };

  const deleteBudget = async (id: string) => {
    const originalBudget = budgets.find(b => b._id === id);
    if (!originalBudget) return;

    setBudgets(prev => prev.filter(b => b._id !== id));

    try {
      await budgetService.deleteBudget(id);
      showToast('Budget deleted successfully', 'success');
    } catch (err: any) {
      setBudgets(prev => [...prev, originalBudget]);
      showToast(extractApiError(err, 'Failed to delete budget'), 'error');
    }
  };

  const addAccount = async (accData: Omit<Account, '_id'>) => {
    const tempId = `acc-${Date.now()}`;
    const newAcc: Account = { ...accData, _id: tempId };
    setAccounts(prev => [...prev, newAcc]);

    try {
      const backendAcc = await accountService.createAccount(accData);
      setAccounts(prev => prev.map(a => (a._id === tempId ? backendAcc : a)));
      showToast('Account added successfully', 'success');
    } catch (err: any) {
      setAccounts(prev => prev.filter(a => a._id !== tempId));
      showToast(extractApiError(err, 'Failed to add account'), 'error');
    }
  };

  const updateAccount = async (
    id: string,
    updates: Partial<Account>
  ) => {
    const originalAcc = accounts.find(a => a._id === id);
    if (!originalAcc) return;

    setAccounts((prev) =>
      prev.map((account) =>
        account._id === id
          ? { ...account, ...updates }
          : account
      )
    );

    try {
      const backendAcc = await accountService.updateAccount(id, updates);
      setAccounts(prev => prev.map(a => (a._id === id ? backendAcc : a)));
      if (updates.name && backendAcc.name !== originalAcc.name) {
        setTransactions(prev =>
          prev.map(t => (t.account === originalAcc.name ? { ...t, account: backendAcc.name } : t))
        );
        setRecurring(prev =>
          prev.map(r => (r.account === originalAcc.name ? { ...r, account: backendAcc.name } : r))
        );
      }
      showToast('Account updated successfully', 'success');
    } catch (err: any) {
      setAccounts(prev => prev.map(a => (a._id === id ? originalAcc : a)));
      showToast(extractApiError(err, 'Failed to update account'), 'error');
    }
  };

  const deleteAccount = async (id: string) => {
    const originalAcc = accounts.find(a => a._id === id);
    if (!originalAcc) return;

    setAccounts((prev) =>
      prev.filter((account) => account._id !== id)
    );

    try {
      await accountService.deleteAccount(id);
      showToast('Account removed successfully', 'success');
    } catch (err: any) {
      setAccounts(prev => [...prev, originalAcc]);
      showToast(extractApiError(err, 'Failed to remove account'), 'error');
    }
  };

  const addGoal = async (gData: Omit<Goal, '_id'>) => {
    const tempId = `goal-${Date.now()}`;
    const newGoal: Goal = { ...gData, _id: tempId };
    setGoals(prev => [...prev, newGoal]);
    showToast('Financial goal created successfully', 'success');
  };

  const addRecurring = async (
    recurringTransaction: Omit<RecurringTransaction, '_id'>
  ) => {
    const tempId = `rec-${Date.now()}`;
    const newRec: RecurringTransaction = {
      ...recurringTransaction,
      _id: tempId,
    };
    setRecurring((prev) => [
      ...prev,
      newRec,
    ]);

    try {
      const backendRec = await recurringService.createRecurring(recurringTransaction);
      setRecurring(prev => prev.map(r => (r._id === tempId ? backendRec : r)));
      showToast('Recurring payment created successfully', 'success');
    } catch (err: any) {
      setRecurring(prev => prev.filter(r => r._id !== tempId));
      showToast(extractApiError(err, 'Failed to create recurring payment'), 'error');
    }
  };

  const updateRecurring = async (id: string, recData: Partial<RecurringTransaction>) => {
    const originalRec = recurring.find(r => r._id === id);
    if (!originalRec) return;

    setRecurring(prev => prev.map(r => (r._id === id ? { ...r, ...recData } : r)));

    try {
      const backendRec = await recurringService.updateRecurring(id, recData);
      setRecurring(prev => prev.map(r => (r._id === id ? backendRec : r)));
      showToast('Recurring payment updated successfully', 'success');
    } catch (err: any) {
      setRecurring(prev => prev.map(r => (r._id === id ? originalRec : r)));
      showToast(extractApiError(err, 'Failed to update recurring payment'), 'error');
    }
  };

  const deleteRecurring = async (id: string) => {
    const originalRec = recurring.find(r => r._id === id);
    if (!originalRec) return;

    setRecurring(prev => prev.filter(r => r._id !== id));

    try {
      await recurringService.deleteRecurring(id);
      showToast('Recurring payment deleted successfully', 'success');
    } catch (err: any) {
      setRecurring(prev => [...prev, originalRec]);
      showToast(extractApiError(err, 'Failed to delete recurring payment'), 'error');
    }
  };

  return (
    <DataContext.Provider
      value={{
        transactions,
        filteredTransactions,
        categories,
        accounts,
        budgets: updatedBudgets,
        recurring,
        goals,
        dateRange,
        setDateRange,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addCategory,
        updateCategory,
        deleteCategory,
        addBudget,
        updateBudget,
        deleteBudget,
        addAccount,
        updateAccount,
        deleteAccount,
        addRecurring,
        updateRecurring,
        deleteRecurring,
        addGoal,
        summary,
        categorySpending,
        monthlyTrends,
        weeklySpending,
        isLoading,
        refreshAll,
        refreshAccounts,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
