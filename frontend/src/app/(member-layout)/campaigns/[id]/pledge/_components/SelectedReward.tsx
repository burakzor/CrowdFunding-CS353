import Link from 'next/link';

import Eyebrow from '@/components/ui/Eyebrow';
import type { RewardTier } from '@/app/(member-layout)/campaigns/_lib/types';
import { formatCurrency } from '@/lib/format';

import { availabilityLabel, rewardItemLabel } from '../_lib/utils';

interface SelectedRewardProps {
  tier: RewardTier;
  /** Link back to the campaign's reward list. */
  changeHref: string;
}

/** The chosen reward tier with its items and a "Change" link. */
export default function SelectedReward({ tier, changeHref }: SelectedRewardProps) {
  const availability = availabilityLabel(tier);
  const delivery = `Est. delivery ${tier.estimatedDelivery}`;

  return (
    <div className="flex flex-col gap-2 md:gap-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <Eyebrow>Selected reward</Eyebrow>
          <h2 className="m-0 font-display text-lg font-bold md:text-title-sm">
            <span className="md:hidden">{`${tier.name} · ${formatCurrency(tier.minPledge)}+`}</span>
            <span className="hidden md:inline">{tier.name}</span>
          </h2>
          <span className="hidden text-sm text-slate md:inline">
            <span>Minimum pledge </span>
            <strong className="text-ink" translate="no">{formatCurrency(tier.minPledge)}</strong>
            <span>{` · ${availability} · ${delivery}`}</span>
          </span>
        </div>
        <Link href={changeHref} className="py-1.5 text-meta font-semibold no-underline md:py-2 md:text-sm">
          Change
        </Link>
      </div>
      <ul className="m-0 hidden list-none flex-wrap gap-2 p-0 md:flex">
        {tier.items.map((item) => (
          <li key={item.name} className="rounded-lg bg-mist px-2.5 py-1.5 text-meta">
            <strong className="text-primary">{`${item.qty}×`}</strong>
            <span>{` ${rewardItemLabel(item)}`}</span>
          </li>
        ))}
      </ul>
      <span className="text-meta leading-normal text-body md:hidden">
        {tier.items.map((item) => `${item.qty}× ${rewardItemLabel(item)}`).join(' · ')}
      </span>
      <span className="text-xs text-slate md:hidden">{`${availability} · ${delivery}`}</span>
    </div>
  );
}
