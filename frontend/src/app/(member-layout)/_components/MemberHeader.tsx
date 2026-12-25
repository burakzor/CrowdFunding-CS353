import Link from 'next/link';

import LogoMark from '@/components/ui/LogoMark';
import { routes } from '@/constants/routes';

import AccountAvatarLink from './AccountAvatarLink';
import NotificationsLink from './NotificationsLink';
import PrimaryNav from './PrimaryNav';
import WalletLink from './WalletLink';

/**
 * White app header: logo, primary nav, wallet balance, notifications and account menu / Log in.
 * Below the 900px `nav` breakpoint the primary nav collapses into `MobileTabBar` while the
 * account menu and Log in action remain reachable in the header.
 */
export default function MemberHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex h-17 max-w-page items-center gap-3 px-4 nav:gap-7 nav:px-6">
        <Link
          href={routes.home}
          className="flex items-center gap-2.5 font-display text-xl font-bold tracking-tight text-ink no-underline hover:text-ink"
        >
          <LogoMark />
          <span>Seedline</span>
        </Link>
        <PrimaryNav />
        <div className="flex-1" />
        <div className="flex items-center gap-2.5">
          <WalletLink />
          <NotificationsLink />
          <AccountAvatarLink />
        </div>
      </div>
    </header>
  );
}
