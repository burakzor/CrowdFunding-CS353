import type { ReactNode } from 'react';

import Card from '@/components/ui/Card';

interface FollowUpCardProps {
  title: string;
  description: string;
  /** The card's action (a `ButtonLink`). */
  action: ReactNode;
}

/** Small "what happens next" card with a check mark (reminder set, creator followed). */
export default function FollowUpCard({ title, description, action }: FollowUpCardProps) {
  return (
    <Card padding="md" className="flex flex-col items-start gap-3">
      <h2 className="m-0 flex items-center gap-2 text-ui font-bold">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="flex-none text-primary">
          <path d="M5 12l5 5 9-10" />
        </svg>
        <span>{title}</span>
      </h2>
      <p className="m-0 text-sm leading-normal text-slate">{description}</p>
      {action}
    </Card>
  );
}
