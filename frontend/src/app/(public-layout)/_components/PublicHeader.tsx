import Link from 'next/link';

import ButtonLink from '@/components/ui/ButtonLink';
import LogoMark from '@/components/ui/LogoMark';
import { routes } from '@/constants/routes';

import { PUBLIC_NAV } from '../_lib/constants';
import PublicMobileMenu from './PublicMobileMenu';

/** White signed-out header: logo, primary links, Log in / Sign up, and a menu button below 900px. */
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
        <div className="flex items-center gap-2">
          <Link
            href={routes.login}
            className="hidden rounded-field px-4 py-2.5 text-ui font-medium text-ink no-underline hover:bg-subtle hover:text-ink nav:inline-flex"
          >
            Log in
          </Link>
          <ButtonLink href={routes.register} className="px-4.5 text-ui">
            Sign up
          </ButtonLink>
          <PublicMobileMenu />
        </div>
      </div>
    </header>
  );
}
