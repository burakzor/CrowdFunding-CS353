'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { cn } from '@/lib/cn';

import { useUnreadCount } from '../_lib/hooks/useUnreadCount';

/**
 * Bell button in the member header. Polls GET /api/notifications/unread-count every 10 seconds
 * (and on tab focus); client-only for the polling and the active state on /notifications.
 */
export default function NotificationsLink() {
  const active = usePathname() === routes.notifications;
  const { data: me } = useMe();
  const isMember = me?.accountType === 'MEMBER';
  const unread = useUnreadCount({ enabled: isMember }).data ?? 0;

  // Signed out (`me` is null, not just loading) or an administrator: members only.
  if (me !== undefined && !isMember) return null;

  return (
    <Link
      href={routes.notifications}
      aria-label={`Notifications, ${unread} unread`}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'relative flex size-11 items-center justify-center rounded-field border',
        active
          ? 'border-primary bg-primary-tint text-primary hover:text-primary'
          : 'border-line-strong text-ink hover:text-ink',
      )}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9ZM10 20a2 2 0 0 0 4 0" />
      </svg>
      {unread > 0 && !active ? (
        <span aria-hidden="true" className="absolute top-2.25 right-2.5 box-content size-2 rounded-full border-2 border-surface bg-attention" />
      ) : null}
    </Link>
  );
}
