'use client';

import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { fetchUnreadCount } from '../api';

/** The backend expects clients to poll the unread count every 10 seconds, on load and on tab focus. */
const POLL_INTERVAL_MS = 10_000;

export function useUnreadCount() {
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: fetchUnreadCount,
    select: (data) => data.unread,
    refetchInterval: POLL_INTERVAL_MS,
    refetchOnWindowFocus: true,
    staleTime: 0,
  });
}
