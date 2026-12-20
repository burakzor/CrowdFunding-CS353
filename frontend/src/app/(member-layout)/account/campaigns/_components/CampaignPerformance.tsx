'use client';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';
import { formatCurrency, formatCurrencyCents, formatNumber } from '@/lib/format';

import { useCampaignAnalytics } from '../_lib/hooks/useCreatorDashboard';

interface CampaignPerformanceProps {
  campaignId: number;
}

/** Pledges, backers, referrals and per-tier totals (GET /api/analytics/campaigns/{id}). */
export default function CampaignPerformance({ campaignId }: CampaignPerformanceProps) {
  const { data, isPending, isError, error, refetch } = useCampaignAnalytics(campaignId);

  if (isError) {
    return <QueryErrorMessage error={error} subject="this campaign’s numbers" onRetry={() => void refetch()} />;
  }
  if (isPending) {
    return (
      <p aria-busy="true" className="m-0 text-sm text-slate">
        Loading campaign numbers…
      </p>
    );
  }

  const stats = [
    { label: 'Raised', value: formatCurrency(data.currentAmount), caption: `${data.progressPct}% of ${formatCurrency(data.fundingGoal)}` },
    { label: 'Backers', value: formatNumber(data.backerCount), caption: 'Held and collected pledges' },
    {
      label: 'Average pledge',
      value: data.averagePledge === null ? '—' : formatCurrencyCents(data.averagePledge),
      caption: 'Per backer',
    },
    {
      label: 'Through referrals',
      value: formatNumber(data.referredPledges),
      caption: `${formatCurrency(data.referredAmount)} pledged`,
    },
  ];

  return (
    <Card as="section" padding="none" aria-labelledby={`perf-${campaignId}`} className="flex flex-col gap-4 px-6 py-5.5">
      <h2 id={`perf-${campaignId}`} className="m-0 font-display text-xl font-bold">
        Performance
      </h2>
      <dl className="m-0 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col gap-0.5">
            <dt className="text-meta text-slate">{stat.label}</dt>
            <dd className="m-0 font-display text-2xl font-bold" translate="no">
              {stat.value}
            </dd>
            <dd className="m-0 text-meta text-slate">{stat.caption}</dd>
          </div>
        ))}
      </dl>
      {data.tiers.length > 0 ? (
        <div className="overflow-x-auto">
          <Table className="min-w-110">
            <thead>
              <tr>
                <TableHeaderCell>Reward tier</TableHeaderCell>
                <TableHeaderCell>Backers</TableHeaderCell>
                <TableHeaderCell>Pledged</TableHeaderCell>
              </tr>
            </thead>
            <tbody>
              {data.tiers.map((tier) => (
                <tr key={tier.tierNo}>
                  <TableCell className="font-semibold">{tier.title}</TableCell>
                  <TableCell>{formatNumber(tier.backerCount)}</TableCell>
                  <TableCell>
                    <span translate="no">{formatCurrency(tier.amount)}</span>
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
