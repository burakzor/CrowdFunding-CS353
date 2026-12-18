const WHOLE_DOLLARS = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

const CENTS = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const PLAIN_NUMBER = new Intl.NumberFormat('en-US');

/** `$99,940` */
export function formatCurrency(amount: number) {
  return WHOLE_DOLLARS.format(amount);
}

/** `$1,130.00` (wallet balances, pledge totals) */
export function formatCurrencyCents(amount: number) {
  return CENTS.format(amount);
}

/** `1,312` */
export function formatNumber(value: number) {
  return PLAIN_NUMBER.format(value);
}

/** Whole percentage of `part` over `total`, e.g. 166 for 99,940 / 60,000. */
export function percentOf(part: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}

/** `1 day left` / `9 days left` */
export function daysLeftLabel(days: number) {
  return days === 1 ? '1 day left' : `${days} days left`;
}

/** Campaigns ending within this many days are shown in amber (urgency). */
export const URGENT_DAYS = 3;

export function isUrgent(daysLeft: number) {
  return daysLeft <= URGENT_DAYS;
}
