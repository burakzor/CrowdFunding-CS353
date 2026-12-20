import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface InlineMessageProps {
  children: ReactNode;
  /** `error` is announced immediately (role="alert"); the others politely (role="status"). */
  tone?: 'info' | 'error' | 'success';
  className?: string;
}

const TONE = {
  info: 'bg-mist text-slate',
  error: 'border border-danger-border bg-danger-tint text-danger-ink',
  success: 'border border-primary-border bg-primary-wash text-primary',
} as const;

/** A short inline status line: loading, empty, saved or failed. */
export default function InlineMessage({ children, tone = 'info', className }: InlineMessageProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex flex-wrap items-center gap-x-3 gap-y-1 rounded-field px-4 py-3 text-sm', TONE[tone], className)}
    >
      {children}
    </div>
  );
}
