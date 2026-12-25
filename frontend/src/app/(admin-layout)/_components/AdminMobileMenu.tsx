'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import { routes } from '@/constants/routes';
import { useDismissableMenu } from '@/hooks/useDismissableMenu';
import { cn } from '@/lib/cn';

import { ADMIN_NAV, isAdminNavActive } from '../_lib/admin-nav';

interface AdminMobileMenuProps {
  adminLabel: string;
  signedIn: boolean;
  onLogout: () => void;
}

/**
 * Menu button of the admin header below the `nav` breakpoint (900px), where the
 * section links, administrator name and Log out are hidden from the bar.
 */
export default function AdminMobileMenu({ adminLabel, signedIn, onLogout }: AdminMobileMenuProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { containerRef, triggerRef } = useDismissableMenu(open, () => setOpen(false));

  return (
    <div ref={containerRef} className="relative nav:hidden">
      <button
        ref={triggerRef}
        type="button"
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
        aria-controls="admin-mobile-menu"
        onClick={() => setOpen((o) => !o)}
        className="flex size-11 cursor-pointer items-center justify-center rounded-field border border-ink-line bg-transparent text-surface"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
        </svg>
      </button>
      {open ? (
        <div
          id="admin-mobile-menu"
          className="absolute top-13 right-0 z-20 flex w-64 flex-col gap-1 rounded-tile border border-ink-line bg-ink p-2 shadow-card-hover"
        >
          <nav aria-label="Admin" className="flex flex-col gap-1">
            {ADMIN_NAV.map((item) => {
              const active = isAdminNavActive(item.href, pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'rounded-lg px-3.5 py-3 text-ui no-underline',
                    active
                      ? 'bg-ink-raised font-semibold text-surface hover:text-surface'
                      : 'font-medium text-ink-muted hover:bg-ink-raised hover:text-surface',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-1 flex flex-col gap-2 border-t border-ink-line px-3.5 pt-3 pb-1.5">
            <span className="text-sm text-ink-muted">{adminLabel}</span>
            {signedIn ? (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onLogout();
                }}
                className="cursor-pointer border-0 bg-transparent p-0 text-left text-ui font-semibold text-surface hover:text-amber"
              >
                Log out
              </button>
            ) : (
              <Link
                href={routes.login}
                onClick={() => setOpen(false)}
                className="text-ui font-semibold text-surface no-underline hover:text-amber"
              >
                Log in
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
