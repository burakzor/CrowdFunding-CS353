import Link from 'next/link';

import Avatar from '@/components/ui/Avatar';
import Badge, { type BadgeTone } from '@/components/ui/Badge';
import { routes } from '@/constants/routes';
import type { CampaignStatus } from '@/lib/campaigns/schemas';

import type { CampaignDetail } from '../../_lib/types';
import FollowButton from './FollowButton';

interface CampaignHeaderProps {
  campaign: CampaignDetail;
  status?: CampaignStatus;
}

const STATUS_BADGE: Record<CampaignStatus, { label: string; tone: BadgeTone; dot?: boolean }> = {
  LIVE: { label: 'Live', tone: 'success', dot: true },
  SUCCESSFUL: { label: 'Funded', tone: 'success' },
  DRAFT: { label: 'Draft', tone: 'neutral' },
  PENDING_REVIEW: { label: 'Pending review', tone: 'amber' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  FAILED: { label: 'Ended — not funded', tone: 'neutral' },
  SUSPENDED: { label: 'Suspended', tone: 'danger' },
};

function categoryLabel({ summary, subcategory }: CampaignDetail) {
  return subcategory === summary.category ? summary.category : `${summary.category} · ${subcategory}`;
}

/** Status and category pills, title, tagline and the creator chip with a Follow toggle. */
export default function CampaignHeader({ campaign, status = 'LIVE' }: CampaignHeaderProps) {
  const { summary, creator } = campaign;
  const campaignsLabel = creator.campaignCount === 1 ? 'Creator · 1 campaign' : `Creator · ${creator.campaignCount} campaigns`;
  const badge = STATUS_BADGE[status];

  return (
    <div className="flex flex-col gap-3.5 bg-surface px-4 py-5 md:flex-row md:flex-wrap md:items-end md:justify-between md:gap-5 md:bg-transparent md:p-0">
      <div className="flex max-w-190 flex-col gap-3.5 md:gap-3">
        <div className="flex flex-wrap gap-2">
          <Badge tone={badge.tone} size="md" dot={badge.dot}>
            {badge.label}
          </Badge>
          <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-meta font-medium">
            {categoryLabel(campaign)}
          </span>
        </div>
        <h1 className="m-0 font-display text-title leading-tight font-bold tracking-display md:text-display xl:text-5xl xl:leading-none">
          {summary.title}
        </h1>
        <p className="m-0 text-ui leading-normal text-body md:text-lg">{campaign.tagline}</p>
      </div>
      <div className="flex items-center gap-3 md:rounded-tile md:border md:border-line md:bg-surface md:py-2.5 md:pr-2.5 md:pl-3">
        <Avatar initials={creator.initials} tone="ink" size="lg" />
        <div className="flex flex-1 flex-col gap-0.5 md:pr-2">
          <Link href={routes.creator(creator.id)} className="text-ui font-semibold text-ink hover:text-primary">
            {creator.name}
          </Link>
          <span className="text-meta text-slate">{campaignsLabel}</span>
        </div>
        <FollowButton creatorId={creator.id} creatorName={creator.name} />
      </div>
    </div>
  );
}
