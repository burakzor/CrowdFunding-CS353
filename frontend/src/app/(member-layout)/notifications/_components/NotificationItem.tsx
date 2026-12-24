'use client';

import Link from 'next/link';

import { cn } from '@/lib/cn';
import { formatRelativeTime } from '@/lib/format';

import { useDeleteNotification, useMarkNotificationRead } from '../_lib/hooks/useNotifications';
import type { MemberNotification } from '../_lib/schemas';
import type { NotificationKind } from '../_lib/types';
import { formatNotificationMessage, presentNotification } from '../_lib/utils';
import NotificationIcon from './NotificationIcon';

interface NotificationItemProps {
  notification: MemberNotification;
}

const KIND_COLOR: Record<NotificationKind, string> = {
  launch: 'text-primary',
  reminder: 'text-amber-text',
  goal: 'text-primary',
  wallet: 'text-info',
  team: 'text-info',
  alert: 'text-danger',
};

const ACTION_CLASS =
  'min-h-8 cursor-pointer border-0 bg-transparent p-0 text-meta font-semibold text-slate hover:text-ink disabled:cursor-default disabled:opacity-60';

/** One notification row: kind icon, label + time, campaign, message, call to action, read / delete. */
export default function NotificationItem({ notification }: NotificationItemProps) {
  const { notificationId, type, message, createdAt, isRead, campaignId, campaignTitle } = notification;
  const presentation = presentNotification(type);
  const markRead = useMarkNotificationRead();
  const remove = useDeleteNotification();
  const unread = !isRead;

  return (
    <li className={cn('flex gap-4 border-b border-line px-6 py-5', unread ? 'bg-primary-wash/50' : 'bg-surface')}>
      <NotificationIcon kind={presentation.kind} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className={cn('text-xs font-bold tracking-wider uppercase', KIND_COLOR[presentation.kind])}>
            {presentation.label}
          </span>
          <time dateTime={createdAt} className="text-meta text-slate">
            {formatRelativeTime(createdAt)}
          </time>
        </div>
        <strong className={cn('text-base', unread ? 'font-bold' : 'font-semibold')}>{campaignTitle}</strong>
        <span className="text-sm leading-normal text-body">{formatNotificationMessage(message)}</span>
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1">
          <Link
            href={presentation.href(campaignId)}
            onClick={() => {
              if (unread) markRead.mutate(notificationId);
            }}
            className="text-sm font-semibold no-underline"
          >
            {`${presentation.cta} →`}
          </Link>
          {unread ? (
            <button
              type="button"
              disabled={markRead.isPending}
              onClick={() => markRead.mutate(notificationId)}
              className={ACTION_CLASS}
            >
              Mark as read
            </button>
          ) : null}
          <button
            type="button"
            disabled={remove.isPending}
            onClick={() => remove.mutate(notificationId)}
            aria-label={`Delete notification about ${campaignTitle}`}
            className={ACTION_CLASS}
          >
            Delete
          </button>
        </div>
        {markRead.isError || remove.isError ? (
          <span role="alert" className="text-meta text-danger">
            That didn’t work. Please try again.
          </span>
        ) : null}
      </div>
      {unread ? (
        <span role="img" aria-label="Unread" className="mt-1.5 size-2.5 flex-none rounded-full bg-primary" />
      ) : null}
    </li>
  );
}
