import type { WalletHold } from './types';

/*
 * Design sample data for the wallet. The backend has no endpoints yet;
 * replace this file with `_lib/api.ts` fetchers built on `basicFetch` once it does.
 */

export const SAMPLE_HOLDS: WalletHold[] = [
  { campaignId: 1, amount: 110, endsOn: 'Nov 16' },
  { campaignId: 5, amount: 135, endsOn: 'Nov 12' },
  { campaignId: 2, amount: 45, endsOn: 'Nov 9' },
];
