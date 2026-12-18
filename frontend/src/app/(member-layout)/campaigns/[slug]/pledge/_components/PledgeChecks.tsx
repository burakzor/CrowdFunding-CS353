import Eyebrow from '@/components/ui/Eyebrow';
import { cn } from '@/lib/cn';

import type { PledgeCheck } from '../_lib/types';

interface PledgeChecksProps {
  checks: PledgeCheck[];
}

/** The rule list a pledge must pass before it can be confirmed. */
export default function PledgeChecks({ checks }: PledgeChecksProps) {
  return (
    <div className="flex flex-col gap-2">
      <Eyebrow>Pledge checks</Eyebrow>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {checks.map((check) => (
          <li
            key={check.id}
            className={cn(
              'flex items-start gap-2.5 text-meta leading-snug md:text-sm',
              check.ok ? 'text-ink' : 'text-danger',
            )}
          >
            <span
              className={cn(
                'flex size-4.5 flex-none items-center justify-center rounded-full text-surface md:size-5',
                check.ok ? 'bg-primary' : 'bg-danger',
              )}
            >
              {check.ok ? (
                <svg key="ok" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12l5 5 9-10" />
                </svg>
              ) : (
                <svg key="bad" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-hidden="true">
                  <path d="M7 7l10 10M17 7 7 17" />
                </svg>
              )}
            </span>
            <span>{check.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
