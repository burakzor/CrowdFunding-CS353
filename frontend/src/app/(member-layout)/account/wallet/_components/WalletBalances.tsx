'use client';

import { useWallet } from '@/app/(member-layout)/_lib/hooks/useWallet';
import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import { formatCurrencyCents } from '@/lib/format';

import { useWalletHolds } from '../_lib/hooks/useWalletHolds';
import { heldCaption } from '../_lib/utils';
import BalanceCard from './BalanceCard';

const LOADING = '…';

/** Available / held / total balances (GET /api/wallet) with the number of holds (GET /api/wallet/holds). */
export default function WalletBalances() {
  const wallet = useWallet();
  const holds = useWalletHolds();

  if (wallet.isError) {
    return <QueryErrorMessage error={wallet.error} subject="your wallet" onRetry={() => void wallet.refetch()} />;
  }

  const data = wallet.data;
  const holdCount = holds.data?.length;

  return (
    <section aria-label="Balances" aria-busy={wallet.isPending} className="grid gap-4 md:grid-cols-3">
      <BalanceCard
        tone="dark"
        label="Available balance"
        amount={data ? formatCurrencyCents(data.balance) : LOADING}
        caption="Ready to pledge"
      />
      <BalanceCard
        tone="held"
        label="Held in pledges"
        amount={data ? formatCurrencyCents(data.heldBalance) : LOADING}
        caption={holdCount === undefined ? 'Money reserved for your pledges' : heldCaption(holdCount)}
      />
      <BalanceCard
        label="Total in wallet"
        amount={data ? formatCurrencyCents(data.totalBalance) : LOADING}
        caption="Available + held"
      />
    </section>
  );
}
