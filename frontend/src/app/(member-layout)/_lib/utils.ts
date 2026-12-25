const HOUR_MS = 3_600_000;

/** Reminder choices, longest first, for picking the best one that still fits. */
const QUICK_REMINDER_HOURS = [48, 24, 12, 6, 3, 1];

/** Hours (with decimals) until an ISO date-time; Infinity while there is no deadline yet. */
export function hoursUntil(deadline: string | null, now = Date.now()) {
  return deadline ? (new Date(deadline).getTime() - now) / HOUR_MS : Infinity;
}

/**
 * The default reminder: 48 hours before, or the longest shorter one that hasn't passed yet. The
 * backend rejects a reminder whose time has passed (422), so it is null in the last hour.
 */
export function quickReminderHours(deadline: string | null) {
  const left = hoursUntil(deadline);
  return QUICK_REMINDER_HOURS.find((hours) => hours < left) ?? null;
}

/** "1 hour" / "48 hours". */
export function hoursText(hours: number) {
  return hours === 1 ? '1 hour' : `${hours} hours`;
}
