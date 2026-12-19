import api from './api';
import { Transaction } from '../types';

export const transactionService = {
  async getTransactions(): Promise<Transaction[]> {
    const response = await api.get<{ success: boolean; data: Transaction[] }>('/transactions');
    return response.data.data;
  },

  async createTransaction(transaction: Omit<Transaction, '_id'>): Promise<Transaction> {
    const response = await api.post<{ success: boolean; data: Transaction }>('/transactions', transaction);
    return response.data.data;
  },

  async updateTransaction(id: string, transaction: Partial<Transaction>): Promise<Transaction> {
    const response = await api.put<{ success: boolean; data: Transaction }>(`/transactions/${id}`, transaction);
    return response.data.data;
  },

  async deleteTransaction(id: string): Promise<boolean> {
    const response = await api.delete<{ success: boolean }>(`/transactions/${id}`);
    return response.data.success;
  },
};
