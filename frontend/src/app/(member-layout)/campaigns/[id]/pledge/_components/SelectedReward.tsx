import Link from 'next/link';

import Eyebrow from '@/components/ui/Eyebrow';
import { formatCurrency, formatShortDate } from '@/lib/format';

import type { Tier } from '../_lib/schemas';
import { availabilityLabel, rewardItemLabel } from '../_lib/utils';

interface SelectedRewardProps {
  /** Loaded for the selected region, so `estimatedDelivery` is that region's date. */
  tier: Tier;
  /** Link back to the campaign's reward list. */
  changeHref: string;
}

/** The chosen reward tier with its items and a "Change" link. */
export default function SelectedReward({ tier, changeHref }: SelectedRewardProps) {
  const availability = availabilityLabel(tier);
  const delivery = tier.estimatedDelivery ? `Est. delivery ${formatShortDate(tier.estimatedDelivery)}` : 'Delivery date set per region';

  return (
    <div className="flex flex-col gap-2 md:gap-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <Eyebrow>Selected reward</Eyebrow>
          <h2 className="m-0 font-display text-lg font-bold md:text-title-sm">
            <span className="md:hidden">{`${tier.title} · ${formatCurrency(tier.minAmount)}+`}</span>
            <span className="hidden md:inline">{tier.title}</span>
          </h2>
          <span className="hidden text-sm text-slate md:inline">
            <span>Minimum pledge </span>
            <strong className="text-ink" translate="no">{formatCurrency(tier.minAmount)}</strong>
            <span>{` · ${availability} · ${delivery}`}</span>
          </span>
        </div>
        <Link href={changeHref} className="py-1.5 text-meta font-semibold no-underline md:py-2 md:text-sm">
          Change
        </Link>
      </div>
      <ul className="m-0 hidden list-none flex-wrap gap-2 p-0 md:flex">
        {tier.items.map((item) => (
          <li key={item.itemId} className="rounded-lg bg-mist px-2.5 py-1.5 text-meta">
            <strong className="text-primary">{`${item.quantity}×`}</strong>
            <span>{` ${rewardItemLabel(item)}`}</span>
          </li>
        ))}
      </ul>
      <span className="text-meta leading-normal text-body md:hidden">
        {tier.items.map((item) => `${item.quantity}× ${rewardItemLabel(item)}`).join(' · ')}
      </span>
      <span className="text-xs text-slate md:hidden">{`${availability} · ${delivery}`}</span>
    </div>
  );
}
