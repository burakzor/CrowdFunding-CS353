import Link from 'next/link';

import { cn } from '@/lib/cn';

import type { MemberNotification, NotificationKind } from '../_lib/types';

import NotificationIcon from './NotificationIcon';

interface NotificationItemProps {
  notification: MemberNotification;
  /** Unread after applying "Mark all as read". */
  unread: boolean;
}

const KIND_LABEL: Record<NotificationKind, string> = {
  launch: 'New campaign',
  reminder: 'Deadline reminder',
  goal: 'Campaign funded',
  wallet: 'Wallet',
};

const KIND_COLOR: Record<NotificationKind, string> = {
  launch: 'text-primary',
  reminder: 'text-amber-text',
  goal: 'text-primary',
  wallet: 'text-info',
};

/** One notification row: kind icon, label + time, title, body and a call to action. */
export default function NotificationItem({ notification, unread }: NotificationItemProps) {
  const { kind, time, title, body, cta, href } = notification;

  return (
    <li className={cn('flex gap-4 border-b border-line px-6 py-5', unread ? 'bg-primary-wash/50' : 'bg-surface')}>
      <NotificationIcon kind={kind} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
          <span className={cn('text-xs font-bold tracking-wider uppercase', KIND_COLOR[kind])}>{KIND_LABEL[kind]}</span>
          <span className="text-meta text-slate">{time}</span>
        </div>
        <strong className={cn('text-base', unread ? 'font-bold' : 'font-semibold')}>{title}</strong>
        <span className="text-sm leading-normal text-body">{body}</span>
        <Link href={href} className="mt-1 self-start text-sm font-semibold no-underline">
          {`${cta} →`}
        </Link>
      </div>
      {unread ? (
        <span role="img" aria-label="Unread" className="mt-1.5 size-2.5 flex-none rounded-full bg-primary" />
      ) : null}
    </li>
  );
}
