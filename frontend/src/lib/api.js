import axios from 'axios';
import NProgress from 'nprogress';
import toast from 'react-hot-toast';
import { API_URL, TOKEN_KEY } from '@/config/constants';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  NProgress.start();
  const token = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => {
    NProgress.done();
    return response;
  },
  (error) => {
    NProgress.done();
    const message = error.response?.data?.message || 'Something went wrong';
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(TOKEN_KEY);
        window.location.href = '/signin';
      }
    } else {
      toast.error(message);
    }
    return Promise.reject(error);
  }
);

export default api;
