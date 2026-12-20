import Link from 'next/link';

import Badge from '@/components/ui/Badge';
import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';

import { CAMPAIGN_STATUS } from '../_lib/constants';
import type { MyCampaign } from '../_lib/schemas';
import { campaignSummary } from '../_lib/utils';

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
          <div className="flex gap-2.5">
            <ButtonLink href={routes.editCampaign(campaign.campaignId)}>Edit and resubmit</ButtonLink>
          </div>
        </>
      ) : null}
      {campaign.status === 'DRAFT' ? (
        <div key="draft" className="flex gap-2.5">
          <ButtonLink href={routes.editCampaign(campaign.campaignId)}>Edit draft</ButtonLink>
        </div>
      ) : null}
      {campaign.status === 'PENDING_REVIEW' ? (
        <p className="m-0 rounded-xl bg-amber-tint px-4 py-3.5 text-sm leading-normal text-amber-ink">
          An administrator will approve or reject it. You can still edit the goal and deadline until it goes live.
        </p>
      ) : null}
    </Card>
  );
}
