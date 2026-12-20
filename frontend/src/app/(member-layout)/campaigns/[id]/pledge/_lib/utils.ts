import { REGIONS } from '@/app/(member-layout)/campaigns/_lib/sample-data';
import type {
  CampaignDetail,
  RegionCode,
  RewardItem,
  RewardTier,
  StretchGoal,
} from '@/app/(member-layout)/campaigns/_lib/types';
import { formatCurrency, formatCurrencyCents } from '@/lib/format';

import { DEFAULT_EXTRA_SUPPORT, DEFAULT_REGION } from './constants';
import type { PledgeCheck, PledgeQuote } from './types';

/** "Lumen — Modular Desk Lamp" → "Lumen". */
export function shortTitle(title: string) {
  return title.split(' — ')[0] ?? title;
}

/** "Mon, Nov 16 2026 · 23:59 (TRT)" → "Nov 16". */
export function deadlineLabel(endsAt: string) {
  return endsAt.match(/[A-Z][a-z]{2} \d{1,2}/)?.[0] ?? endsAt;
}

export function regionName(code: RegionCode) {
  return REGIONS.find((region) => region.code === code)?.name ?? code;
}

/** "1× Lumen lamp (Graphite)", "1× Assembly guide (digital)". */
export function rewardItemLabel(item: RewardItem) {
  return item.kind === 'Digital' && !item.name.toLowerCase().includes('digital')
    ? `${item.name} (digital)`
    : item.name;
}

/** "214 of 500 left" / "Sold out" / "Unlimited". */
export function availabilityLabel(tier: RewardTier) {
  if (tier.limit === 0) return 'Unlimited';
  if (tier.remaining === 0) return 'Sold out';
  return `${tier.remaining} of ${tier.limit} left`;
}

/** The tier from `?tier=` if it exists, otherwise the popular (or first) tier. */
export function resolveTier(detail: CampaignDetail, tierId: string | null) {
  return (
    detail.tiers.find((tier) => tier.id === tierId) ??
    detail.tiers.find((tier) => tier.popular) ??
    detail.tiers[0]
  );
}

export function defaultRegion(tier: RewardTier): RegionCode {
  if (tier.digitalOnly || tier.shipping[DEFAULT_REGION] !== undefined) return DEFAULT_REGION;
  return REGIONS.find((region) => tier.shipping[region.code] !== undefined)?.code ?? DEFAULT_REGION;
}

export function shippingCost(tier: RewardTier, region: RegionCode) {
  return tier.digitalOnly ? 0 : (tier.shipping[region] ?? 0);
}

export function minimumPledge(tier: RewardTier, region: RegionCode) {
  return tier.minPledge + shippingCost(tier, region);
}

export function defaultAmount(tier: RewardTier) {
  return String(minimumPledge(tier, defaultRegion(tier)) + DEFAULT_EXTRA_SUPPORT);
}

/** Parses the amount field; empty or invalid input counts as $0 (as in the design). */
export function parseAmount(value: string) {
  const amount = Number.parseFloat(value);
  return Number.isFinite(amount) ? amount : 0;
}

interface QuoteInput {
  tier: RewardTier;
  region: RegionCode;
  amount: number;
  balance: number;
  deadline: string;
}

/** Totals and the "Pledge checks" list for the current form state (Pledge.dc.html renderVals). */
export function buildQuote({ tier, region, amount, balance, deadline }: QuoteInput): PledgeQuote {
  const ships = tier.digitalOnly || tier.shipping[region] !== undefined;
  const shipCost = shippingCost(tier, region);
  const minimum = tier.minPledge + shipCost;
  const name = regionName(region);
  const soldOut = tier.limit > 0 && tier.remaining === 0;
  const minLabel = formatCurrency(tier.minPledge);

  const checks: PledgeCheck[] = [
    { id: 'live', ok: true, text: `Campaign is live (ends ${deadline})` },
    {
      id: 'ships',
      ok: ships,
      text: tier.digitalOnly
        ? 'Digital reward — no shipping needed'
        : ships
          ? `Reward ships to ${name}`
          : `Reward doesn’t ship to ${name}`,
    },
    {
      id: 'amount',
      ok: amount >= minimum,
      text:
        amount >= minimum
          ? `Amount covers ${minLabel} + ${formatCurrency(shipCost)} shipping`
          : `Amount must be at least ${formatCurrencyCents(minimum)}`,
    },
    {
      id: 'stock',
      ok: !soldOut,
      text: soldOut
        ? 'Reward is sold out'
        : tier.limit === 0
          ? 'Reward has no backer limit'
          : `Reward is not sold out — ${tier.remaining} left`,
    },
    { id: 'team', ok: true, text: 'You are not the owner or a team member' },
    {
      id: 'wallet',
      ok: amount <= balance,
      text: amount <= balance ? 'Wallet balance covers this pledge' : 'Not enough wallet balance — add funds',
    },
  ];

  return {
    ships,
    shipCost,
    minimum,
    amount,
    extra: Math.max(0, amount - minimum),
    balanceAfter: balance - amount,
    checks,
    allOk: checks.every((check) => check.ok),
  };
}

/** The stretch goal a pledge pushes the campaign past, if any. */
export function unlockedStretchGoal(goals: StretchGoal[], before: number, after: number) {
  return goals.find((goal) => goal.amount > before && goal.amount <= after);
}
