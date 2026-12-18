import { cn } from '@/lib/cn';

import type { DraftStatus } from '../_lib/types';

interface DraftHeaderProps {
  status: DraftStatus;
}

/** Page title, review explainer and the Draft / Pending review status pill. */
export default function DraftHeader({ status }: DraftHeaderProps) {
  const pending = status === 'pending';

  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-col gap-2">
        <h1 className="m-0 font-display text-3xl font-bold tracking-tight lg:text-display">Start a campaign</h1>
        <p className="m-0 max-w-170 text-base text-slate">
          Your campaign is saved as a draft. When you submit it, an administrator reviews it before it goes live. The
          goal and deadline can’t change after launch.
        </p>
      </div>
      <span
        className={cn(
          'rounded-full px-3 py-1.5 text-meta font-bold whitespace-nowrap',
          pending ? 'bg-amber-tint text-amber-text' : 'bg-subtle text-body',
        )}
      >
        {pending ? 'Pending review' : 'Draft'}
      </span>
    </div>
  );
}
