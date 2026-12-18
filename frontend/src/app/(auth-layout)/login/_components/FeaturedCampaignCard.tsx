import ProgressBar from '@/components/ui/ProgressBar';
import { formatCurrency } from '@/lib/format';
import { findSampleCampaign } from '@/lib/sample-data/campaigns';

import { FEATURED_CAMPAIGN_SLUG } from '../_lib/constants';

/** Funded share shown on the card; floored so a campaign never looks further along than it is. */
function fundedPercent(pledged: number, goal: number) {
  return goal > 0 ? Math.floor((pledged / goal) * 100) : 0;
}

/** Translucent progress card at the bottom of the Log in brand panel. */
export default function FeaturedCampaignCard() {
  const campaign = findSampleCampaign(FEATURED_CAMPAIGN_SLUG);
  if (!campaign) return null;

  const percent = fundedPercent(campaign.pledged, campaign.goal);

  return (
    <div className="flex max-w-90 flex-col gap-3 rounded-2xl border border-surface/14 bg-surface/6 p-4.5">
      <div className="flex justify-between gap-3 text-sm">
        <strong>{campaign.title}</strong>
        <span className="font-bold text-amber" translate="no">{`${percent}%`}</span>
      </div>
      <ProgressBar value={percent} tone="bright" track="dark" label="Funding progress" />
      <span className="text-meta text-ink-muted">
        {`${formatCurrency(campaign.pledged)} pledged · ${campaign.daysLeft} days to go`}
      </span>
    </div>
  );
}
