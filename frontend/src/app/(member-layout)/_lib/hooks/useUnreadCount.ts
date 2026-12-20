'use client';

import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { fetchUnreadCount } from '../api';

/** The backend expects clients to poll the unread count every 10 seconds, on load and on tab focus. */
const POLL_INTERVAL_MS = 10_000;

/** Pass `enabled: false` while nobody is signed in, so the header doesn't poll into 401s. */
export function useUnreadCount({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: fetchUnreadCount,
    select: (data) => data.unread,
    refetchInterval: POLL_INTERVAL_MS,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });
}
