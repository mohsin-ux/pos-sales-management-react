import axios, { type AxiosError } from 'axios';

import { API_ENDPOINTS, ROUTES } from '@/lib/constants';
import { queryClient } from '@/lib/query-client';
import { type ApiErrorResponse, type RetryConfig } from '@/lib/types';
import { useAuthStore } from '@/store/auth-store';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30_000,
  withCredentials: true, // <-- Tells Axios to send cookies automatically
});

function expireSession() {
  useAuthStore.getState().clearUser();
  queryClient.clear();

  if (window.location.pathname !== ROUTES.LOGIN) {
    window.location.href = ROUTES.LOGIN;
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiErrorResponse>) => {
    const original = error.config as RetryConfig | undefined;
    const status = error.response?.status;
    const url = original?.url ?? '';

    if (status === 401 && url.includes(API_ENDPOINTS.AUTH.REFRESH)) {
      expireSession();
      return Promise.reject(error);
    }

    const isAuthEndpoint =
      url.includes(API_ENDPOINTS.AUTH.LOGIN) ||
      url.includes(API_ENDPOINTS.AUTH.REFRESH) ||
      url.includes(API_ENDPOINTS.AUTH.CHANGE_PASSWORD);

    if (status !== 401 || !original || original._retry || isAuthEndpoint) {
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      await axios.post(
        API_ENDPOINTS.AUTH.REFRESH,
        {},
        {
          baseURL: api.defaults.baseURL,
          withCredentials: true,
        },
      );

      return api(original);
    } catch {
      expireSession();
      return Promise.reject(error);
    }
  },
);

function normalizeMessage(value: unknown): string | undefined {
  if (Array.isArray(value)) {
    const first = value.find((item): item is string => typeof item === 'string' && item.length > 0);
    return first;
  }

  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

export function getApiErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as ApiErrorResponse | undefined;

    const message = normalizeMessage(data?.message);
    if (message) {
      return message;
    }

    for (const fieldErrors of Object.values(data?.errors ?? {})) {
      const fieldMessage = normalizeMessage(fieldErrors);
      if (fieldMessage) {
        return fieldMessage;
      }
    }
  }

  return fallback;
}

export default api;
