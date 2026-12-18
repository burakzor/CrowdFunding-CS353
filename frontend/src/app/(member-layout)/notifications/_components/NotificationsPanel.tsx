'use client';

import { useState } from 'react';

import Card from '@/components/ui/Card';

import type { MemberNotification } from '../_lib/types';

import NotificationItem from './NotificationItem';

interface NotificationsPanelProps {
  notifications: MemberNotification[];
}

/** Notification feed with an unread counter and "Mark all as read". */
export default function NotificationsPanel({ notifications }: NotificationsPanelProps) {
  const [allRead, setAllRead] = useState(false);
  const unreadCount = allRead ? 0 : notifications.filter((n) => n.unread).length;

  return (
    <Card
      as="section"
      padding="none"
      aria-labelledby="notifications-h"
      className="flex min-w-0 grow-999 basis-140 flex-col overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-5">
        <div className="flex items-center gap-2.5">
          <h2 id="notifications-h" className="m-0 font-display text-xl font-bold">
            Notifications
          </h2>
          {unreadCount > 0 ? (
            <span className="rounded-full bg-amber px-2.25 py-0.5 text-xs font-bold text-ink">{`${unreadCount} new`}</span>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => setAllRead(true)}
          className="h-10 cursor-pointer border-0 bg-transparent px-3 text-sm font-semibold text-primary hover:text-primary-dark"
        >
          Mark all as read
        </button>
      </div>
      <ul className="m-0 list-none p-0">
        {notifications.map((notification) => (
          <NotificationItem key={notification.id} notification={notification} unread={notification.unread && !allRead} />
        ))}
      </ul>
    </Card>
  );
}
