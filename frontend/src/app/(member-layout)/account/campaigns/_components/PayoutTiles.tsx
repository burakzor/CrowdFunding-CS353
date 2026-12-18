import { formatCurrencyCents, formatNumber } from '@/lib/format';

import type { CampaignPayout } from '../_lib/types';
import PayoutTile from './PayoutTile';

interface PayoutTilesProps {
  payout: CampaignPayout;
}

export default function PayoutTiles({ payout }: PayoutTilesProps) {
  return (
    <section aria-label="Payout" className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
      <PayoutTile
        label="Pledges collected"
        value={formatCurrencyCents(payout.collected)}
        caption={`${formatNumber(payout.backers)} backers`}
      />
      <PayoutTile
        label={`Platform fee (${payout.feePercent}%)`}
        value={`−${formatCurrencyCents(payout.fee)}`}
        caption="Kept by Seedline"
        tone="fee"
      />
      <PayoutTile
        label="Paid to your wallet"
        value={formatCurrencyCents(payout.paid)}
        caption={`Payout on ${payout.paidOn}`}
        tone="dark"
      />
    </section>
  );
}
