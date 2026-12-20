'use client';

import Link from 'next/link';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';
import { routes } from '@/constants/routes';
import { formatCurrencyCents, formatNumber } from '@/lib/format';

import { useReferralAnalytics } from '../_lib/hooks/useCreatorDashboard';

/** Credit earned by sharing referral links (GET /api/analytics/referrals): paid when a referred campaign is funded. */
export default function ReferralCreditCard() {
  const { data, isPending, isError, error, refetch } = useReferralAnalytics();

  return (
    <Card as="section" aria-labelledby="referrals-h" aria-busy={isPending} className="flex flex-col gap-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2.5">
        <h2 id="referrals-h" className="m-0 font-display text-xl font-bold">
          Referral credit
        </h2>
        <span className="text-meta text-slate">Share a campaign’s link; you earn credit when it is funded.</span>
      </div>
      {isError ? (
        <QueryErrorMessage key="error" error={error} subject="your referral credit" onRetry={() => void refetch()} />
      ) : null}
      {isPending ? (
        <p key="loading" className="m-0 text-sm text-slate">
          Loading…
        </p>
      ) : null}
      {data ? (
        <dl key="totals" className="m-0 grid grid-cols-3 gap-4">
          <div className="flex flex-col gap-0.5">
            <dt className="text-meta text-slate">Referred pledges</dt>
            <dd className="m-0 font-display text-2xl font-bold">{formatNumber(data.referredPledges)}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-meta text-slate">Earned</dt>
            <dd className="m-0 font-display text-2xl font-bold text-primary" translate="no">
              {formatCurrencyCents(data.earnedCredit)}
            </dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-meta text-slate">Pending</dt>
            <dd className="m-0 font-display text-2xl font-bold text-amber-text" translate="no">
              {formatCurrencyCents(data.pendingCredit)}
            </dd>
          </div>
        </dl>
      ) : null}
      {data && data.campaigns.length > 0 ? (
        <div key="table" className="overflow-x-auto">
          <Table className="min-w-130">
            <thead>
              <tr>
                <TableHeaderCell>Campaign</TableHeaderCell>
                <TableHeaderCell>Pledges</TableHeaderCell>
                <TableHeaderCell>Earned</TableHeaderCell>
                <TableHeaderCell>Pending</TableHeaderCell>
              </tr>
            </thead>
            <tbody>
              {data.campaigns.map((row) => (
                <tr key={row.campaignId}>
                  <TableCell className="font-semibold">
                    <Link href={routes.campaign(row.campaignId)} className="text-ink no-underline hover:text-primary">
                      {row.campaignTitle}
                    </Link>
                  </TableCell>
                  <TableCell>{formatNumber(row.referredPledges)}</TableCell>
                  <TableCell>
                    <span translate="no">{formatCurrencyCents(row.earnedCredit)}</span>
                  </TableCell>
                  <TableCell>
                    <span translate="no">{formatCurrencyCents(row.pendingCredit)}</span>
                  </TableCell>
                </tr>
              ))}
            </tbody>
          </Table>
        </div>
      ) : null}
    </Card>
  );
}
