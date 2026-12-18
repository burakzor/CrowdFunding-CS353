import Link from 'next/link';

import LogoMark from '@/components/ui/LogoMark';
import { routes } from '@/constants/routes';
import { formatCurrency, formatCurrencyCents } from '@/lib/format';
import { SAMPLE_VIEWER } from '@/lib/sample-data/viewer';

import AccountAvatarLink from './AccountAvatarLink';
import NotificationsLink from './NotificationsLink';
import PrimaryNav from './PrimaryNav';
import WalletLink from './WalletLink';

/**
 * White app header: logo, primary nav, wallet balance, notifications and account avatar.
 * Below the 900px `nav` breakpoint the nav and avatar move to the bottom `MobileTabBar`.
 */
export default function MemberHeader() {
  const viewer = SAMPLE_VIEWER;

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
          <WalletLink
            balance={formatCurrencyCents(viewer.walletBalance)}
            shortBalance={formatCurrency(viewer.walletBalance)}
          />
          <NotificationsLink unread={viewer.unreadNotifications} />
          <AccountAvatarLink name={viewer.name} initials={viewer.initials} />
        </div>
      </div>
    </header>
  );
}
