'use client';

import Link from 'next/link';
import { useState } from 'react';

import { routes } from '@/constants/routes';

import { PUBLIC_NAV, type PublicNavItem } from '../_lib/constants';

const MENU_LINKS: PublicNavItem[] = [...PUBLIC_NAV, { label: 'Log in', href: routes.login }];

/** Hamburger menu of the signed-out header, shown below the `nav` breakpoint (900px). */
export default function PublicMobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative nav:hidden">
      <button
        type="button"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="public-mobile-menu"
        onClick={() => setOpen((o) => !o)}
        className="flex size-11 cursor-pointer items-center justify-center rounded-field border border-line bg-surface"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="text-ink">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>
      {open ? (
        <nav
          id="public-mobile-menu"
          aria-label="Menu"
          className="absolute top-13 right-0 z-20 flex w-60 flex-col gap-1 rounded-tile border border-line bg-surface p-2 shadow-card-hover"
        >
          {MENU_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3.5 py-2.5 text-ui font-medium text-ink no-underline hover:bg-subtle hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
