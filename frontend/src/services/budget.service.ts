import api from './api';
import { Budget } from '../types';

export const budgetService = {
  async getBudgets(): Promise<Budget[]> {
    const response = await api.get<{ success: boolean; data: Budget[] }>('/budgets');
    return response.data.data;
  },

  async createBudget(budget: Omit<Budget, '_id' | 'spent'>): Promise<Budget> {
    const response = await api.post<{ success: boolean; data: Budget }>('/budgets', budget);
    return response.data.data;
  },

  async updateBudget(id: string, budget: Partial<Budget>): Promise<Budget> {
    const response = await api.put<{ success: boolean; data: Budget }>(`/budgets/${id}`, budget);
    return response.data.data;
  },

  async deleteBudget(id: string): Promise<boolean> {
    const response = await api.delete<{ success: boolean }>(`/budgets/${id}`);
    return response.data.success;
  },
};
