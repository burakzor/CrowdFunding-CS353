'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';

import ClockIcon from './ClockIcon';

interface MobileFundingActionsProps {
  referralLink: string;
}

/** Phone layout: one-tap deadline reminder and referral-link copy buttons. */
export default function MobileFundingActions({ referralLink }: MobileFundingActionsProps) {
  const [reminded, setReminded] = useState(false);
  const [copied, setCopied] = useState(false);

  async function copyReferral() {
    await navigator.clipboard.writeText(referralLink);
    setCopied(true);
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <Button
        variant={reminded ? 'tint' : 'secondary'}
        aria-pressed={reminded}
        onClick={() => setReminded((value) => !value)}
        className="text-meta"
      >
        <ClockIcon className="size-4 text-amber-text" />
        <span>{reminded ? 'Reminder set' : 'Remind me'}</span>
      </Button>
      <Button variant="secondary" onClick={copyReferral} className="text-meta">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="text-primary"
        >
          <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
        </svg>
        <span>{copied ? 'Link copied' : 'Referral link'}</span>
      </Button>
    </div>
  );
}
