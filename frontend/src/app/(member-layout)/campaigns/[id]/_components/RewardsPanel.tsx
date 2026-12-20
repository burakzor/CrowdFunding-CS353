'use client';

import { useState } from 'react';

import Card from '@/components/ui/Card';
import { useCampaignTiers } from '@/hooks/useCampaignResources';
import { useRegions } from '@/hooks/useCatalog';
import type { TierApiResponse } from '@/lib/campaigns/detail-api';
import { formatShortDate } from '@/lib/campaigns/mappers';
import { formatCurrency, formatNumber } from '@/lib/format';
import type { RewardTierView } from '../_lib/utils';
import RewardTierCard from './RewardTierCard';

interface RewardsPanelProps {
  campaignId: number;
  backBlockedReason?: string | null;
}

function toRewardTierView(
  tier: TierApiResponse,
  regionName: string,
  backBlockedReason?: string | null,
): RewardTierView {
  const digitalOnly = tier.items.length > 0 && tier.items.every((item) => item.itemType === 'DIGITAL');
  const limit = tier.quantityLimit ?? 0;
  const remaining = tier.remainingQuantity ?? 0;
  const soldOut = limit > 0 && remaining <= 0;
  const ships = digitalOnly || tier.shipsToRegion;
  const available = !backBlockedReason && !soldOut && ships;

  let remainingLabel = `${remaining} of ${limit} left`;
  if (limit === 0) remainingLabel = 'Unlimited';
  else if (soldOut) remainingLabel = 'Sold out';

  let shippingLabel = 'Not available';
  if (digitalOnly) shippingLabel = 'None — digital';
  else if (tier.shipsToRegion && tier.shippingCost !== null) {
    shippingLabel = `+${formatCurrency(tier.shippingCost)} to ${regionName}`;
  }

  let blockedReason = `Doesn’t ship to ${regionName}`;
  if (backBlockedReason) blockedReason = backBlockedReason;
  else if (soldOut) blockedReason = 'Sold out';

  return {
    tier: {
      id: String(tier.tierNo),
      name: tier.title,
      minPledge: tier.minAmount,
      limit,
      remaining,
      backers: tier.backerCount,
      estimatedDelivery: digitalOnly ? 'Digital delivery' : formatShortDate(tier.estimatedDelivery),
      digitalOnly,
      popular: false,
      items: tier.items.map((item) => ({
        qty: item.quantity,
        name: item.name,
        kind: item.itemType === 'PHYSICAL' ? 'Physical' : 'Digital',
      })),
      shipping: {},
    },
    soldOut,
    ships,
    available,
    remainingLabel,
    shippingLabel,
    backersLabel: formatNumber(tier.backerCount),
    blockedReason,
    badge: soldOut ? 'sold-out' : null,
  };
}

/** "Choose your reward": fetches `/api/regions` and `/api/campaigns/{id}/tiers?regionId=`. */
export default function RewardsPanel({ campaignId, backBlockedReason }: RewardsPanelProps) {
  const { data: regions } = useRegions();
  const [selectedRegionId, setSelectedRegionId] = useState<number | null>(null);

  const regionList = regions ?? [];
  const activeRegionId = selectedRegionId ?? regionList[0]?.regionId ?? null;
  const activeRegionName = regionList.find((r) => r.regionId === activeRegionId)?.name ?? 'your region';

  const { data: tiers, isLoading, isError } = useCampaignTiers(campaignId, activeRegionId);

  return (
    <section
      id="rewards"
      aria-label="Reward tiers"
      className="order-first flex shrink grow basis-95 scroll-mt-20 flex-col gap-3 md:order-none md:gap-4"
    >
      <div className="flex items-center justify-between gap-2.5 md:flex-col md:items-stretch md:gap-3 md:rounded-2xl md:bg-ink md:p-4.5 md:text-surface">
        <h2 className="m-0 font-display text-xl font-bold md:text-title-sm">
          <span className="md:hidden">Rewards</span>
          <span className="hidden md:inline">Choose your reward</span>
        </h2>
        <label className="flex items-center gap-1.5 text-meta text-slate md:flex-col md:items-stretch md:gap-3 md:text-sm md:text-ink-muted">
          <span className="md:hidden">Ship to</span>
          <span className="hidden md:inline">Shipping costs shown for</span>
          <select
            value={activeRegionId ?? ''}
            onChange={(event) => {
              const next = Number(event.target.value);
              setSelectedRegionId(Number.isInteger(next) && next > 0 ? next : null);
            }}
            className="h-10 rounded-field border border-line-strong bg-surface px-2 text-meta font-semibold text-ink focus:outline-2 focus:outline-offset-2 focus:outline-primary md:h-11.5 md:border-0 md:px-3 md:text-ui md:focus:outline-primary-bright"
          >
            {regionList.map((option) => (
              <option key={option.regionId} value={option.regionId}>
                {option.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isLoading ? (
        <Card key="loading" className="py-8 text-center text-sm text-slate">
          Loading reward tiers…
        </Card>
      ) : isError ? (
        <Card key="error" className="py-6 text-center text-sm text-danger">
          Could not load reward tiers.
        </Card>
      ) : !tiers || tiers.length === 0 ? (
        <Card key="empty" className="py-6 text-center text-sm text-slate">
          No reward tiers defined for this campaign yet.
        </Card>
      ) : (
        tiers.map((tier) => (
          <RewardTierCard
            key={tier.tierNo}
            campaignId={campaignId}
            view={toRewardTierView(tier, activeRegionName, backBlockedReason)}
          />
        ))
      )}
    </section>
  );
}
