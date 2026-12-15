import { QueryClient } from '@tanstack/react-query';
import axios from 'axios';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // 60s is too short for a POS and causes too many background refetches.
      staleTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        // Don't retry network errors (backend is down).
        if (axios.isAxiosError(error) && !error.response) {
          return false;
        }
        // Retry other errors (e.g. 500) only once.
        return failureCount < 1;
      },
    },
  },
});
