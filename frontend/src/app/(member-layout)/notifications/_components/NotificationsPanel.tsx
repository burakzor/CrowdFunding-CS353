'use client';

import { useUnreadCount } from '@/app/(member-layout)/_lib/hooks/useUnreadCount';
import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import { useMe } from '@/hooks/useAuth';
import { errorMessage } from '@/lib/http/error-message';

import { useMarkAllNotificationsRead, useNotificationFeed } from '../_lib/hooks/useNotifications';
import NotificationItem from './NotificationItem';

/** Notification feed (GET /api/notifications) with the unread counter, "Mark all as read" and paging. */
export default function NotificationsPanel() {
  const feed = useNotificationFeed();
  const { data: me } = useMe();
  const unread = useUnreadCount({ enabled: me?.accountType === 'MEMBER' }).data ?? 0;
  const markAll = useMarkAllNotificationsRead();
  const notifications = feed.data?.pages.flatMap((page) => page.items) ?? [];

  return (
    <Card
      as="section"
      padding="none"
      aria-labelledby="notifications-h"
      aria-busy={feed.isPending}
      className="flex min-w-0 grow-999 basis-140 flex-col overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-5">
        <div className="flex items-center gap-2.5">
          <h2 id="notifications-h" className="m-0 font-display text-xl font-bold">
            Notifications
          </h2>
          {unread > 0 ? (
            <span className="rounded-full bg-amber px-2.25 py-0.5 text-xs font-bold text-ink">{`${unread} new`}</span>
          ) : null}
        </div>
        <button
          type="button"
          disabled={unread === 0 || markAll.isPending}
          onClick={() => markAll.mutate(undefined)}
          className="h-10 cursor-pointer border-0 bg-transparent px-3 text-sm font-semibold text-primary hover:text-primary-dark disabled:cursor-default disabled:text-muted"
        >
          Mark all as read
        </button>
      </div>
      {markAll.isError ? (
        <p role="alert" className="m-0 border-b border-line px-6 py-3 text-sm text-danger">
          {errorMessage(markAll.error)}
        </p>
      ) : null}
      {feed.isError ? (
        <div key="error" className="p-6">
          <QueryErrorMessage error={feed.error} subject="your notifications" onRetry={() => void feed.refetch()} />
        </div>
      ) : null}
      {feed.isPending ? (
        <p key="loading" className="m-0 px-6 py-8 text-sm text-slate">
          Loading notifications…
        </p>
      ) : null}
      {feed.isSuccess && notifications.length === 0 ? (
        <p key="empty" className="m-0 px-6 py-8 text-sm text-slate">
          You’re all caught up. Follow creators and set deadline reminders to hear about campaigns here.
        </p>
      ) : null}
      {notifications.length > 0 ? (
        <ul key="list" className="m-0 list-none p-0">
          {notifications.map((notification) => (
            <NotificationItem key={notification.notificationId} notification={notification} />
          ))}
        </ul>
      ) : null}
      {feed.hasNextPage ? (
        <div className="flex justify-center px-6 py-4">
          <Button variant="secondary" disabled={feed.isFetchingNextPage} onClick={() => void feed.fetchNextPage()}>
            {feed.isFetchingNextPage ? 'Loading…' : 'Show older notifications'}
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
