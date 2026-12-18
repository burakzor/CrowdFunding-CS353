import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export type BadgeTone = 'success' | 'amber' | 'info' | 'neutral' | 'danger' | 'ink' | 'white' | 'solid' | 'amber-solid' | 'neutral-strong';

interface BadgeProps {
  tone?: BadgeTone;
  size?: 'sm' | 'md';
  /** `pill` = fully rounded status pill; `tag` = small rounded rectangle (roles, labels). */
  shape?: 'pill' | 'tag';
  /** Leading status dot (e.g. "● Live"). */
  dot?: boolean;
  children: ReactNode;
  className?: string;
}

const TONE: Record<BadgeTone, string> = {
  success: 'bg-primary-tint text-primary',
  amber: 'bg-amber-tint text-amber-text',
  info: 'bg-info-tint text-info',
  neutral: 'bg-subtle text-slate',
  danger: 'bg-danger-tint text-danger',
  ink: 'bg-ink text-surface',
  white: 'bg-surface text-ink',
  solid: 'bg-primary text-surface',
  'amber-solid': 'bg-amber text-ink',
  'neutral-strong': 'bg-subtle text-body',
};

const DOT: Record<BadgeTone, string> = {
  success: 'bg-primary',
  amber: 'bg-amber-text',
  info: 'bg-info',
  neutral: 'bg-muted',
  danger: 'bg-danger',
  ink: 'bg-surface',
  white: 'bg-ink',
  solid: 'bg-surface',
  'amber-solid': 'bg-ink',
  'neutral-strong': 'bg-body',
};

const SIZE = {
  sm: 'px-2.5 py-0.5 text-xs font-bold',
  md: 'px-2.5 py-1 text-meta font-semibold',
} as const;

export default function Badge({ tone = 'neutral', size = 'sm', shape = 'pill', dot = false, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex flex-none items-center gap-1.5 whitespace-nowrap',
        shape === 'pill' ? 'rounded-full' : 'rounded-md',
        TONE[tone],
        SIZE[size],
        className,
      )}
    >
      {dot ? <span aria-hidden="true" className={cn('size-1.5 rounded-full', DOT[tone])} /> : null}
      {children}
    </span>
  );
}
