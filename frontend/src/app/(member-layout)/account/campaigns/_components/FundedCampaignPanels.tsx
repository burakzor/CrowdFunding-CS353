'use client';

import { useCampaignAnalytics } from '../_lib/hooks/useCreatorDashboard';
import BackerSurveys from './BackerSurveys';
import PayoutTiles from './PayoutTiles';
import ShipmentsPanel from './ShipmentsPanel';

interface FundedCampaignPanelsProps {
  campaignId: number;
}

/** Everything a creator does after a campaign is funded: payout, backer surveys, shipments. */
export default function FundedCampaignPanels({ campaignId }: FundedCampaignPanelsProps) {
  // Shares the analytics query with CampaignPerformance; it carries the payout and the tier list.
  const { data: analytics } = useCampaignAnalytics(campaignId);

  return (
    <>
      {analytics?.payout ? <PayoutTiles payout={analytics.payout} backers={analytics.backerCount} /> : null}
      <BackerSurveys campaignId={campaignId} tiers={analytics?.tiers ?? []} />
      <ShipmentsPanel campaignId={campaignId} />
    </>
  );
}
