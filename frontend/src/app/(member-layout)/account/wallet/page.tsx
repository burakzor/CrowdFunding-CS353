import type { Metadata } from 'next';

import MemberAccessGate from '@/app/(member-layout)/_components/MemberAccessGate';
import PageTitle from '@/components/ui/PageTitle';

import ActiveHolds from './_components/ActiveHolds';
import AddFundsForm from './_components/AddFundsForm';
import WalletBalances from './_components/WalletBalances';

export const metadata: Metadata = {
  title: 'Wallet',
};

/** Wallet: available / held / total balances, the add-funds form and active pledge holds. */
export default function WalletPage() {
  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-7 px-6 pt-10 pb-24">
      <PageTitle title="Wallet" description="Simulated funds for backing campaigns — no real money is involved." />
      <MemberAccessGate description="Members add funds here and see what is held for their pledges.">
        <WalletBalances />
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <AddFundsForm />
          <ActiveHolds />
        </div>
      </MemberAccessGate>
    </main>
  );
}
