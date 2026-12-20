import type { ConfirmedPledge, Referrer } from './types';

/*
 * Design sample data for the pledge flow. The backend has no endpoints yet;
 * replace this file with `_lib/api.ts` fetchers built on `basicFetch` once it does.
 */

/** The referral link the viewer arrived through. */
export const SAMPLE_REFERRER: Referrer = { name: 'Ege Koyuncu', initials: 'EK' };

/** The pledge shown on the "Pledge confirmed" page. */
export const SAMPLE_CONFIRMED_PLEDGE: ConfirmedPledge = {
  tierId: 'lumen-lamp',
  region: 'tr',
  amount: 110,
  pledgedOn: 'Nov 7, 2026 · 14:32',
  reminderAt: 'Nov 14 at 23:59',
};
