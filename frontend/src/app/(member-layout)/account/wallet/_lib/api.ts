import { z } from 'zod';

import { walletSchema } from '@/app/(member-layout)/_lib/schemas';
import { basicFetch } from '@/lib/http/basic-fetch';

import { walletHoldSchema } from './schemas';

export function fetchWalletHolds() {
  return basicFetch('/api/wallet/holds', { schema: z.array(walletHoldSchema) });
}

/** Adds simulated money to the wallet and returns the new balances. */
export function depositFunds(amount: number) {
  return basicFetch('/api/wallet/deposits', { method: 'POST', json: { amount }, schema: walletSchema });
}
