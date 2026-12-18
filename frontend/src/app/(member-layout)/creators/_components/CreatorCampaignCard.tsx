import Link from 'next/link';

import ProgressBar from '@/components/ui/ProgressBar';
import { cn } from '@/lib/cn';
import { formatCurrency, percentOf } from '@/lib/format';
import type { Tone } from '@/lib/sample-data/types';

import type { CreatorCampaign } from '../_lib/types';

interface CreatorCampaignCardProps {
  campaign: CreatorCampaign;
}

/** Plain tone block (no hatching) used as the card image in the design. */
const COVER: Record<Tone, string> = {
  sage: 'bg-tone-sage',
  blue: 'bg-tone-blue',
  sand: 'bg-tone-sand',
  rose: 'bg-tone-rose',
  olive: 'bg-tone-olive',
  lilac: 'bg-tone-lilac',
  peach: 'bg-tone-peach',
  sky: 'bg-tone-sky',
  moss: 'bg-tone-moss',
  wheat: 'bg-tone-wheat',
};

/** Campaign card on the creator profile: status pill, blurb, progress and time left / ended date. */
export default function CreatorCampaignCard({ campaign }: CreatorCampaignCardProps) {
  const live = campaign.status === 'live';
  const pct = percentOf(campaign.raised, campaign.goal);

  return (
    <Link
      href={campaign.href}
      className="flex flex-col overflow-hidden rounded-card border border-line bg-surface text-ink no-underline transition duration-200 hover:-translate-y-0.5 hover:text-ink hover:shadow-card-hover"
    >
      <div className={cn('relative h-37.5', COVER[campaign.tone])}>
        <span
          className={cn(
            'absolute top-3 left-3 rounded-full bg-surface px-2.5 py-1 text-xs font-bold',
            live ? 'text-primary' : 'text-slate',
          )}
        >
          {campaign.statusLabel}
        </span>
      </div>
      <div className="flex flex-col gap-2 px-4.5 pt-4 pb-4.5">
        <strong className="text-base">{campaign.title}</strong>
        <span className="text-sm leading-normal text-body">{campaign.blurb}</span>
        <div className="mt-1">
          <ProgressBar value={pct} tone={live ? 'primary' : 'muted'} size="md" label="Funding progress" />
        </div>
        <div className="flex justify-between gap-2 text-meta text-slate">
          <span>
            <strong className="text-ink" translate="no">
              {formatCurrency(campaign.raised)}
            </strong>
            <span>{` · ${pct}% of ${formatCurrency(campaign.goal)}`}</span>
          </span>
          <span>{campaign.when}</span>
        </div>
      </div>
    </Link>
  );
}
