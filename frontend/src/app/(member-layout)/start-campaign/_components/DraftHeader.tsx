import type { CampaignStatus } from '@/lib/campaigns/schemas';
import { cn } from '@/lib/cn';

interface DraftHeaderProps {
  status: CampaignStatus;
}

const STATUS_BADGE: Record<CampaignStatus, { label: string; className: string }> = {
  DRAFT: { label: 'Draft', className: 'bg-subtle text-body' },
  REJECTED: { label: 'Rejected', className: 'bg-danger-tint text-danger' },
  PENDING_REVIEW: { label: 'Pending review', className: 'bg-amber-tint text-amber-text' },
  LIVE: { label: 'Live', className: 'bg-primary-tint text-primary' },
  SUCCESSFUL: { label: 'Successful', className: 'bg-primary-tint text-primary' },
  FAILED: { label: 'Failed', className: 'bg-subtle text-slate' },
  SUSPENDED: { label: 'Suspended', className: 'bg-danger-tint text-danger' },
};

/** Page title, status explainer, and real campaign status pill. */
export default function DraftHeader({ status }: DraftHeaderProps) {
  const badge = STATUS_BADGE[status];
  const editable = status === 'DRAFT' || status === 'REJECTED';

  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="flex flex-col gap-2">
        <h1 className="m-0 font-display text-3xl font-bold tracking-tight lg:text-display">Start a campaign</h1>
        <p className="m-0 max-w-170 text-base text-slate">
          {editable
            ? 'Your campaign is saved as a draft. When you submit it, an administrator reviews it before it goes live. The goal and deadline can’t change after launch.'
            : 'This campaign is read-only in its current status. You can review its details below or return to My campaigns.'}
        </p>
      </div>
      <span className={cn('rounded-full px-3 py-1.5 text-meta font-bold whitespace-nowrap', badge.className)}>
        {badge.label}
      </span>
    </div>
  );
}
