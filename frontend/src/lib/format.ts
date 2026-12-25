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

/** `$99,940` for whole dollars, `$10.10` when non-zero cents are present. */
export function formatCurrency(amount: number) {
  if (Number.isInteger(amount)) {
    return WHOLE_DOLLARS.format(amount);
  }
  const roundedCents = Math.round(amount * 100);
  if (roundedCents === 0) {
    return WHOLE_DOLLARS.format(0);
  }
  return roundedCents % 100 === 0 ? WHOLE_DOLLARS.format(roundedCents / 100) : CENTS.format(amount);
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

const SHORT_DATE = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' });
const LONG_DATE = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const TIME = new Intl.DateTimeFormat('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
const RELATIVE = new Intl.RelativeTimeFormat('en-US', { numeric: 'auto' });

/** Parses an ISO date-time, or a `YYYY-MM-DD` date as local midnight (not UTC). */
function parseDate(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value);
}

/** `Nov 16` */
export function formatShortDate(value: string) {
  return SHORT_DATE.format(parseDate(value));
}

/** `Nov 7, 2026` */
export function formatDate(value: string) {
  return LONG_DATE.format(parseDate(value));
}

/** `Nov 7, 2026 · 14:32` */
export function formatDateTime(value: string) {
  const date = parseDate(value);
  return `${LONG_DATE.format(date)} · ${TIME.format(date)}`;
}

/** `just now`, `5 minutes ago`, `2 hours ago`, `yesterday`, then `Oct 28` after a week. */
export function formatRelativeTime(value: string, now = Date.now()) {
  const seconds = Math.round((parseDate(value).getTime() - now) / 1000);
  if (Math.abs(seconds) < 60) return 'just now';
  const minutes = Math.round(seconds / 60);
  if (Math.abs(minutes) < 60) return RELATIVE.format(minutes, 'minute');
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return RELATIVE.format(hours, 'hour');
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 7) return RELATIVE.format(days, 'day');
  return formatShortDate(value);
}

/** `Atelier Nord` → `AN`, `selin` → `S`: up to two initials for an avatar. */
export function initialsOf(name: string) {
  return name
    .split(/[\s_.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
