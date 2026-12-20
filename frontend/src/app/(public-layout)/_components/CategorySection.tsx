'use client';

import Link from 'next/link';

import { routes } from '@/constants/routes';
import { useCategories } from '@/hooks/useCatalog';

/** "Browse by category" chips loaded from `GET /api/categories`; each opens Explore filtered. */
export default function CategorySection() {
  const { data: categories } = useCategories();
  const topLevel = categories ?? [];

  return (
    <section className="px-6 pb-18">
      <div className="mx-auto flex max-w-page flex-col gap-5">
        <h2 className="m-0 font-display text-title font-bold tracking-tight">Browse by category</h2>
        <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
          {topLevel.map((category) => (
            <li key={category.categoryId}>
              <Link
                href={`${routes.explore}?categoryId=${category.categoryId}`}
                className="inline-flex rounded-full border border-line-strong bg-surface px-4.5 py-3 text-ui font-medium text-ink no-underline transition-colors hover:border-primary hover:text-primary"
              >
                {category.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
