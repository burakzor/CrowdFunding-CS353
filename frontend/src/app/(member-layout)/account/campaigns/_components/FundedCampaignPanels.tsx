'use client';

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

  return (
    <>
      {isOwner && analytics?.payout ? <PayoutTiles payout={analytics.payout} backers={analytics.backerCount} /> : null}
      <BackerSurveys campaignId={campaignId} tiers={analytics?.tiers ?? []} />
      <ShipmentsPanel campaignId={campaignId} />
    </>
  );
}
