import { formatCurrency, formatNumber, percentOf } from '@/lib/format';

import type { Region, RegionCode, RewardTier, StretchGoal } from '../../_lib/types';

export type StretchGoalState = 'unlocked' | 'next' | 'locked';

export interface StretchGoalView {
  amount: number;
  text: string;
  state: StretchGoalState;
  /** `Unlocked` / `$60 to go` / `Locked` */
  statusLabel: string;
  /** Progress towards this goal (only meaningful for the next goal). */
  progress: number;
}

/**
 * Unlocked = the total crossed the threshold; next = the first goal not yet
 * reached (the previous one is unlocked); everything after it is locked.
 */
export function describeStretchGoals(goals: StretchGoal[], total: number): StretchGoalView[] {
  return goals.map((goal, index) => {
    const unlocked = total >= goal.amount;
    const previous = goals[index - 1];
    const isNext = !unlocked && (!previous || total >= previous.amount);
    const state: StretchGoalState = unlocked ? 'unlocked' : isNext ? 'next' : 'locked';
    const statusLabel =
      state === 'unlocked' ? 'Unlocked' : state === 'next' ? `${formatCurrency(goal.amount - total)} to go` : 'Locked';
    return { amount: goal.amount, text: goal.text, state, statusLabel, progress: percentOf(total, goal.amount) };
  });
}

export interface RewardTierView {
  tier: RewardTier;
  soldOut: boolean;
  ships: boolean;
  available: boolean;
  remainingLabel: string;
  shippingLabel: string;
  backersLabel: string;
  /** Why the tier can't be selected (only when `available` is false). */
  blockedReason: string;
  badge: 'sold-out' | 'popular' | null;
}

/** Availability, shipping and badge of a tier for the selected shipping region. */
export function describeRewardTier(tier: RewardTier, region: Region): RewardTierView {
  const soldOut = tier.limit > 0 && tier.remaining === 0;
  const cost = tier.shipping[region.code];
  const ships = tier.digitalOnly || cost !== undefined;
  const available = !soldOut && ships;

  let remainingLabel = `${tier.remaining} of ${tier.limit} left`;
  if (tier.limit === 0) remainingLabel = 'Unlimited';
  else if (soldOut) remainingLabel = 'Sold out';

  let shippingLabel = 'Not available';
  if (tier.digitalOnly) shippingLabel = 'None — digital';
  else if (cost !== undefined) shippingLabel = `+${formatCurrency(cost)} to ${region.name}`;

  return {
    tier,
    soldOut,
    ships,
    available,
    remainingLabel,
    shippingLabel,
    backersLabel: formatNumber(tier.backers),
    blockedReason: soldOut ? 'Sold out' : `Doesn’t ship to ${region.name}`,
    badge: soldOut ? 'sold-out' : tier.popular ? 'popular' : null,
  };
}

export function findRegion(regions: Region[], code: RegionCode) {
  return regions.find((region) => region.code === code) ?? regions[0];
}

/** Lowest pledge that unlocks a reward ("Rewards from $15"). */
export function lowestPledge(tiers: RewardTier[]) {
  return Math.min(...tiers.map((tier) => tier.minPledge));
}
