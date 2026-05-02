import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

const BASE_URL = 'http://localhost:3000';

export const api = axios.create({
  baseURL: BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let failedQueue: Array<{ resolve: (v: string) => void; reject: (e: unknown) => void }> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((p) => {
    if (error) p.reject(error);
    else p.resolve(token!);
  });
  failedQueue = [];
};

// قائمة الـ routes اللي مش محتاجة retry
const NO_RETRY_URLS = [
  'update-password',
  'auth/login',
  'auth/register',
  'auth/refresh-token',
];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // لو الـ url في قائمة الـ NO_RETRY_URLS متعملش retry
    const shouldSkipRetry = NO_RETRY_URLS.some(url => 
      originalRequest.url?.includes(url)
    );

    if (error.response?.status === 401 && !originalRequest._retry && !shouldSkipRetry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        useAuthStore.getState().logout();
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(`${BASE_URL}/auth/refresh-token`, null, {
          headers: { Authorization: `Bearer ${refreshToken}` },
        });
        const newToken = data.data.access_token;
        useAuthStore.getState().setAccessToken(newToken);
        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        useAuthStore.getState().logout();
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }
    return Promise.reject(error);
  }
);

// Auth
export const authApi = {
  register: (data: { fullName: string; email: string; password: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  refreshToken: (refreshToken: string) =>
    api.post('/auth/refresh-token', null, {
      headers: { Authorization: `Bearer ${refreshToken}` },
    }),
  logout: (logoutAll = false) =>
    api.post(`/auth/logout${logoutAll ? '?flag=All' : ''}`),
};

// User
export const userApi = {
  getMe: () => api.get('/user/me'),
  updateInfo: (data: { fullName: string }) => api.patch('/user/update-info', data),
  updatePassword: (data: { password: string; nPassword: string; cPassword: string }) =>
    api.patch('/user/update-password', data),
  getMyAccounts: () => api.get('/user/me/accounts'),
  deleteMe: () => api.delete('/user/me'),
};

// Account
export const accountApi = {
  create: () => api.post('/account/create'),
  getMe: () => api.get('/account/me'),
  getStatement: (from: string, to: string) =>
    api.get(`/account/status?from=${new Date(from).toISOString()}&to=${new Date(to).toISOString()}`),
};

// Card
export const cardApi = {
  addCard: (data: { bankName: string; cardType: string; cardNumber?: string; password: string }) =>
    api.post('/card/AddCard', data),
  getAllCards: () => api.get('/card/getAllCards'),
  setDefault: (cardId: string) => api.patch(`/card/setDefaultCard/${cardId}`),
  deleteCard: (cardId: string) => api.delete(`/card/deleteCard/${cardId}`),
};

// Transaction
export const transactionApi = {
  deposit: (data: { amount: number; cardId?: string }) =>
    api.patch('/transaction/deposit', data),
  withdraw: (data: { amount: number; cardId?: string }) =>
    api.patch('/transaction/withdraw', data),
  transfer: (data: { beneficiaryId: string; amount: number; cardId?: string }) =>
    api.post('/transaction/transfer', data),
  getMyTransactions: (page = 1, limit = 10) =>
    api.get(`/transaction/my?page=${page}&limit=${limit}`),
  getSummary: () => api.get('/transaction/my/summary'),
  getById: (id: string) => api.get(`/transaction/${id}`),
};

// Beneficiary
export const beneficiaryApi = {
  add: (data: { accountNumber: string; bankName: string; nickName: string }) =>
    api.post('/beneficiary/addBeneficiary', data),
  getAll: () => api.get('/beneficiary/getAllBeneficiary'),
  delete: (id: string) => api.delete(`/beneficiary/deleteBeneficiary/${id}`),
};

// Admin
export const adminApi = {
  getDashboard: () => api.get('/admin/dashBoard'),
  getUsers: (page = 1, limit = 10, search = '') =>
    api.get(`/admin/users?page=${page}&limit=${limit}&search=${search}`),
  getUserById: (userId: string) => api.get(`/admin/user/${userId}`),
  blockUser: (userId: string) => api.patch(`/admin/user/${userId}/block`),
  unblockUser: (userId: string) => api.patch(`/admin/user/${userId}/unBlock`),
  deleteUser: (userId: string) => api.delete(`/admin/user/${userId}/delete`),
  getAccounts: (page = 1, limit = 10) =>
    api.get(`/admin/accounts?page=${page}&limit=${limit}`),
  blockAccount: (accountId: string) => api.patch(`/admin/accounts/${accountId}/block`),
  unblockAccount: (accountId: string) => api.patch(`/admin/accounts/${accountId}/unBlock`),
  getCards: (page = 1, limit = 10) => api.get(`/admin/cards?page=${page}&limit=${limit}`),
  blockCard: (cardId: string) => api.patch(`/admin/cards/${cardId}/block`),
  getTransactions: (page = 1, limit = 10) =>
    api.get(`/admin/transaction?page=${page}&limit=${limit}`),
};