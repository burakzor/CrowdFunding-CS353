'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/cn';

import { isActive, PRIMARY_NAV } from './nav-items';

/** Desktop primary nav. Client-only because it highlights the current section from the URL. */
export default function PrimaryNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Primary" className="hidden items-center gap-1 nav:flex">
      {PRIMARY_NAV.map((item) => {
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
