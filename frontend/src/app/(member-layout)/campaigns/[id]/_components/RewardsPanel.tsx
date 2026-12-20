'use client';

import { useState } from 'react';

import type { Region, RegionCode, RewardTier } from '../../_lib/types';
import { describeRewardTier, findRegion } from '../_lib/utils';
import RewardTierCard from './RewardTierCard';

interface RewardsPanelProps {
  campaignId: number;
  tiers: RewardTier[];
  regions: Region[];
}

/** "Choose your reward": the shipping-region picker recomputes each tier's shipping, availability and badge. */
export default function RewardsPanel({ campaignId, tiers, regions }: RewardsPanelProps) {
  const [regionCode, setRegionCode] = useState<RegionCode>(regions[0].code);
  const region = findRegion(regions, regionCode);

  return (
    <section
      id="rewards"
      aria-label="Reward tiers"
      className="order-first flex shrink grow basis-95 scroll-mt-20 flex-col gap-3 md:order-none md:gap-4"
    >
      {/* Phones: "Rewards" with an inline "Ship to" select; from md: the Ink "Choose your reward" block. */}
      <div className="flex items-center justify-between gap-2.5 md:flex-col md:items-stretch md:gap-3 md:rounded-2xl md:bg-ink md:p-4.5 md:text-surface">
        <h2 className="m-0 font-display text-xl font-bold md:text-title-sm">
          <span className="md:hidden">Rewards</span>
          <span className="hidden md:inline">Choose your reward</span>
        </h2>
        <label className="flex items-center gap-1.5 text-meta text-slate md:flex-col md:items-stretch md:gap-3 md:text-sm md:text-ink-muted">
          <span className="md:hidden">Ship to</span>
          <span className="hidden md:inline">Shipping costs shown for</span>
          <select
            value={regionCode}
            onChange={(event) => setRegionCode(event.target.value as RegionCode)}
            className="h-10 rounded-field border border-line-strong bg-surface px-2 text-meta font-semibold text-ink focus:outline-2 focus:outline-offset-2 focus:outline-primary md:h-11.5 md:border-0 md:px-3 md:text-ui md:focus:outline-primary-bright"
          >
            {regions.map((option) => (
              <option key={option.code} value={option.code}>
                {option.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {tiers.map((tier) => (
        <RewardTierCard key={tier.id} campaignId={campaignId} view={describeRewardTier(tier, region)} />
      ))}
    </section>
  );
}
