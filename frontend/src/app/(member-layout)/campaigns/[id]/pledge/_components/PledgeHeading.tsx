import Link from 'next/link';

import { cn } from '@/lib/cn';

import { CURRENT_STEP_INDEX, PLEDGE_STEPS } from '../_lib/constants';

interface PledgeHeadingProps {
  campaignTitle: string;
  campaignHref: string;
}

/**
 * Desktop pledge heading: back link, simulated-payment note, title and the step list. Below `nav` only
 * the <h1> stays, for screen readers; PledgeMobileHeader shows the rest.
 */
export default function PledgeHeading({ campaignTitle, campaignHref }: PledgeHeadingProps) {
  return (
    <div className="contents flex-col gap-4.5 nav:flex">
      <div className="hidden items-center justify-between gap-4 nav:flex">
        <Link href={campaignHref} className="flex items-center gap-1.5 text-ui font-semibold no-underline">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M15 6l-6 6 6 6" />
          </svg>
          <span>Back to campaign</span>
        </Link>
        <span className="flex items-center gap-2 text-sm text-slate">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="text-primary">
            <rect x="5" y="11" width="14" height="9" rx="2" />
            <path d="M8 11V8a4 4 0 0 1 8 0v3" />
          </svg>
          <span>Simulated wallet payment</span>
        </span>
      </div>
      <h1 className="sr-only m-0 font-display nav:not-sr-only text-title font-bold tracking-tight lg:text-4xl">{`Back ${campaignTitle}`}</h1>
      <ol aria-label="Pledge steps" className="m-0 hidden list-none flex-wrap gap-x-6 gap-y-2 p-0 text-sm nav:flex">
        {PLEDGE_STEPS.map((step, index) => {
          const done = index < CURRENT_STEP_INDEX;
          const current = index === CURRENT_STEP_INDEX;
          return (
            <li
              key={step}
              aria-current={current ? 'step' : undefined}
              className={cn(
                'flex items-center gap-2',
                done && 'font-semibold text-primary',
                current && 'font-semibold',
                !done && !current && 'font-medium text-slate',
              )}
            >
              <span
                className={cn(
                  'flex size-6 items-center justify-center rounded-full text-xs',
                  done && 'bg-primary text-surface',
                  current && 'bg-ink text-surface',
                  !done && !current && 'border-2 border-muted',
                )}
              >
                {done ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                ) : (
                  <span>{String(index + 1)}</span>
                )}
              </span>
              <span>{step}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
