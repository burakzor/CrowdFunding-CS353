'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';

import Badge from '@/components/ui/Badge';
import ImagePlaceholder from '@/components/ui/ImagePlaceholder';
import ProgressBar from '@/components/ui/ProgressBar';
import { routes } from '@/constants/routes';
import { exploreCampaigns } from '@/lib/campaigns/api';
import { toneForId } from '@/lib/campaigns/mappers';
import { formatCurrency, formatNumber, percentOf } from '@/lib/format';
import { queryKeys } from '@/lib/http/query-keys';

/** Large hero card linking to the top live funded campaign from `GET /api/campaigns`. */
export default function FeaturedCampaignCard() {
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.campaigns.explore({ sort: 'MOST_FUNDED', page: 0, size: 1 }),
    queryFn: () => exploreCampaigns({ sort: 'MOST_FUNDED', page: 0, size: 1 }),
  });

  const campaign = data?.items[0];

  if (isLoading) {
    return (
      <div className="flex min-h-96 flex-col overflow-hidden rounded-panel border border-line bg-surface shadow-hero">
        <div className="aspect-16/10 bg-mist" />
        <div className="flex flex-col gap-3 p-6">
          <div className="h-7 w-3/4 rounded-md bg-mist" />
          <div className="h-4 w-1/2 rounded-md bg-mist" />
        </div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="flex flex-col gap-3 rounded-panel border border-line bg-surface p-8 text-center shadow-hero">
        <strong className="font-display text-xl">No live campaigns yet</strong>
        <span className="text-sm text-slate">Start a campaign or explore upcoming projects.</span>
      </div>
    );
  }

  const days = campaign.daysLeft ?? 0;
  const stats = [
    { value: formatCurrency(campaign.currentAmount), label: `of ${formatCurrency(campaign.fundingGoal)} goal` },
    { value: formatNumber(campaign.backerCount), label: campaign.backerCount === 1 ? 'backer' : 'backers' },
    { value: String(days), label: days === 1 ? 'day to go' : 'days to go' },
  ];

  return (
    <Link
      href={routes.campaign(campaign.campaignId)}
      className="flex flex-col overflow-hidden rounded-panel border border-line bg-surface text-ink no-underline shadow-hero transition duration-200 hover:-translate-y-0.5 hover:text-ink hover:shadow-card-hover"
    >
      <ImagePlaceholder tone={toneForId(campaign.campaignId)} className="relative flex aspect-16/10 items-start justify-between p-4">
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
          <span className="line-clamp-2 text-sm text-slate">{`by ${campaign.creatorName} · ${campaign.description}`}</span>
        </div>
        <ProgressBar value={percentOf(campaign.currentAmount, campaign.fundingGoal)} size="md" label="Funding progress" />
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
