import Link from 'next/link';

import { routes } from '@/constants/routes';
import { cn } from '@/lib/cn';

type AccountSection = 'pledges' | 'campaigns' | 'wallet' | 'following' | 'profile';

interface AccountTabsProps {
  current: AccountSection;
}

const TABS: { id: AccountSection; label: string; href: string }[] = [
  { id: 'pledges', label: 'My pledges', href: routes.myPledges },
  { id: 'campaigns', label: 'My campaigns', href: routes.myCampaigns },
  { id: 'wallet', label: 'Wallet', href: routes.wallet },
  { id: 'following', label: 'Following', href: routes.following },
  { id: 'profile', label: 'Profile & invites', href: routes.profile },
];

/** Underlined tab row shared by the account pages (My pledges, My campaigns, Wallet). */
export default function AccountTabs({ current }: AccountTabsProps) {
  return (
    <nav aria-label="Account" className="flex gap-6 overflow-x-auto border-b border-line">
      {TABS.map((tab) => {
        const active = tab.id === current;
        return (
          <Link
            key={tab.id}
            href={tab.href}
            aria-current={active ? 'page' : undefined}
            className={cn(
              'border-b-2 px-1 py-3 text-ui whitespace-nowrap no-underline',
              active
                ? 'border-primary font-semibold text-ink hover:text-ink'
                : 'border-transparent font-medium text-slate hover:text-primary',
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
