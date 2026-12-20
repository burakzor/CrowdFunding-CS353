'use client';

import Link from 'next/link';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { cn } from '@/lib/cn';
import { daysLeftLabel, formatCurrencyCents, formatShortDate, isUrgent } from '@/lib/format';

import { useWalletHolds } from '../_lib/hooks/useWalletHolds';

/** Pledges currently holding wallet money, with each campaign's deadline (amber when urgent). */
export default function ActiveHolds() {
  const { data: holds, isPending, isError, error, refetch } = useWalletHolds();
  const total = holds?.reduce((sum, hold) => sum + hold.amount, 0) ?? 0;

  return (
    <Card as="section" aria-busy={isPending} className="flex min-w-0 flex-col gap-3.5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="m-0 font-display text-xl font-bold">Active holds</h2>
        {holds ? (
          <span className="text-sm text-slate" translate="no">
            {formatCurrencyCents(total)}
          </span>
        ) : null}
      </div>
      {isError ? (
        <QueryErrorMessage key="error" error={error} subject="your holds" onRetry={() => void refetch()} />
      ) : null}
      {isPending ? (
        <p key="loading" className="m-0 text-sm text-slate">
          Loading holds…
        </p>
      ) : null}
      {holds && holds.length === 0 ? (
        <p key="empty" className="m-0 text-sm text-slate">
          No money is held right now. Pledges hold their amount until the campaign’s deadline.
        </p>
      ) : null}
      {holds && holds.length > 0 ? (
        <ul key="list" className="m-0 flex list-none flex-col p-0">
          {holds.map((hold) => (
            <li key={hold.campaignId} className="flex items-center justify-between gap-3 border-t border-line py-3">
              <div className="flex min-w-0 flex-col gap-0.5">
                <Link
                  href={routes.campaign(hold.campaignId)}
                  className="text-ui font-semibold text-ink no-underline hover:text-primary"
                >
                  {hold.campaignTitle}
                </Link>
                <span className={cn('text-meta', isUrgent(hold.daysLeft) ? 'text-amber-text' : 'text-slate')}>
                  {`Ends ${formatShortDate(hold.deadline)} · ${daysLeftLabel(hold.daysLeft)}`}
                </span>
              </div>
              <strong className="text-ui" translate="no">
                {formatCurrencyCents(hold.amount)}
              </strong>
            </li>
          ))}
        </ul>
      ) : null}
    </Card>
  );
}
