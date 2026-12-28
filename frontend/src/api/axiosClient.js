import axios from 'axios';

export const TOKEN_KEY = 'hvac_access_token';
export const USER_KEY = 'hvac_current_user';

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveAuthSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

axiosClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  const isPublicEndpoint =
    config.url?.startsWith('/public/') || config.url === '/auth/login';
  if (token && !isPublicEndpoint) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axiosClient.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || '';
    const isLoginRequest = requestUrl.includes('/auth/login');
    const isPublicRequest = requestUrl.startsWith('/public/');

    if (status === 401 && !isLoginRequest && !isPublicRequest) {
      clearAuthSession();
      if (window.location.pathname !== '/login') {
        window.location.replace('/login');
      }
    }

    const message =
      error?.response?.data?.message ||
      error?.message ||
      'Không thể kết nối đến máy chủ. Vui lòng thử lại.';
    return Promise.reject({
      status: status || 0,
      message,
      fieldErrors: error?.response?.data?.fieldErrors || null,
    });
  }
);

export default axiosClient;
