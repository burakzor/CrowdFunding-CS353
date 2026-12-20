import ProgressBar from '@/components/ui/ProgressBar';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/format';

import type { StretchGoal } from '../../_lib/types';
import { describeStretchGoals, type StretchGoalState } from '../_lib/utils';
import SectionHeading from './SectionHeading';

interface StretchGoalsSectionProps {
  goals: StretchGoal[];
  total: number;
}

const ROW: Record<StretchGoalState, string> = {
  unlocked: 'border-line',
  next: 'border-amber-border',
  locked: 'border-line',
};

const DOT: Record<StretchGoalState, string> = {
  unlocked: 'bg-primary text-surface',
  next: 'bg-amber-tint text-amber-text',
  locked: 'bg-subtle text-slate',
};

const STATUS: Record<StretchGoalState, string> = {
  unlocked: 'text-primary',
  next: 'text-amber-text',
  locked: 'text-slate',
};

/** Stretch goals with unlocked / next / locked states computed from the campaign total. */
export default function StretchGoalsSection({ goals, total }: StretchGoalsSectionProps) {
  const views = describeStretchGoals(goals, total);

  return (
    <section id="stretch" className="flex scroll-mt-20 flex-col gap-2.5 md:gap-4.5">
      <div className="flex flex-col gap-1.5">
        <SectionHeading>Stretch goals</SectionHeading>
        <p className="m-0 text-ui text-slate">Unlocked automatically when the campaign total crosses each threshold.</p>
      </div>
      <ol className="m-0 flex list-none flex-col gap-2 p-0 md:gap-3">
        {views.map((goal) => (
          <li
            key={goal.amount}
            className={cn(
              'flex items-start gap-3 rounded-xl border bg-surface px-3.5 py-3 md:gap-4 md:rounded-tile md:px-5 md:py-4.5',
              ROW[goal.state],
            )}
          >
            <span
              className={cn(
                'flex size-7 flex-none items-center justify-center rounded-full md:size-9',
                DOT[goal.state],
              )}
            >
              {goal.state === 'unlocked' ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3.5 md:size-4.5">
                  <path d="M5 12l5 5 9-10" />
                </svg>
              ) : (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3.5 md:size-4">
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                </svg>
              )}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex flex-wrap justify-between gap-2">
                <strong className="font-display text-base md:text-lg" translate="no">
                  {formatCurrency(goal.amount)}
                </strong>
                <span className={cn('text-meta font-semibold', STATUS[goal.state])}>{goal.statusLabel}</span>
              </div>
              <span className="text-sm text-body md:text-ui">{goal.text}</span>
              {goal.state === 'next' ? (
                <div className="mt-1">
                  <ProgressBar value={goal.progress} tone="amber" size="sm" label={`Progress to ${formatCurrency(goal.amount)}`} />
                </div>
              ) : null}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
