import Link from 'next/link';

import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { cn } from '@/lib/cn';
import { daysLeftLabel, formatCurrencyCents, isUrgent } from '@/lib/format';
import { findSampleCampaign } from '@/lib/sample-data/campaigns';

import type { WalletHold } from '../_lib/types';
import { totalHeld } from '../_lib/utils';

interface ActiveHoldsProps {
  holds: WalletHold[];
}

/** Pledges currently holding wallet money, with each campaign's deadline (amber when urgent). */
export default function ActiveHolds({ holds }: ActiveHoldsProps) {
  return (
    <Card as="section" className="flex min-w-0 flex-col gap-3.5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="m-0 font-display text-xl font-bold">Active holds</h2>
        <span className="text-sm text-slate" translate="no">
          {formatCurrencyCents(totalHeld(holds))}
        </span>
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {holds.map((hold) => {
          const campaign = findSampleCampaign(hold.campaignSlug);
          if (!campaign) return null;
          return (
            <li key={hold.campaignSlug} className="flex items-center justify-between gap-3 border-t border-line py-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <Link
                  href={routes.campaign(campaign.slug)}
                  className="text-ui font-semibold text-ink no-underline hover:text-primary"
                >
                  {campaign.title}
                </Link>
                <span className={cn('text-meta', isUrgent(campaign.daysLeft) ? 'text-amber-text' : 'text-slate')}>
                  {`Ends ${hold.endsOn} · ${daysLeftLabel(campaign.daysLeft)}`}
                </span>
              </div>
              <strong className="text-ui" translate="no">
                {formatCurrencyCents(hold.amount)}
              </strong>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
