'use client';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Card from '@/components/ui/Card';
import { formatNumber } from '@/lib/format';

import { usePlatformOverview } from '../_lib/hooks/usePlatformAnalytics';
import { formatNullableCurrency, formatNullablePercent } from '../_lib/utils';

/** Platform-wide KPI summary cards (`GET /api/admin/analytics/overview`). */
export default function OverviewMetrics() {
  const { data: overview, isPending, isError, error, refetch } = usePlatformOverview();

  if (isError) {
    return <QueryErrorMessage error={error} subject="the platform overview" onRetry={() => void refetch()} />;
  }
  if (isPending) {
    return (
      <p aria-busy="true" className="m-0 text-sm text-slate">
        Loading the platform overview…
      </p>
    );
  }

  const cards = [
    {
      label: 'Campaign success rate',
      value: formatNullablePercent(overview.successRate),
      caption: `${formatNumber(overview.successfulCampaigns)} of ${formatNumber(overview.endedCampaigns)} ended campaigns`,
      tone: 'text-primary',
    },
    {
      label: 'Average pledge',
      value: formatNullableCurrency(overview.averagePledge),
      caption: `${formatNumber(overview.pledgeCount)} total pledges`,
      tone: 'text-ink',
    },
    {
      label: 'Late-delivery rate',
      value: formatNullablePercent(overview.lateRate),
      caption: `${formatNumber(overview.lateDeliveries)} of ${formatNumber(overview.deliveries)} physical rewards`,
      tone: overview.lateRate !== null && overview.lateRate >= 10 ? 'text-danger' : 'text-amber-text',
    },
    {
      label: 'Completed campaigns',
      value: formatNumber(overview.endedCampaigns),
      caption: 'Successful, failed and suspended',
      tone: 'text-ink',
    },
  ];

  return (
    <section aria-label="Platform overview" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => (
        <Card key={card.label} className="flex flex-col gap-1.5">
          <span className="text-meta font-semibold text-slate">{card.label}</span>
          <strong className={`font-display text-3xl leading-tight font-bold ${card.tone}`} translate="no">
            {card.value}
          </strong>
          <span className="text-meta text-slate">{card.caption}</span>
        </Card>
      ))}
    </section>
  );
}
