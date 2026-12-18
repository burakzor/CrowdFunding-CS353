import PageTitle from '@/components/ui/PageTitle';
import { formatCurrencyCents } from '@/lib/format';
import { SAMPLE_VIEWER } from '@/lib/sample-data/viewer';

import ActiveHolds from './_components/ActiveHolds';
import AddFundsForm from './_components/AddFundsForm';
import BalanceCard from './_components/BalanceCard';
import { SAMPLE_HOLDS } from './_lib/sample-data';
import { heldCaption, totalHeld } from './_lib/utils';

/** Wallet: available / held / total balances, the add-funds form and active pledge holds. */
export default function WalletPage() {
  const available = SAMPLE_VIEWER.walletBalance;
  const held = totalHeld(SAMPLE_HOLDS);

  return (
    <main className="mx-auto flex w-full max-w-page flex-col gap-7 px-6 pt-10 pb-24">
      <PageTitle title="Wallet" description="Simulated funds for backing campaigns — no real money is involved." />

      <section aria-label="Balances" className="grid gap-4 md:grid-cols-3">
        <BalanceCard
          tone="dark"
          label="Available balance"
          amount={formatCurrencyCents(available)}
          caption="Ready to pledge"
        />
        <BalanceCard
          tone="held"
          label="Held in pledges"
          amount={formatCurrencyCents(held)}
          caption={heldCaption(SAMPLE_HOLDS.length)}
        />
        <BalanceCard label="Total in wallet" amount={formatCurrencyCents(available + held)} caption="Available + held" />
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <AddFundsForm />
        <ActiveHolds holds={SAMPLE_HOLDS} />
      </div>
    </main>
  );
}
