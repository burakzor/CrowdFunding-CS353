import PillToggle from '@/components/ui/PillToggle';

import { FILTERS } from '../_lib/constants';
import type { PledgeFilter } from '../_lib/types';

interface PledgeFiltersProps {
  selected: PledgeFilter;
  onSelect: (filter: PledgeFilter) => void;
}

/** All / Held / Collected / Released filter pills. */
export default function PledgeFilters({ selected, onSelect }: PledgeFiltersProps) {
  return (
    <div role="tablist" aria-label="Filter pledges" className="flex flex-wrap gap-1.5">
      {FILTERS.map((filter) => (
        <PillToggle key={filter.id} selected={filter.id === selected} onSelect={() => onSelect(filter.id)}>
          {filter.label}
        </PillToggle>
      ))}
    </div>
  );
}
