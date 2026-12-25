'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { useLogout, useMe } from '@/hooks/useAuth';
import { useDismissableMenu } from '@/hooks/useDismissableMenu';
import { initialsFromName } from '@/lib/auth/schemas';
import { cn } from '@/lib/cn';

const ACCOUNT_PATHS: string[] = [routes.myPledges, routes.myCampaigns, routes.profile, routes.startCampaign];

/**
 * Signed-in account avatar menu (or Log in link when signed out).
 * Reads live session via `useMe()` and supports real `POST /api/auth/logout`.
 */
export default function AccountAvatarLink() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: me, isLoading } = useMe();
  const logoutMutation = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);
  const { containerRef, triggerRef } = useDismissableMenu(menuOpen, () => setMenuOpen(false));

  const active = ACCOUNT_PATHS.includes(pathname);

  if (isLoading) {
    return (
      <div
        aria-hidden="true"
        className="size-11 animate-pulse rounded-full bg-subtle"
      />
    );
  }

  if (!me) {
    return (
      <ButtonLink href={routes.login} variant="secondary" size="sm">
        Log in
      </ButtonLink>
    );
  }

  const isAdmin = me.accountType === 'ADMIN';
  const displayName = me.fullName;
  const displayInitials = initialsFromName(me.fullName);

  function handleLogout() {
    setMenuOpen(false);
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.push(routes.login);
      },
    });
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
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
            <span className="truncate text-meta text-slate">{`@${me.userName}`}</span>
          </div>
          {isAdmin ? (
            <Link
              role="menuitem"
              href={routes.adminReview}
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-ink no-underline hover:bg-mist hover:text-primary"
            >
              Admin panel
            </Link>
          ) : (
            <>
              <Link
                role="menuitem"
                href={routes.startCampaign}
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink no-underline hover:bg-mist hover:text-primary"
              >
                Start a campaign
              </Link>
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
            </>
          )}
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
