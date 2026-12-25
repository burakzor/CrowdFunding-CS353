import { amountTextSchema } from '@/app/(member-layout)/_lib/schemas';
import type { MemberAddress } from '@/lib/auth/schemas';
import { formatCurrency, formatCurrencyCents, formatShortDate } from '@/lib/format';
import { parseNumericId } from '@/lib/sample-data/campaigns';

import type { PledgeCheckResult, PledgeConfirmation, PledgeRule, Tier, TierItem } from './schemas';
import type { PledgeCheck, PledgeQuote } from './types';

/** "Lumen — Modular Desk Lamp" → "Lumen". */
export function shortTitle(title: string) {
  return title.split(' — ')[0] ?? title;
}

/** "Nov 16", or a dash while the campaign has no deadline. */
export function deadlineLabel(deadline: string | null) {
  return deadline ? formatShortDate(deadline) : '—';
}

/** A tier made only of digital items needs no shipping region. */
export function isDigitalOnly(tier: Tier) {
  return tier.items.every((item) => item.itemType === 'DIGITAL');
}

/** Every field of the profile's shipping address is filled in (shipments copy it from there). */
export function hasShippingAddress(address: MemberAddress | null) {
  return Boolean(address && [address.street, address.city, address.postalCode, address.country].every((f) => f.trim()));
}

/**
 * The client-side "shipping address" row for a reward with physical items, shown until the server's
 * SHIPPING_ADDRESS_REQUIRED check for the current form arrives.
 */
export function addressCheck(saved: boolean): PledgeCheck {
  return {
    id: 'SHIPPING_ADDRESS_REQUIRED',
    ok: saved,
    text: saved ? 'Shipping address saved in your profile' : 'Add a shipping address to your profile',
  };
}

/** "1× Lumen lamp", "1× Assembly guide (digital)". */
export function rewardItemLabel(item: TierItem) {
  return item.itemType === 'DIGITAL' && !item.name.toLowerCase().includes('digital')
    ? `${item.name} (digital)`
    : item.name;
}

export function isSoldOut(tier: Tier) {
  return tier.remainingQuantity !== null && tier.remainingQuantity <= 0;
}

/** "214 of 500 left" / "Sold out" / "Unlimited". */
export function availabilityLabel(tier: Pick<Tier, 'quantityLimit' | 'remainingQuantity'>) {
  if (tier.quantityLimit === null || tier.remainingQuantity === null) return 'Unlimited';
  if (tier.remainingQuantity <= 0) return 'Sold out';
  return `${tier.remainingQuantity} of ${tier.quantityLimit} left`;
}

/** Stock after a pledge: "213 left" / "Sold out" / "Unlimited". */
export function remainingLabel(remaining: number | null) {
  if (remaining === null) return 'Unlimited';
  return remaining <= 0 ? 'Sold out' : `${remaining} left`;
}

/** The tier from `?tier=` if it exists, otherwise the first tier that isn't sold out. */
export function resolveTier(tiers: Tier[], tierNo: number | null) {
  return tiers.find((tier) => tier.tierNo === tierNo) ?? tiers.find((tier) => !isSoldOut(tier)) ?? tiers[0];
}

/** An id the backend can hold (a positive 32-bit integer) from a URL parameter, or null. */
export function parseIdParam(value: string | null) {
  return value ? parseNumericId(value) : null;
}

/** Parses the amount field without rounding: 54.999 is an error, not $55. */
export function parseAmount(value: string): { amount: number | null; error: string | null } {
  const parsed = amountTextSchema.safeParse(value);
  if (parsed.success) return { amount: parsed.data, error: null };
  return { amount: null, error: parsed.error.issues[0]?.message ?? 'Enter a valid amount.' };
}

/** Adds dollar amounts in whole cents, so 55.29 + 10 is 65.29 and not 65.28999999999999. */
export function addMoney(...amounts: number[]) {
  return amounts.reduce((cents, amount) => cents + Math.round(amount * 100), 0) / 100;
}

interface QuoteInput {
  tier: Tier;
  ships: boolean | null;
  shipCost: number;
  amount: number | null;
  balance: number;
}

export function buildQuote({ tier, ships, shipCost, amount, balance }: QuoteInput): PledgeQuote {
  const minimum = addMoney(tier.minAmount, shipCost);
  return {
    ships,
    shipCost,
    minimum,
    amount,
    extra: amount === null ? null : Math.max(0, addMoney(amount, -minimum)),
    balanceAfter: amount === null ? null : addMoney(balance, -amount),
  };
}

