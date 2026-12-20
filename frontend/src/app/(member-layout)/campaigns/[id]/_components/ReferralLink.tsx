'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

interface ReferralLinkProps {
  link: string;
}

/** Read-only referral link with a Copy button. */
export default function ReferralLink({ link }: ReferralLinkProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-semibold">Your referral link</span>
      <div className="flex gap-2">
        <Input readOnly value={link} aria-label="Referral link" className="flex-1 border-line-strong" />
        <Button variant="secondary" onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <span className="text-meta leading-normal text-slate">
        You earn credit when someone backs through your link and the campaign is funded.
      </span>
    </div>
  );
}
