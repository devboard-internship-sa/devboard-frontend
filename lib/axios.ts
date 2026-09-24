import axios from 'axios';

export const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

let isRefreshing = false;
let refreshQueue: Array<(ok: boolean) => void> = [];

api.interceptors.response.use(
  (res) => res,
  async (err) => {
    const original = err.config;
    const url: string = original?.url ?? '';
    const isAuthEndpoint =
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/password/reset-confirm') ||
      url.includes('/auth/password/reset') ||
      url.includes('/auth/email/validate');

    // Django DRF returns 403 (not 401) for unauthenticated requests when no
    // WWW-Authenticate header is set. Treat the specific "credentials not provided"
    // 403 as an auth failure so the refresh flow fires.
    const status = err.response?.status;
    const detail: string = err.response?.data?.detail ?? '';
    const isAuthFailure =
      status === 401 ||
      (status === 403 && (
        detail === 'Authentication credentials were not provided.' ||
        detail.includes('token') ||
        detail.includes('not valid')
      ));

    if (isAuthFailure && !isAuthEndpoint && !original._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          refreshQueue.push((ok) => {
            if (ok) resolve(api(original));
            else reject(err);
          });
        });
      }

      original._retry = true;
      isRefreshing = true;

      try {
        await api.post('/auth/refresh/');
        refreshQueue.forEach((cb) => cb(true));
        refreshQueue = [];
        isRefreshing = false;
        return api(original);
      } catch {
        refreshQueue.forEach((cb) => cb(false));
        refreshQueue = [];
        isRefreshing = false;
        if (typeof window !== 'undefined') window.location.href = '/login';
        return Promise.reject(err);
      }
    }

    return Promise.reject(err);
  },
);
