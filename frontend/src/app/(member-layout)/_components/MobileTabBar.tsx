'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { cn } from '@/lib/cn';

import { isActive, type NavItem, OWN_PHONE_CHROME } from './nav-items';

type TabIcon = 'explore' | 'following' | 'wallet' | 'account' | 'admin';

interface Tab extends NavItem {
  icon: TabIcon;
}

const MEMBER_TABS: Tab[] = [
  { label: 'Explore', href: routes.explore, matches: ['/explore', '/campaigns', '/creators'], icon: 'explore' },
  { label: 'Following', href: routes.following, matches: ['/following'], icon: 'following' },
  { label: 'Wallet', href: routes.wallet, matches: [routes.wallet], icon: 'wallet' },
  {
    label: 'Account',
    href: routes.myPledges,
    matches: [routes.myPledges, routes.myCampaigns, routes.profile, '/start-campaign', '/notifications'],
    icon: 'account',
  },
];

const ADMIN_TABS: Tab[] = [
  MEMBER_TABS[0],
  { label: 'Admin panel', href: routes.adminReview, matches: ['/admin'], icon: 'admin' },
];

const ICON_PATHS: Record<TabIcon, string[]> = {
  explore: ['M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Z', 'm20 20-3.5-3.5'],
  following: ['M9 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z', 'M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6', 'M16 4.8a3.3 3.3 0 0 1 0 6.4', 'M18.5 14.5c1.9.8 3 2.7 3 5.5'],
  wallet: ['M3 7a2 2 0 0 1 2-2h13v4', 'M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7', 'M16.5 13.5h.01'],
  account: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z', 'M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5'],
  admin: ['M12 3l7 3v5c0 4.5-3 8.2-7 9.5-4-1.3-7-5-7-9.5V6l7-3Z', 'm9 12 2 2 4-4'],
};

/** Phone and tablet navigation (below the 900px `nav` breakpoint). */
export default function MobileTabBar() {
  const pathname = usePathname();
  const { data: me } = useMe();
  if (OWN_PHONE_CHROME.test(pathname)) return null;

  const isAdmin = me?.accountType === 'ADMIN';
  const tabs = isAdmin ? ADMIN_TABS : MEMBER_TABS;

  return (
    <>
      {/* In-flow spacer so the fixed bar never covers the end of the page. */}
      <div aria-hidden="true" className="h-16 nav:hidden" />
      <nav
        aria-label="Main"
        className={cn(
          'fixed inset-x-0 bottom-0 z-30 grid border-t border-line bg-surface nav:hidden',
          isAdmin ? 'grid-cols-2' : 'grid-cols-4',
        )}
      >
        {tabs.map((tab) => {
          const active = isActive(tab, pathname);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex h-16 flex-col items-center justify-center gap-1 text-xs no-underline',
                active ? 'font-semibold text-primary hover:text-primary' : 'font-medium text-slate hover:text-ink',
              )}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                {ICON_PATHS[tab.icon].map((d) => (
                  <path key={d} d={d} />
                ))}
              </svg>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
