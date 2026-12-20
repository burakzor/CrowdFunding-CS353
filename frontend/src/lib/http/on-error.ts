import type { QueryClient } from '@tanstack/react-query';

import { AppError } from '@/lib/http/app-error';
import { queryKeys } from '@/lib/http/query-keys';

/**
 * Centralized client-side error handler attached to TanStack Query caches.
 * Clears cached session state on 401 so protected UI reflects signed-out status.
 */
export function handleQueryError(error: unknown, queryClient: QueryClient) {
  if (!AppError.is(error)) {
    return;
  }

  if (error.status === 401) {
    queryClient.setQueryData(queryKeys.me.all, null);
  }
}
