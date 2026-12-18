import Link from 'next/link';

import Badge from '@/components/ui/Badge';
import ImagePlaceholder from '@/components/ui/ImagePlaceholder';
import ProgressBar from '@/components/ui/ProgressBar';
import { routes } from '@/constants/routes';
import { formatCurrency, formatNumber, percentOf } from '@/lib/format';
import { findSampleCampaign } from '@/lib/sample-data/campaigns';

import { FEATURED_CAMPAIGN } from '../_lib/sample-data';

/** Large hero card linking to the featured campaign (Lumen in the design). */
export default function FeaturedCampaignCard() {
  const campaign = findSampleCampaign(FEATURED_CAMPAIGN.slug);
  // Critical hero data: fail loudly (error.tsx) instead of rendering a partial card.
  if (!campaign) throw new Error(`Featured campaign "${FEATURED_CAMPAIGN.slug}" is missing`);

  const stats = [
    { value: formatCurrency(campaign.pledged), label: `of ${formatCurrency(campaign.goal)} goal` },
    { value: formatNumber(FEATURED_CAMPAIGN.backers), label: 'backers' },
    { value: String(campaign.daysLeft), label: 'days to go' },
  ];

  return (
    <Link
      href={routes.campaign(campaign.slug)}
      className="flex flex-col overflow-hidden rounded-panel border border-line bg-surface text-ink no-underline shadow-hero transition duration-200 hover:-translate-y-0.5 hover:text-ink hover:shadow-card-hover"
    >
      <ImagePlaceholder tone={campaign.tone} className="relative flex aspect-16/10 items-start justify-between p-4">
        <Badge tone="ink" className="px-3 py-1.5 font-semibold">
          Featured
        </Badge>
        <Badge tone="white" className="px-3 py-1.5 font-semibold">
          {campaign.category}
        </Badge>
        <span className="absolute inset-x-0 bottom-4 text-center text-meta text-tone-sage-text">Campaign image</span>
      </ImagePlaceholder>
      <div className="flex flex-col gap-4 p-6">
        <div className="flex flex-col gap-1.5">
          <h2 className="m-0 font-display text-2xl leading-tight font-bold tracking-tight">{campaign.title}</h2>
          <span className="text-sm text-slate">{`by ${campaign.creator} · ${FEATURED_CAMPAIGN.tagline}`}</span>
        </div>
        <ProgressBar value={percentOf(campaign.pledged, campaign.goal)} size="md" label="Funding progress" />
        <dl className="m-0 grid grid-cols-3 gap-3">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse gap-0.5">
              <dt className="text-meta text-slate">{stat.label}</dt>
              <dd className="m-0 font-display text-title-sm font-bold" translate="no">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Link>
  );
}
