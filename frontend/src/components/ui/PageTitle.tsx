import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface PageTitleProps {
  title: string;
  description?: string;
  /** Optional right-hand action (e.g. a "Start a new campaign" button). */
  action?: ReactNode;
  className?: string;
}

/** Page heading block: Space Grotesk h1 (30–40px) with a slate lead paragraph. */
export default function PageTitle({ title, description, action, className }: PageTitleProps) {
  return (
    <div className={cn('flex flex-wrap items-end justify-between gap-3', className)}>
      <div className="flex flex-col gap-2">
        <h1 className="m-0 font-display text-3xl font-bold tracking-tight lg:text-display">{title}</h1>
        {description ? <p className="m-0 text-base text-slate">{description}</p> : null}
      </div>
      {action}
    </div>
  );
}
