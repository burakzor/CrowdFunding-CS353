import { cn } from '@/lib/cn';

import type { ActiveFilter, FilterKey } from '../_lib/types';

interface ActiveFilterChipsProps {
  filters: ActiveFilter[];
  onRemove: (key: FilterKey) => void;
  className?: string;
}

/** Removable chips for the filters that differ from the defaults. */
export default function ActiveFilterChips({ filters, onRemove, className }: ActiveFilterChipsProps) {
  return (
    <ul className={cn('m-0 flex list-none flex-wrap items-center gap-1.5 p-0 nav:gap-2', className)}>
      {filters.map((filter) => (
        <li key={filter.key}>
          <button
            type="button"
            onClick={() => onRemove(filter.key)}
            aria-label={`Remove filter ${filter.label}`}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-primary-border bg-primary-tint pr-2.5 pl-3 text-meta font-semibold text-primary"
          >
            <span>{filter.label}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </li>
      ))}
    </ul>
  );
}
