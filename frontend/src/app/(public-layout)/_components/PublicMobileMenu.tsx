'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { routes } from '@/constants/routes';
import { useLogout, useMe } from '@/hooks/useAuth';
import { useDismissableMenu } from '@/hooks/useDismissableMenu';

import { PUBLIC_NAV, type PublicNavItem } from '../_lib/constants';

const SIGNED_OUT_LINKS: PublicNavItem[] = [...PUBLIC_NAV, { label: 'Log in', href: routes.login }];

const MEMBER_LINKS: PublicNavItem[] = [
  { label: 'Explore', href: routes.explore },
  { label: 'Start a campaign', href: routes.startCampaign },
  { label: 'My pledges', href: routes.myPledges },
  { label: 'My campaigns', href: routes.myCampaigns },
  { label: 'Profile', href: routes.profile },
];

const ADMIN_LINKS: PublicNavItem[] = [
  { label: 'Explore', href: routes.explore },
  { label: 'Admin panel', href: routes.adminReview },
];

/** Hamburger menu of the public header, shown below the `nav` breakpoint (900px). */
export default function PublicMobileMenu() {
  const router = useRouter();
  const { data: me } = useMe();
  const logoutMutation = useLogout();
  const [open, setOpen] = useState(false);
  const { containerRef, triggerRef } = useDismissableMenu(open, () => setOpen(false));

  const links = me?.accountType === 'ADMIN' ? ADMIN_LINKS : me ? MEMBER_LINKS : SIGNED_OUT_LINKS;

  function handleLogout() {
    setOpen(false);
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        router.push(routes.login);
      },
    });
  }

  return (
    <div ref={containerRef} className="relative nav:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="public-mobile-menu"
        onClick={() => setOpen((o) => !o)}
        className="flex size-11 cursor-pointer items-center justify-center rounded-field border border-line bg-surface"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="text-ink">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open ? (
        <nav
          id="public-mobile-menu"
          aria-label="Menu"
          className="absolute top-13 right-0 z-20 flex w-60 flex-col gap-1 rounded-tile border border-line bg-surface p-2 shadow-card-hover"
        >
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3.5 py-2.5 text-ui font-medium text-ink no-underline hover:bg-subtle hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
          {me ? (
            <button
              type="button"
              disabled={logoutMutation.isPending}
              onClick={handleLogout}
              className="mt-1 cursor-pointer rounded-lg border-0 border-t border-line bg-transparent px-3.5 pt-2.5 pb-2 text-left text-ui font-semibold text-danger hover:bg-danger-tint"
            >
              {logoutMutation.isPending ? 'Logging out…' : 'Log out'}
            </button>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
