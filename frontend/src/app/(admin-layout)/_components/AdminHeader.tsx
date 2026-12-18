import Link from 'next/link';

import ButtonLink from '@/components/ui/ButtonLink';
import LogoMark from '@/components/ui/LogoMark';
import { routes } from '@/constants/routes';

import { SAMPLE_ADMIN } from '../_lib/admin-viewer';
import AdminMobileMenu from './AdminMobileMenu';
import AdminNav from './AdminNav';

/**
 * Ink header of the admin area: logo with the ADMIN tag, section nav, administrator name, log out.
 * Below the 900px `nav` breakpoint the nav, name and Log out move into `AdminMobileMenu`.
 */
export default function AdminHeader() {
  const adminLabel = `${SAMPLE_ADMIN.name} · ${SAMPLE_ADMIN.role}`;

  return (
    <header className="bg-ink text-surface">
      <div className="mx-auto flex h-17 max-w-page items-center gap-4 px-4 nav:px-6 xl:gap-7">
        <Link
          href={routes.adminReview}
          className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-surface no-underline hover:text-surface"
        >
          <LogoMark />
          <span>Seedline</span>
          <span className="rounded-md bg-amber px-2 py-0.75 font-sans text-xs font-bold tracking-wider text-ink">
            ADMIN
          </span>
        </Link>
        <AdminNav />
        <div className="flex-1" />
        <div className="flex items-center gap-3">
          <span className="hidden text-sm whitespace-nowrap text-ink-muted nav:inline">{adminLabel}</span>
          {/* Wrapped because the button's own `inline-flex` would fight a `hidden` class (cn does not merge). */}
          <div className="hidden nav:block">
            <ButtonLink href={routes.login} variant="outline-dark" className="whitespace-nowrap">
              Log out
            </ButtonLink>
          </div>
          <AdminMobileMenu adminLabel={adminLabel} />
        </div>
      </div>
    </header>
  );
}
