import Link from 'next/link';

import { routes } from '@/constants/routes';

interface CampaignBreadcrumbProps {
  category: string;
  subcategory: string;
  categoryId?: number;
  parentCategoryId?: number | null;
}

function categoryHref(id: number | null | undefined) {
  return id ? `${routes.explore}?categoryId=${id}` : routes.explore;
}

/** Explore / Category / Subcategory trail above the campaign title (desktop only, as in the design). */
export default function CampaignBreadcrumb({
  category,
  subcategory,
  categoryId,
  parentCategoryId,
}: CampaignBreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="hidden flex-wrap gap-2 text-sm text-slate md:flex">
      <Link href={routes.explore} className="no-underline">
        Explore
      </Link>
      <span aria-hidden="true">/</span>
      {subcategory === category ? (
        <Link href={categoryHref(categoryId)} className="no-underline">
          {category}
        </Link>
      ) : (
        <>
          <Link href={categoryHref(parentCategoryId ?? categoryId)} className="no-underline">
            {category}
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={categoryHref(categoryId)} className="no-underline">
            {subcategory}
          </Link>
        </>
      )}
    </nav>
  );
}
