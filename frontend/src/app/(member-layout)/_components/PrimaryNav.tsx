'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { cn } from '@/lib/cn';

import { isActive, type NavItem, PRIMARY_NAV } from './nav-items';

const ADMIN_PRIMARY_NAV: NavItem[] = [
  PRIMARY_NAV[0],
  { label: 'Admin panel', href: routes.adminReview, matches: ['/admin'] },
];

/** Desktop primary nav. Client-only because it highlights the current section and adapts to admin sessions. */
export default function PrimaryNav() {
  const pathname = usePathname();
  const { data: me } = useMe();
  const items = me?.accountType === 'ADMIN' ? ADMIN_PRIMARY_NAV : PRIMARY_NAV;

  return (
    <nav aria-label="Primary" className="hidden items-center gap-1 nav:flex">
      {items.map((item) => {
        const active = isActive(item, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'rounded-lg px-3.5 py-2.5 text-ui no-underline',
              active
                ? 'bg-primary-tint font-semibold text-primary hover:text-primary'
                : 'font-medium text-ink hover:bg-subtle hover:text-ink',
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
