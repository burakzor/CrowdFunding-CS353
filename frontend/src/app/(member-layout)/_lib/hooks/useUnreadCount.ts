'use client';

import { useQuery } from '@tanstack/react-query';

import { isForbidden, isUnauthorized } from '@/lib/http/error-message';
import { queryKeys } from '@/lib/http/query-keys';

import { fetchUnreadCount } from '../api';

/** The backend expects clients to poll the unread count every 10 seconds, on load and on tab focus. */
const POLL_INTERVAL_MS = 10_000;

/** Pass `enabled: false` unless a member is signed in. Polling also stops once a session has ended (401/403). */
export function useUnreadCount({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: fetchUnreadCount,
    select: (data) => data.unread,
    refetchInterval: ({ state }) =>
      isUnauthorized(state.error) || isForbidden(state.error) ? false : POLL_INTERVAL_MS,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });
}
