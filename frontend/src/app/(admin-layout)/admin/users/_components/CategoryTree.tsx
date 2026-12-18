import { cn } from '@/lib/cn';

import type { Category } from '../_lib/types';
import { campaignCountLabel, orderCategoryTree } from '../_lib/utils';

interface CategoryTreeProps {
  categories: Category[];
}

/** Two-level category list: top-level rows on mist, subcategories indented. */
export default function CategoryTree({ categories }: CategoryTreeProps) {
  return (
    <ul className="m-0 flex list-none flex-col overflow-hidden rounded-xl border border-line p-0">
      {orderCategoryTree(categories).map((category) => {
        const child = category.parent !== null;
        return (
          <li
            key={category.name}
            className={cn(
              'flex items-center gap-2.5 border-b border-line py-2.5 pr-3.5 last:border-b-0',
              child ? 'bg-surface pl-9' : 'bg-mist pl-3.5',
            )}
          >
            <span className={cn('flex-1 text-sm', child ? 'font-medium' : 'font-bold')}>{category.name}</span>
            <span className="text-meta text-slate">{campaignCountLabel(category.campaigns)}</span>
          </li>
        );
      })}
    </ul>
  );
}
