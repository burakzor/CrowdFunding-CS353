'use client';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import { useCampaignTiers } from '@/hooks/useCampaignResources';

import { useCampaignAnalytics } from '../_lib/hooks/useCreatorDashboard';
import BackerSurveys from './BackerSurveys';
import PayoutTiles from './PayoutTiles';
import ShipmentsPanel from './ShipmentsPanel';

interface FundedCampaignPanelsProps {
  campaignId: number;
  isOwner?: boolean;
}

/** Everything a creator does after a campaign is funded: payout, backer surveys, shipments. */
export default function FundedCampaignPanels({ campaignId, isOwner = true }: FundedCampaignPanelsProps) {
  // Shares the analytics query with CampaignPerformance; analytics is owner-only.
  const { data: analytics } = useCampaignAnalytics(campaignId, isOwner);

  // Every team member can send surveys, so the tiers come from the public endpoint instead.
  const tiers = useCampaignTiers(campaignId);

  return (
    <>
      {isOwner && analytics?.payout ? <PayoutTiles payout={analytics.payout} backers={analytics.backerCount} /> : null}
      {tiers.isError ? (
        <QueryErrorMessage
          key="tiers-error"
          error={tiers.error}
          subject="the reward tiers"
          onRetry={() => void tiers.refetch()}
        />
      ) : null}
      <BackerSurveys campaignId={campaignId} tiers={tiers.data ?? []} />
      <ShipmentsPanel campaignId={campaignId} />
    </>
  );
}
