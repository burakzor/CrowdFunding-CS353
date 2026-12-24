'use client';

import { useState } from 'react';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';

import { STATUSES_WITH_STATS } from '../_lib/constants';
import { useMyCampaigns } from '../_lib/hooks/useCreatorDashboard';
import CampaignList from './CampaignList';
import CampaignOverview from './CampaignOverview';
import CampaignPerformance from './CampaignPerformance';
import FundedCampaignPanels from './FundedCampaignPanels';

/** Campaign list (GET /api/me/campaigns) on the left, the selected campaign's panels on the right. */
export default function CampaignDashboard() {
  const { data: me } = useMe();
  const { data: campaigns, isPending, isError, error, refetch } = useMyCampaigns();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  if (isError) {
    return <QueryErrorMessage error={error} subject="your campaigns" onRetry={() => void refetch()} />;
  }
  if (isPending) {
    return (
      <p aria-busy="true" className="m-0 text-sm text-slate">
        Loading your campaigns…
      </p>
    );
  }
  if (campaigns.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-card border border-line bg-surface px-6 py-5">
        <p className="m-0 text-sm text-slate">You haven’t created a campaign yet.</p>
        <ButtonLink href={routes.startCampaign}>Start a campaign</ButtonLink>
      </div>
    );
  }

  const selected = campaigns.find((c) => c.campaignId === selectedId) ?? campaigns[0];
  const isOwner = me?.userId === selected.creatorId;

  return (
    <div className="flex flex-wrap items-start gap-6">
      <CampaignList campaigns={campaigns} selectedId={selected.campaignId} onSelect={(id) => setSelectedId(id)} />
      <div className="flex min-w-0 grow-999 basis-160 flex-col gap-5">
        <CampaignOverview campaign={selected} />
        {isOwner && STATUSES_WITH_STATS.includes(selected.status) ? (
          <CampaignPerformance key={`stats-${selected.campaignId}`} campaignId={selected.campaignId} />
        ) : null}
        {selected.status === 'SUCCESSFUL' ? (
          <FundedCampaignPanels
            key={`funded-${selected.campaignId}`}
            campaignId={selected.campaignId}
            isOwner={isOwner}
          />
        ) : null}
      </div>
    </div>
  );
}
