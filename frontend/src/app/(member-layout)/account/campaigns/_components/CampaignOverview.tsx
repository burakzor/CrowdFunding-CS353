import Link from 'next/link';

import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';

import { CAMPAIGN_STATUS } from '../_lib/constants';
import type { MyCampaign } from '../_lib/schemas';
import { campaignSummary } from '../_lib/utils';
import EditCampaignLink from './EditCampaignLink';

interface CampaignOverviewProps {
  campaign: MyCampaign;
}

/** Title, status and the status-specific note or action (Edit draft, rejection reason, pending review). */
export default function CampaignOverview({ campaign }: CampaignOverviewProps) {
  const status = CAMPAIGN_STATUS[campaign.status];

  return (
    <Card as="section" padding="none" className="flex flex-col gap-2.5 px-6 py-5.5">
      <div className="flex flex-wrap justify-between gap-2.5">
        <h2 className="m-0 font-display text-title-sm font-bold">
          <Link href={routes.campaign(campaign.campaignId)} className="text-ink no-underline hover:text-primary">
            {campaign.title}
          </Link>
        </h2>
        <Badge tone={status.tone} size="md" className="self-start">
          {status.label}
        </Badge>
      </div>
      <p className="m-0 text-ui leading-relaxed text-body">{campaignSummary(campaign)}</p>
      {campaign.status === 'REJECTED' ? (
        <>
          <div className="flex flex-col gap-1.5 rounded-xl border border-danger-border bg-danger-tint px-4 py-3.5 text-danger-ink">
            <strong className="text-sm">Reason from the administrator</strong>
            <span className="text-sm leading-normal">{campaign.rejectionReason ?? 'No reason was given.'}</span>
          </div>
          <EditCampaignLink campaign={campaign} label="Edit and resubmit" />
        </>
      ) : null}
      {campaign.status === 'DRAFT' ? (
        <EditCampaignLink key="draft" campaign={campaign} label="Edit draft" />
      ) : null}
      {campaign.status === 'PENDING_REVIEW' ? (
        <p className="m-0 rounded-xl bg-amber-tint px-4 py-3.5 text-sm leading-normal text-amber-ink">
          Editing is locked while an administrator reviews it. If it is rejected, you can change it and submit it again.
        </p>
      ) : null}
    </Card>
  );
}
