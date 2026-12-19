import api from './api';
import { Category } from '../types';

export const categoryService = {
  async getCategories(): Promise<Category[]> {
    const response = await api.get<{ success: boolean; data: Category[] }>('/categories');
    return response.data.data;
  },

  async createCategory(category: Omit<Category, '_id'>): Promise<Category> {
    const response = await api.post<{ success: boolean; data: Category }>('/categories', category);
    return response.data.data;
  },

  async updateCategory(id: string, category: Partial<Category>): Promise<Category> {
    const response = await api.put<{ success: boolean; data: Category }>(`/categories/${id}`, category);
    return response.data.data;
  },

  async deleteCategory(id: string): Promise<boolean> {
    const response = await api.delete<{ success: boolean }>(`/categories/${id}`);
    return response.data.success;
  },
};
