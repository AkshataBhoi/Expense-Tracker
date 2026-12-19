import api from './api';
import { Account } from '../types';

export const accountService = {
  async getAccounts(): Promise<Account[]> {
    const response = await api.get<{ success: boolean; data: Account[] }>('/accounts');
    return response.data.data;
  },

  async createAccount(account: Omit<Account, '_id'>): Promise<Account> {
    const response = await api.post<{ success: boolean; data: Account }>('/accounts', account);
    return response.data.data;
  },

  async updateAccount(id: string, account: Partial<Account>): Promise<Account> {
    const response = await api.put<{ success: boolean; data: Account }>(`/accounts/${id}`, account);
    return response.data.data;
  },

  async deleteAccount(id: string): Promise<boolean> {
    const response = await api.delete<{ success: boolean }>(`/accounts/${id}`);
    return response.data.success;
  },
};
