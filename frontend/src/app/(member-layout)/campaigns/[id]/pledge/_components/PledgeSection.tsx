import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface PledgeSectionProps {
  children: ReactNode;
  /** `selected` = Evergreen border (the chosen reward). */
  tone?: 'default' | 'selected';
  className?: string;
}

/** White pledge-form card: 14px radius on phones, 16px on larger screens. */
export default function PledgeSection({ children, tone = 'default', className }: PledgeSectionProps) {
  return (
    <section
      className={cn(
        'flex flex-col rounded-tile border bg-surface p-4 md:rounded-2xl md:p-6',
        tone === 'selected' ? 'border-primary' : 'border-line',
        className,
      )}
    >
      {children}
    </section>
  );
}
