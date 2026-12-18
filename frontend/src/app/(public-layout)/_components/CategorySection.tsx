import Link from 'next/link';

import { routes } from '@/constants/routes';
import { CATEGORIES } from '@/lib/sample-data/campaigns';

/** "Browse by category" chips; each chip opens Explore. */
export default function CategorySection() {
  return (
    <section className="px-6 pb-18">
      <div className="mx-auto flex max-w-page flex-col gap-5">
        <h2 className="m-0 font-display text-title font-bold tracking-tight">Browse by category</h2>
        <ul className="m-0 flex list-none flex-wrap gap-2.5 p-0">
          {CATEGORIES.map((category) => (
            <li key={category}>
              <Link
                href={routes.explore}
                className="inline-flex rounded-full border border-line-strong bg-surface px-4.5 py-3 text-ui font-medium text-ink no-underline transition-colors hover:border-primary hover:text-primary"
              >
                {category}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
