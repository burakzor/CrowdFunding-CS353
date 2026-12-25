'use client';

import { useEffect, useRef, useState } from 'react';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

interface ReferralLinkProps {
  link: string;
}

const COPIED_RESET_MS = 2500;

/** Read-only referral link with a Copy button. */
export default function ReferralLink({ link }: ReferralLinkProps) {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  async function copy() {
    setCopyFailed(false);
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
      resetTimerRef.current = setTimeout(() => {
        resetTimerRef.current = null;
        setCopied(false);
      }, COPIED_RESET_MS);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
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
      {copyFailed ? (
        <span role="status" className="text-meta leading-normal text-amber-text">
          Could not copy automatically — select the link above to copy.
        </span>
      ) : null}
      <span className="text-meta leading-normal text-slate">
        You earn credit when someone backs through your link and the campaign is funded.
      </span>
    </div>
  );
}
