import api from './api';
import { RecurringTransaction } from '../types';

export const recurringService = {
  async getRecurring(): Promise<RecurringTransaction[]> {
    const response = await api.get<{ success: boolean; data: RecurringTransaction[] }>('/recurring');
    return response.data.data;
  },

  async createRecurring(recurring: Omit<RecurringTransaction, '_id'>): Promise<RecurringTransaction> {
    const response = await api.post<{ success: boolean; data: RecurringTransaction }>('/recurring', recurring);
    return response.data.data;
  },

  async updateRecurring(id: string, recurring: Partial<RecurringTransaction>): Promise<RecurringTransaction> {
    const response = await api.put<{ success: boolean; data: RecurringTransaction }>(`/recurring/${id}`, recurring);
    return response.data.data;
  },

  async deleteRecurring(id: string): Promise<boolean> {
    const response = await api.delete<{ success: boolean }>(`/recurring/${id}`);
    return response.data.success;
  },
};
