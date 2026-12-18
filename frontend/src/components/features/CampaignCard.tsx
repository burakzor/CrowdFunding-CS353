import Link from 'next/link';

import Badge from '@/components/ui/Badge';
import ImagePlaceholder from '@/components/ui/ImagePlaceholder';
import ProgressBar from '@/components/ui/ProgressBar';
import { routes } from '@/constants/routes';
import { cn } from '@/lib/cn';
import { daysLeftLabel, formatCurrency, isUrgent, percentOf } from '@/lib/format';
import type { CampaignSummary } from '@/lib/sample-data/types';

interface CampaignCardProps {
  campaign: CampaignSummary;
  /**
   * `compact` (Home "Ending soon"): no blurb, no goal.
   * `detailed` (Explore): blurb, goal and "Funded" badge from the 900px `nav` breakpoint up; on phones it
   * collapses to the MobileExplore card (16:9 image, 17px title, no blurb, no goal).
   */
  variant?: 'compact' | 'detailed';
}

export default function CampaignCard({ campaign, variant = 'detailed' }: CampaignCardProps) {
  const pct = percentOf(campaign.pledged, campaign.goal);
  const detailed = variant === 'detailed';
  const funded = pct >= 100;
  const urgent = isUrgent(campaign.daysLeft);

  return (
    <Link
      href={routes.campaign(campaign.slug)}
      className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface text-ink no-underline transition duration-200 hover:-translate-y-0.5 hover:text-ink hover:shadow-card-hover"
    >
      <ImagePlaceholder
        tone={campaign.tone}
        className={cn('flex items-end justify-between p-3', detailed ? 'aspect-video nav:aspect-16/10' : 'aspect-16/10')}
      >
        <Badge tone="white" className="font-semibold">
          {campaign.category}
        </Badge>
        {detailed && funded ? (
          <Badge tone="solid" className="font-semibold">
            Funded
          </Badge>
        ) : null}
      </ImagePlaceholder>
      <div className="flex flex-1 flex-col gap-2.5 px-4.5 pt-4 pb-4.5">
        <div className="flex flex-col gap-1">
          <h3 className={cn('m-0 font-display leading-snug font-semibold', detailed ? 'text-body-lg nav:text-lg' : 'text-lg')}>
            {campaign.title}
          </h3>
          <span className="text-meta text-slate">{`by ${campaign.creator}`}</span>
        </div>
        {detailed ? <p className="m-0 hidden text-sm leading-normal text-body nav:block">{campaign.blurb}</p> : null}
        <div className="mt-auto flex flex-col gap-2 pt-1">
          <ProgressBar value={pct} label="Funding progress" />
          <div className="flex justify-between gap-2 text-meta">
            <span>
              <strong className="font-semibold" translate="no">
                {formatCurrency(campaign.pledged)}
              </strong>{' '}
              <span className={cn('text-slate', detailed && 'nav:hidden')}>{`· ${pct}%`}</span>
              {detailed ? (
                <span className="hidden text-slate nav:inline">{`· ${pct}% of ${formatCurrency(campaign.goal)}`}</span>
              ) : null}
            </span>
            <span className={cn('font-semibold whitespace-nowrap', urgent ? 'text-amber-text' : 'text-slate')}>
              {daysLeftLabel(campaign.daysLeft)}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
