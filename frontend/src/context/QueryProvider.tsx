'use client';

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useState, type ReactNode } from 'react';

import { AppError } from '@/lib/http/app-error';
import { handleQueryError } from '@/lib/http/on-error';

interface QueryProviderProps {
  children: ReactNode;
}

function shouldRetry(failureCount: number, error: unknown): boolean {
  // Never retry 4xx responses in the client cache (429 single-retry lives in basicFetch).
  if (AppError.is(error) && error.status < 500) {
    return false;
  }
  return failureCount < 2;
}

function createQueryClient(): QueryClient {
  const clientRef: { current: QueryClient | null } = { current: null };

  const client = new QueryClient({
    queryCache: new QueryCache({
      onError: (error) => {
        if (clientRef.current) handleQueryError(error, clientRef.current);
      },
    }),
    mutationCache: new MutationCache({
      onError: (error) => {
        if (clientRef.current) handleQueryError(error, clientRef.current);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: shouldRetry,
      },
      mutations: {
        retry: false,
      },
    },
  });

  clientRef.current = client;
  return client;
}

export default function QueryProvider({ children }: QueryProviderProps) {
  const [queryClient] = useState(createQueryClient);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {process.env.NODE_ENV === 'development' ? <ReactQueryDevtools initialIsOpen={false} /> : null}
    </QueryClientProvider>
  );
}
