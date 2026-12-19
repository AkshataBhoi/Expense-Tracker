export type TransactionType = 'income' | 'expense';

export type PaymentMethod = 'UPI' | 'Credit Card' | 'Debit Card' | 'Bank Transfer' | 'Cash' | 'Auto Pay';

export type AccountType = 'cash' | 'bank' | 'credit' | 'savings';

export type TransactionStatus = 'completed' | 'pending' | 'cancelled';

export type RecurringStatus = 'active' | 'paused' | 'completed';

export interface Transaction {
  _id: string;
  user?: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  paymentMethod: PaymentMethod;
  account: string;
  date: string;
  merchant?: string;
  status?: TransactionStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Category {
  _id: string;
  user?: string;
  name: string;
  type: TransactionType | 'both';
  color: string;
  icon?: string;
  budgetLimit?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Account {
  _id: string;
  user?: string;
  name: string;
  type: AccountType;
  balance: number;
  accountNumber?: string;
  color?: string;
  isDefault?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Budget {
  _id: string;
  user?: string;
  category: string;
  limit: number;
  spent?: number;
  period: 'monthly' | 'yearly';
  createdAt?: string;
  updatedAt?: string;
}

export interface RecurringTransaction {
  _id: string;
  user?: string;
  title: string;
  amount: number;
  type: TransactionType;
  category: string;
  frequency: 'weekly' | 'monthly' | 'yearly';
  nextDate: string;
  paymentMethod?: PaymentMethod;
  account?: string;
  status?: RecurringStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface Goal {
  _id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: string;
  color?: string;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FinancialSummary {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  totalSavings: number;
  budgetRemaining: number;
  incomeChangePercentage: number;
  expenseChangePercentage: number;
  savingsRate: number;
}

export type DateRange = '7D' | '30D' | '3M' | '6M' | '1Y' | 'ALL';

export interface ApiErrorDetail {
  endpoint?: string;
  status?: number;
  message: string;
}
