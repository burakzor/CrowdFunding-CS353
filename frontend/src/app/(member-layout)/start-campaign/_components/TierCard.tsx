import { formatCurrency } from '@/lib/format';

import type { DraftRewardTier } from '../_lib/types';

import TierItemsTable from './TierItemsTable';

interface TierCardProps {
  tier: DraftRewardTier;
}

function limitLabel(limit: number | null) {
  return limit === null ? 'Unlimited' : `${limit} available`;
}

/** One reward tier: title, minimum pledge, availability, items table and a shipping note. */
export default function TierCard({ tier }: TierCardProps) {
  return (
    <div className="flex flex-col gap-3 rounded-tile border border-line p-4">
      <div className="flex flex-wrap justify-between gap-2">
        <strong className="text-base">{`Tier ${tier.number} · ${tier.title}`}</strong>
        <span className="text-sm text-body">
          <span>Min. </span>
          <strong translate="no">{formatCurrency(tier.minPledge)}</strong>
          <span>{` · ${limitLabel(tier.limit)}`}</span>
        </span>
      </div>
      <TierItemsTable items={tier.items} />
      <span className="text-meta text-slate">{tier.note}</span>
    </div>
  );
}
