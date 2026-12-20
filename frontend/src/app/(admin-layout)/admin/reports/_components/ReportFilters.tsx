import PillToggle from '@/components/ui/PillToggle';

import { REPORT_FILTERS } from '../_lib/constants';
import type { DeliveryReport } from '../_lib/schemas';
import type { ReportFilter } from '../_lib/types';
import { matchesFilter } from '../_lib/utils';

interface ReportFiltersProps {
  reports: DeliveryReport[];
  filter: ReportFilter;
  onFilterChange: (filter: ReportFilter) => void;
}

export default function ReportFilters({ reports, filter, onFilterChange }: ReportFiltersProps) {
  return (
    <div role="tablist" aria-label="Filter reports" className="flex flex-wrap gap-1.5">
      {REPORT_FILTERS.map((option) => {
        const count = reports.filter((r) => matchesFilter(r, option.value)).length;
        return (
          <PillToggle
            key={option.value}
            selected={option.value === filter}
            onSelect={() => onFilterChange(option.value)}
          >
            {`${option.label} · ${count}`}
          </PillToggle>
        );
      })}
    </div>
  );
}
