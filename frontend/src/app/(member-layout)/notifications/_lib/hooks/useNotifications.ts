'use client';

import { type InfiniteData, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { deleteNotification, fetchNotifications, markAllNotificationsRead, markNotificationRead } from '../api';
import { NOTIFICATION_PAGE_SIZE } from '../constants';
import type { MemberNotification, NotificationPage } from '../schemas';

const FEED_KEY = queryKeys.notifications.feed(NOTIFICATION_PAGE_SIZE);

/** The notification feed, newest first, one page at a time. */
export function useNotificationFeed() {
  return useInfiniteQuery({
    queryKey: FEED_KEY,
    queryFn: ({ pageParam }) => fetchNotifications(pageParam, NOTIFICATION_PAGE_SIZE),
    initialPageParam: 0,
    getNextPageParam: (last) => ((last.page + 1) * last.size < last.total ? last.page + 1 : undefined),
  });
}

type Feed = InfiniteData<NotificationPage, number>;

/** Applies `change` to every cached notification row (null removes the row). */
function updateRows(feed: Feed | undefined, change: (row: MemberNotification) => MemberNotification | null) {
  if (!feed) return feed;
  return {
    ...feed,
    pages: feed.pages.map((page) => {
      const items = page.items.flatMap((row) => {
        const next = change(row);
        return next ? [next] : [];
      });
      return { ...page, items, total: page.total - (page.items.length - items.length) };
    }),
  };
}

function useFeedMutation<TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  change: (variables: TVariables) => (row: MemberNotification) => MemberNotification | null,
  { refetchFeed = false }: { refetchFeed?: boolean } = {},
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (_data, variables) => {
      queryClient.setQueryData<Feed>(FEED_KEY, (feed) => updateRows(feed, change(variables)));
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.notifications.unreadCount });
      if (refetchFeed) void queryClient.invalidateQueries({ queryKey: FEED_KEY });
    },
  });
}

export function useMarkNotificationRead() {
  return useFeedMutation(markNotificationRead, (id: number) => (row) =>
    row.notificationId === id ? { ...row, isRead: true } : row,
  );
}

export function useMarkAllNotificationsRead() {
  return useFeedMutation(
    () => markAllNotificationsRead(),
    () => (row) => ({ ...row, isRead: true }),
  );
}

/**
 * Removes the row at once, then refetches the loaded pages: on the server every later notification
 * moves up one place, so the next page would otherwise skip one.
 */
export function useDeleteNotification() {
  return useFeedMutation(
    deleteNotification,
    (id: number) => (row) => (row.notificationId === id ? null : row),
    { refetchFeed: true },
  );
}
