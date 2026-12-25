import type { PledgeStatus } from '@/app/(member-layout)/_lib/schemas';

interface SuccessHeroProps {
  campaignName: string;
  amountLabel: string;
  deadline: string;
  status: PledgeStatus;
}

const OUTCOME: Record<PledgeStatus, (amount: string, deadline: string) => string> = {
  HELD: (amount, deadline) =>
    `${amount} is now held from your wallet. It is collected on ${deadline} if the campaign stays funded — otherwise it is released back to you.`,
  CAPTURED: (amount) => `The campaign was funded and your ${amount} pledge has been collected.`,
  REFUNDED: (amount) => `The campaign didn’t reach its goal or was stopped, so your ${amount} pledge was released back to your wallet.`,
};

const HEADLINE: Record<PledgeStatus, (campaignName: string) => string> = {
  HELD: (campaignName) => `You’re backing ${campaignName}!`,
  CAPTURED: (campaignName) => `You backed ${campaignName}!`,
  REFUNDED: (campaignName) => `Your pledge to ${campaignName} was released`,
};

/** Check mark, "You’re backing …!" headline and what happens to the pledged amount. */
export default function SuccessHero({ campaignName, amountLabel, deadline, status }: SuccessHeroProps) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <span className="flex size-18 items-center justify-center rounded-full bg-primary text-surface ring-10 ring-primary-tint">
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12l5 5 9-10" />
        </svg>
      </span>
      <h1 className="m-0 mt-2 font-display text-3xl leading-tight font-bold tracking-display lg:text-display">
        {HEADLINE[status](campaignName)}
      </h1>
      <p className="m-0 max-w-140 text-body-lg leading-relaxed text-body">{OUTCOME[status](amountLabel, deadline)}</p>
    </div>
  );
}
