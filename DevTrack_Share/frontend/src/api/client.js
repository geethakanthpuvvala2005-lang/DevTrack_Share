import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'devtrack_token';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const apiClient = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let onUnauthorizedHandler = null;

export const registerUnauthorizedHandler = (handler) => {
  onUnauthorizedHandler = handler;
};

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || '';
    const isAuthAttempt =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthAttempt && onUnauthorizedHandler) {
      onUnauthorizedHandler();
    }

    return Promise.reject(error);
  }
);

export const extractApiErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const data = error?.response?.data;
  if (data?.details && typeof data.details === 'object') {
    const firstFieldError = Object.values(data.details)[0];
    if (typeof firstFieldError === 'string' && firstFieldError.trim()) {
      return firstFieldError;
    }
  }
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message;
  }
  if (error?.code === 'ERR_NETWORK') {
    return 'Cannot reach the DevTrack API server. Verify the backend is running.';
  }
  return fallback;
};
