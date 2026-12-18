import Eyebrow from '@/components/ui/Eyebrow';
import { cn } from '@/lib/cn';

import type { FilterOption } from '../_lib/types';

interface FilterOptionGroupProps<T extends string | number> {
  title: string;
  options: FilterOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
}

/** One single-choice filter group (radio-style rows) of the filter panel. */
export default function FilterOptionGroup<T extends string | number>({
  title,
  options,
  selected,
  onSelect,
}: FilterOptionGroupProps<T>) {
  return (
    <div className="flex flex-col gap-1.5">
      <Eyebrow as="h3" className="mb-1 text-meta">
        {title}
      </Eyebrow>
      {options.map((option) => {
        const on = option.value === selected;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={on}
            onClick={() => onSelect(option.value)}
            className={cn(
              'flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg border-0 px-2.5 text-left text-ui text-ink',
              on ? 'bg-primary-tint font-semibold' : 'bg-transparent font-normal hover:bg-subtle',
            )}
          >
            <span
              aria-hidden="true"
              className={cn('size-4 flex-none rounded-full', on ? 'border-5 border-primary' : 'border-2 border-muted')}
            />
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
