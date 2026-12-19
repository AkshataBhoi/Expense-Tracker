import axios, { InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

const normalizeApiBaseUrl = (url: string): string => {
  const cleaned = url.trim().replace(/\/+$/, '');
  return cleaned.endsWith('/api') ? cleaned : `${cleaned}/api`;
};

const rawApiUrl =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV
    ? 'http://localhost:5000/api'
    : 'https://expense-tracker-kgu2.onrender.com/api');

const API_BASE_URL = normalizeApiBaseUrl(rawApiUrl);

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('spend_token');

    // console.log('API REQUEST:', config.url);
    // console.log('TOKEN:', token);

    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }

    // console.log(
    //   'AUTH HEADER:',
    //   config.headers.get('Authorization')
    // );

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

api.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: AxiosError) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('spend_token');
      localStorage.removeItem('spend_user');
    }
    return Promise.reject(error);
  }
);

export default api;
