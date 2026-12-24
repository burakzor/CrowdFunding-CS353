'use client';

import { useQuery } from '@tanstack/react-query';

import ProgressBar from '@/components/ui/ProgressBar';
import { exploreCampaigns } from '@/lib/campaigns/api';
import { formatCurrency } from '@/lib/format';
import { queryKeys } from '@/lib/http/query-keys';

/** Live featured campaign progress card at the bottom of the Log in brand panel. */
export default function FeaturedCampaignCard() {
  const { data } = useQuery({
    queryKey: queryKeys.campaigns.explore({ sort: 'MOST_FUNDED', page: 0, size: 1 }),
    queryFn: () => exploreCampaigns({ sort: 'MOST_FUNDED', page: 0, size: 1 }),
  });

  const campaign = data?.items[0];
  if (!campaign) return null;

  const percent =
    campaign.fundingGoal > 0 ? Math.floor((campaign.currentAmount / campaign.fundingGoal) * 100) : campaign.progressPct;
  const days = campaign.daysLeft ?? 0;

  return (
    <div className="flex max-w-90 flex-col gap-3 rounded-2xl border border-surface/14 bg-surface/6 p-4.5">
      <div className="flex justify-between gap-3 text-sm">
        <strong>{campaign.title}</strong>
        <span className="font-bold text-amber" translate="no">{`${percent}%`}</span>
      </div>
      <ProgressBar value={percent} tone="bright" track="dark" label="Funding progress" />
      <span className="text-meta text-ink-muted">
        {`${formatCurrency(campaign.currentAmount)} pledged · ${days} ${days === 1 ? 'day' : 'days'} to go`}
      </span>
    </div>
  );
}
