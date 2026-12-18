import { cn } from '@/lib/cn';

import { SORT_OPTIONS } from '../_lib/constants';
import type { SortKey } from '../_lib/types';

interface SortControlProps {
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
}

/** Desktop segmented control: Newest / Ending soon / Most funded. */
export default function SortControl({ sort, onSortChange }: SortControlProps) {
  return (
    <div role="group" aria-label="Sort campaigns" className="flex items-center gap-1 rounded-xl border border-line bg-surface p-1">
      <span className="px-2 text-meta text-slate">Sort</span>
      {SORT_OPTIONS.map((option) => {
        const on = option.value === sort;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={() => onSortChange(option.value)}
            className={cn(
              'h-9 cursor-pointer rounded-lg border-0 px-3.5 text-sm font-semibold',
              on ? 'bg-ink text-surface' : 'bg-transparent text-ink hover:bg-subtle',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
