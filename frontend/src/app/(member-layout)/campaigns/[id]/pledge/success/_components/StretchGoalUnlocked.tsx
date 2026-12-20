import type { StretchGoal } from '@/app/(member-layout)/campaigns/_lib/types';
import { formatCurrency } from '@/lib/format';

interface StretchGoalUnlockedProps {
  goal: StretchGoal;
  campaignTotal: number;
}

/** Amber callout shown when the pledge pushed the campaign past a stretch goal. */
export default function StretchGoalUnlocked({ goal, campaignTotal }: StretchGoalUnlockedProps) {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-amber-border bg-amber-tint px-5.5 py-5">
      <div className="flex items-center gap-2.5">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none text-amber-text">
          <path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z" />
        </svg>
        <h2 className="m-0 text-base font-bold text-amber-ink">Your pledge unlocked a stretch goal</h2>
      </div>
      <p className="m-0 text-ui leading-normal text-amber-ink">
        <strong translate="no">{formatCurrency(goal.amount)}</strong>
        <span>{` — ${goal.text} The campaign total is now `}</span>
        <strong translate="no">{formatCurrency(campaignTotal)}</strong>
        <span>.</span>
      </p>
      <div aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-amber-text/15">
        <div className="h-full w-full bg-amber" />
      </div>
    </section>
  );
}
