'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { useLogout, useMe } from '@/hooks/useAuth';
import { initialsFromName } from '@/lib/auth/schemas';
import { cn } from '@/lib/cn';

interface AccountAvatarLinkProps {
  /** Fallback name while `useMe` is loading. */
  name: string;
  /** Fallback initials while `useMe` is loading. */
  initials: string;
}

const ACCOUNT_PATHS: string[] = [routes.myPledges, routes.myCampaigns, routes.profile];

/**
 * Signed-in member avatar menu (or Log in link when signed out).
 * Reads live session via `useMe()` and supports real `POST /api/auth/logout`.
 */
export default function AccountAvatarLink({ name, initials }: AccountAvatarLinkProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: me, isLoading } = useMe();
  const logoutMutation = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);

  const active = ACCOUNT_PATHS.includes(pathname);

  if (!isLoading && !me) {
    return (
      <div className="hidden nav:block">
        <ButtonLink href={routes.login} variant="secondary" size="sm">
          Log in
        </ButtonLink>
      </div>
    );
  }

  const displayName = me?.fullName ?? name;
  const displayInitials = me ? initialsFromName(me.fullName) : initials;

  function handleLogout() {
    setMenuOpen(false);
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.push(routes.login);
      },
    });
  }

  return (
    <div className="relative hidden nav:block">
      <button
        type="button"
        aria-label={`Account: ${displayName}`}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        onClick={() => setMenuOpen((open) => !open)}
        className={cn(
          'flex size-11 cursor-pointer items-center justify-center rounded-full border-0 text-sm font-semibold text-surface',
          active ? 'bg-primary' : 'bg-ink',
        )}
      >
        {displayInitials}
      </button>

      {menuOpen ? (
        <div
          role="menu"
          className="absolute top-13 right-0 z-30 flex w-56 flex-col gap-1 rounded-tile border border-line bg-surface p-2 shadow-card-hover"
        >
          <div className="flex flex-col border-b border-line px-3 py-2">
            <strong className="truncate text-sm text-ink">{displayName}</strong>
            {me ? <span className="truncate text-meta text-slate">{`@${me.userName}`}</span> : null}
          </div>
          <Link
            role="menuitem"
            href={routes.myPledges}
            onClick={() => setMenuOpen(false)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-ink no-underline hover:bg-mist hover:text-primary"
          >
            My pledges
          </Link>
          <Link
            role="menuitem"
            href={routes.myCampaigns}
            onClick={() => setMenuOpen(false)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-ink no-underline hover:bg-mist hover:text-primary"
          >
            My campaigns
          </Link>
          <Link
            role="menuitem"
            href={routes.profile}
            onClick={() => setMenuOpen(false)}
            className="rounded-lg px-3 py-2 text-sm font-medium text-ink no-underline hover:bg-mist hover:text-primary"
          >
            Profile &amp; invites
          </Link>
          {me?.accountType === 'ADMIN' ? (
            <Link
              role="menuitem"
              href={routes.adminReview}
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink no-underline hover:bg-mist hover:text-primary"
            >
              Admin panel
            </Link>
          ) : null}
          <button
            type="button"
            role="menuitem"
            disabled={logoutMutation.isPending}
            onClick={handleLogout}
            className="mt-1 cursor-pointer rounded-lg border-0 border-t border-line bg-transparent px-3 pt-2.5 pb-2 text-left text-sm font-semibold text-danger hover:bg-danger-tint"
          >
            {logoutMutation.isPending ? 'Logging out…' : 'Log out'}
          </button>
        </div>
      ) : null}
    </div>
  );
}
