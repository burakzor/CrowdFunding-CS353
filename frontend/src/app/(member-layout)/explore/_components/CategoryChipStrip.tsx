import PillToggle from '@/components/ui/PillToggle';
import type { FlatCategory } from '@/lib/catalog/schemas';

import type { CategoryFilter } from '../_lib/types';

interface CategoryChipStripProps {
  categories: FlatCategory[];
  selected: CategoryFilter;
  onSelect: (category: CategoryFilter) => void;
}

/** Phone-only, horizontally scrolling category pills under the page header. */
export default function CategoryChipStrip({ categories, selected, onSelect }: CategoryChipStripProps) {
  const topLevel = categories.filter((cat) => cat.depth === 0);

  return (
    <div className="border-b border-line bg-surface pb-4 nav:hidden">
      <ul aria-label="Categories" className="m-0 flex list-none gap-2 overflow-x-auto px-4 py-0">
        <li className="flex-none">
          <PillToggle role="button" selected={selected === null} onSelect={() => onSelect(null)}>
            All
          </PillToggle>
        </li>
        {topLevel.map((category) => (
          <li key={category.categoryId} className="flex-none">
            <PillToggle
              role="button"
              selected={category.categoryId === selected}
              onSelect={() => onSelect(category.categoryId)}
            >
              {category.name}
            </PillToggle>
          </li>
        ))}
      </ul>
    </div>
  );
}
