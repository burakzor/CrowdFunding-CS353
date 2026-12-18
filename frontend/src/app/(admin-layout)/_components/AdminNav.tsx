'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/cn';

import { ADMIN_NAV, isAdminNavActive } from '../_lib/admin-nav';

/** Admin section nav. Client-only because it highlights the current section from the URL. */
export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="hidden items-center gap-1 nav:flex">
      {ADMIN_NAV.map((item) => {
        const active = isAdminNavActive(item.href, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'rounded-lg px-3.5 py-2.5 text-ui whitespace-nowrap no-underline',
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
  );
}
