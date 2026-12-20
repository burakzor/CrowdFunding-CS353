import Link from 'next/link';

import { routes } from '@/constants/routes';

interface CampaignBreadcrumbProps {
  category: string;
  subcategory: string;
}

/** Explore / Category / Subcategory trail above the campaign title (desktop only, as in the design). */
export default function CampaignBreadcrumb({ category, subcategory }: CampaignBreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className="hidden flex-wrap gap-2 text-sm text-slate md:flex">
      <Link href={routes.explore} className="no-underline">
        Explore
      </Link>
      <span aria-hidden="true">/</span>
      {subcategory === category ? (
        <span>{category}</span>
      ) : (
        <>
          <Link href={routes.explore} className="no-underline">
            {category}
          </Link>
          <span aria-hidden="true">/</span>
          <span>{subcategory}</span>
        </>
      )}
    </nav>
  );
}
