import { SAMPLE_PAYOUT, SAMPLE_REWARD_TIERS, SAMPLE_SHIPMENT_TOTALS, SAMPLE_SHIPMENTS, SAMPLE_SURVEYS } from '../_lib/sample-data';
import BackerSurveys from './BackerSurveys';
import PayoutTiles from './PayoutTiles';
import ShipmentsPanel from './ShipmentsPanel';

/** Everything a creator does after a campaign is funded: payout, backer surveys, shipments. */
export default function FundedCampaignPanels() {
  return (
    <>
      <PayoutTiles payout={SAMPLE_PAYOUT} />
      <BackerSurveys surveys={SAMPLE_SURVEYS} rewardTiers={SAMPLE_REWARD_TIERS} />
      <ShipmentsPanel shipments={SAMPLE_SHIPMENTS} totals={SAMPLE_SHIPMENT_TOTALS} />
    </>
  );
}
