import Select from '@/components/ui/Select';

import { SORT_OPTIONS } from '../_lib/constants';
import type { SortKey } from '../_lib/types';

interface SortSelectProps {
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
}

function toSortKey(value: string) {
  return SORT_OPTIONS.find((option) => option.value === value)?.value;
}

/** Phone sort control: a compact native select. */
export default function SortSelect({ sort, onSortChange }: SortSelectProps) {
  return (
    <label className="flex items-center gap-2 text-sm text-slate">
      <span>Sort</span>
      <Select
        value={sort}
        onChange={(event) => {
          const next = toSortKey(event.target.value);
          if (next) onSortChange(next);
        }}
        className="border-line-strong font-semibold"
      >
        {SORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </Select>
    </label>
  );
}
