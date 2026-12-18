import PillToggle from '@/components/ui/PillToggle';

import { CATEGORY_OPTIONS } from '../_lib/constants';
import type { CategoryFilter } from '../_lib/types';

interface CategoryChipStripProps {
  selected: CategoryFilter;
  onSelect: (category: CategoryFilter) => void;
}

/** Phone-only, horizontally scrolling category pills under the page header. */
export default function CategoryChipStrip({ selected, onSelect }: CategoryChipStripProps) {
  return (
    <div className="border-b border-line bg-surface pb-4 nav:hidden">
      <ul aria-label="Categories" className="m-0 flex list-none gap-2 overflow-x-auto px-4 py-0">
        {CATEGORY_OPTIONS.map((option) => (
          <li key={option.value} className="flex-none">
            <PillToggle role="button" selected={option.value === selected} onSelect={() => onSelect(option.value)}>
              {option.value === 'All' ? 'All' : option.label}
            </PillToggle>
          </li>
        ))}
      </ul>
    </div>
  );
}
