import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface PillToggleProps {
  selected: boolean;
  onSelect: () => void;
  children: ReactNode;
  /** Use `tab` inside a `role="tablist"` container, `button` otherwise. */
  role?: 'tab' | 'button';
}

/** Rounded filter pill: Ink when selected, white with a border otherwise. */
export default function PillToggle({ selected, onSelect, children, role = 'tab' }: PillToggleProps) {
  return (
    <button
      type="button"
      role={role === 'tab' ? 'tab' : undefined}
      aria-selected={role === 'tab' ? selected : undefined}
      aria-pressed={role === 'button' ? selected : undefined}
      onClick={onSelect}
      className={cn(
        'h-10 cursor-pointer rounded-full border px-3.5 text-sm font-semibold',
        selected ? 'border-ink bg-ink text-surface' : 'border-line-strong bg-surface text-ink hover:border-ink',
      )}
    >
      {children}
    </button>
  );
}
