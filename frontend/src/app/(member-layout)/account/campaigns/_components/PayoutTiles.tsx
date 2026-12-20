import { formatCurrencyCents, formatDate, formatNumber } from '@/lib/format';

import type { CampaignPayout } from '../_lib/schemas';
import PayoutTile from './PayoutTile';

interface PayoutTilesProps {
  payout: CampaignPayout;
  backers: number;
}

export default function PayoutTiles({ payout, backers }: PayoutTilesProps) {
  const feePercent = payout.gross > 0 ? Math.round((payout.platformFee / payout.gross) * 1000) / 10 : 0;

  return (
    <section aria-label="Payout" className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
      <PayoutTile
        label="Pledges collected"
        value={formatCurrencyCents(payout.gross)}
        caption={`${formatNumber(backers)} backers`}
      />
      <PayoutTile
        label={`Platform fee (${feePercent}%)`}
        value={`−${formatCurrencyCents(payout.platformFee)}`}
        caption="Kept by Seedline"
        tone="fee"
      />
      <PayoutTile
        label="Paid to your wallet"
        value={formatCurrencyCents(payout.net)}
        caption={payout.paidAt ? `Payout on ${formatDate(payout.paidAt)}` : 'Payout pending'}
        tone="dark"
      />
    </section>
  );
}