interface CheckContext {
  tier: Tier;
  quote: PledgeQuote;
  digital: boolean;
  regionName: string;
  deadline: string;
  live: boolean;
  balance: number | null;
}

/** Wording for a passed check; the backend only sends a message when a check fails. */
function passedText(rule: PledgeRule, { tier, quote, digital, regionName, deadline }: CheckContext) {
  switch (rule) {
    case 'CAMPAIGN_NOT_LIVE':
      return `Campaign is live (ends ${deadline})`;
    case 'TIER_NOT_SHIPPED':
      return digital ? 'Digital reward — no shipping needed' : `Reward ships to ${regionName}`;
    case 'SHIPPING_ADDRESS_REQUIRED':
      return digital ? 'No shipping address needed' : 'Shipping address saved in your profile';
    case 'AMOUNT_TOO_LOW':
      return `Amount covers ${formatCurrency(tier.minAmount)} + ${formatCurrency(quote.shipCost)} shipping`;
    case 'TIER_SOLD_OUT':
      return tier.remainingQuantity === null
        ? 'Reward has no backer limit'
        : `Reward is not sold out — ${tier.remainingQuantity} left`;
    case 'OWN_CAMPAIGN':
      return 'You are not the owner or a team member';
    case 'ALREADY_PLEDGED':
      return 'You haven’t backed this campaign yet';
    case 'INSUFFICIENT_BALANCE':
      return 'Wallet balance covers this pledge';
  }
}

function failedText(rule: PledgeRule, { quote, regionName }: CheckContext) {
  switch (rule) {
    case 'CAMPAIGN_NOT_LIVE':
      return 'This campaign is not accepting pledges';
    case 'TIER_NOT_SHIPPED':
      return `Reward doesn’t ship to ${regionName}`;
    case 'SHIPPING_ADDRESS_REQUIRED':
      return 'Add a shipping address to your profile';
    case 'AMOUNT_TOO_LOW':
      return `Amount must be at least ${formatCurrencyCents(quote.minimum)}`;
    case 'TIER_SOLD_OUT':
      return 'Reward is sold out';
    case 'OWN_CAMPAIGN':
      return 'You can’t back a campaign you own or work on';
    case 'ALREADY_PLEDGED':
      return 'You have already backed this campaign';
    case 'INSUFFICIENT_BALANCE':
      return 'Not enough wallet balance — add funds';
  }
}

/**
 * The checklist: the server's result when there is one for the current form, otherwise the checks
 * the client can work out itself (live, shipping, amount, stock, wallet) while the server answers.
 */
export function buildChecks(server: PledgeCheckResult | null, context: CheckContext): PledgeCheck[] {
  if (server) {
    return server.checks.map((check) => {
      const rule = check.code as PledgeRule;
      const ok = check.passed;
      const text = ok ? (passedText(rule, context) ?? check.code) : (check.message ?? failedText(rule, context) ?? check.code);
      return { id: check.code, ok, text };
    });
  }

  const { tier, quote, live, balance } = context;
  const local: [PledgeRule, boolean][] = [['CAMPAIGN_NOT_LIVE', live]];
  // Unknown shipping is neither passed nor failed, and the minimum depends on its cost.
  if (quote.ships !== null) {
    local.push(['TIER_NOT_SHIPPED', quote.ships]);
    local.push(['AMOUNT_TOO_LOW', quote.amount !== null && quote.amount >= quote.minimum]);
  }
  local.push(['TIER_SOLD_OUT', !isSoldOut(tier)]);
  if (balance !== null && quote.amount !== null) local.push(['INSUFFICIENT_BALANCE', quote.amount <= balance]);
  return local.map(([rule, ok]) => ({
    id: rule,
    ok,
    text: ok ? passedText(rule, context) : failedText(rule, context),
  }));
}

/** Stretch goals this pledge pushed the campaign past (the response lists every unlocked goal). */
export function goalsUnlockedByPledge(confirmation: PledgeConfirmation) {
  const before = confirmation.currentAmount - confirmation.pledge.amount;
  return confirmation.unlockedStretchGoals.filter(
    (goal) => goal.targetAmount > before && goal.targetAmount <= confirmation.currentAmount,
  );
}
