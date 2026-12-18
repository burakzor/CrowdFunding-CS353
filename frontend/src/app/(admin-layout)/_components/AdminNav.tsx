'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { routes } from '@/constants/routes';
import { cn } from '@/lib/cn';

const ADMIN_NAV = [
  { label: 'Campaign review', href: routes.adminReview },
  { label: 'Delivery reports', href: routes.adminReports },
  { label: 'Users & categories', href: routes.adminUsers },
];

function isActive(href: string, pathname: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Admin section nav. Client-only because it highlights the current section from the URL. */
export default function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="hidden items-center gap-1 nav:flex">
      {ADMIN_NAV.map((item) => {
        const active = isActive(item.href, pathname);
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
