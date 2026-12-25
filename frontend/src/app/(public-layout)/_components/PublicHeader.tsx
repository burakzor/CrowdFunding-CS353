import Link from 'next/link';

import LogoMark from '@/components/ui/LogoMark';
import { routes } from '@/constants/routes';

import { PUBLIC_NAV } from '../_lib/constants';
import PublicHeaderActions from './PublicHeaderActions';

/** White public home header: logo, primary links, session-aware actions, and a menu button below 900px. */
export default function PublicHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-17 max-w-page items-center gap-7 px-6">
        <Link
          href={routes.home}
          className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-ink no-underline hover:text-ink"
        >
          <LogoMark />
          <span>Seedline</span>
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 nav:flex">
          {PUBLIC_NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-lg px-3.5 py-2.5 text-ui font-medium text-ink no-underline hover:bg-subtle hover:text-ink"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="flex-1" />
        <PublicHeaderActions />
      </div>
    </header>
  );
}
