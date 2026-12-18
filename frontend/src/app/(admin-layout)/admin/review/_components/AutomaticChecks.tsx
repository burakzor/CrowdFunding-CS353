import { cn } from '@/lib/cn';

import type { AutomaticCheck } from '../_lib/types';

interface AutomaticChecksProps {
  checks: AutomaticCheck[];
}

export default function AutomaticChecks({ checks }: AutomaticChecksProps) {
  return (
    <ul className="m-0 flex list-none flex-col gap-2 p-0">
      {checks.map((check) => (
        <li
          key={check.text}
          className={cn('flex items-start gap-2.5 text-sm', check.passed ? 'text-ink' : 'text-danger')}
        >
          <span
            aria-hidden="true"
            className={cn(
              'flex size-5 flex-none items-center justify-center rounded-full text-xs font-bold text-surface',
              check.passed ? 'bg-primary' : 'bg-danger',
            )}
          >
            {check.passed ? '✓' : '!'}
          </span>
          <span className="sr-only">{check.passed ? 'Passed:' : 'Failed:'}</span>
          <span>{check.text}</span>
        </li>
      ))}
    </ul>
  );
}
