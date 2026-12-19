import api from './api';
import { User } from '../types';

export interface AuthResponse {
  success: boolean;
  token?: string;
  user?: User;
  message?: string;
}

export const authService = {
  async register(name: string, email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/register', { name, email, password });
      if (response.data.token && response.data.user) {
        localStorage.setItem('spend_token', response.data.token);
        localStorage.setItem('spend_user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    }
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/login', { email, password });
      if (response.data.token && response.data.user) {
        localStorage.setItem('spend_token', response.data.token);
        localStorage.setItem('spend_user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Invalid credentials',
      };
    }
  },

  logout() {
    localStorage.removeItem('spend_token');
    localStorage.removeItem('spend_user');
  },

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('spend_user');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  },

  isAuthenticated(): boolean {
    return !!localStorage.getItem('spend_token');
  },
};
