import Link from 'next/link';

import ButtonLink from '@/components/ui/ButtonLink';
import ProgressBar from '@/components/ui/ProgressBar';
import { routes } from '@/constants/routes';
import { formatCurrency, formatNumber, percentOf } from '@/lib/format';

import type { CampaignDetail } from '../../_lib/types';
import DeadlineReminder from './DeadlineReminder';
import ReferralLink from './ReferralLink';

interface FundingPanelProps {
  campaign: CampaignDetail;
  /** When set, disables "Back this campaign" and displays why (from `/eligibility` C7 or existing pledge). */
  backBlockedReason?: string | null;
  /** True when the signed-in member has already pledged to this campaign. */
  alreadyBacked?: boolean;
}

/** Desktop funding aside: total, progress, backers, days left, back button, reminder and referral link. */
export default function FundingPanel({ campaign, backBlockedReason, alreadyBacked }: FundingPanelProps) {
  const { summary } = campaign;
  const pct = percentOf(summary.pledged, summary.goal);

  return (
    <aside
      aria-label="Funding status"
      className="hidden shrink grow basis-90 flex-col gap-5 rounded-panel border border-line bg-surface p-7 md:flex"
    >
      <div className="flex flex-col gap-1">
        <span className="font-display text-display font-bold tracking-tight text-primary" translate="no">
          {formatCurrency(summary.pledged)}
        </span>
        <span className="text-ui text-slate">{`pledged of ${formatCurrency(summary.goal)} goal`}</span>
      </div>
      <div className="flex flex-col gap-2">
        <ProgressBar value={pct} size="lg" label="Funding progress" />
        <span className="text-meta font-semibold text-primary">{`${pct}% funded`}</span>
      </div>
      <div className="grid grid-cols-2 gap-4 border-y border-line py-4">
        <div className="flex flex-col gap-0.5">
          <span className="font-display text-2xl font-bold" translate="no">
            {formatNumber(campaign.backers)}
          </span>
          <span className="text-sm text-slate">backers</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="font-display text-2xl font-bold" translate="no">
            {String(summary.daysLeft)}
          </span>
          <span className="text-sm text-slate">{summary.daysLeft === 1 ? 'day to go' : 'days to go'}</span>
        </div>
      </div>
      {backBlockedReason ? (
        <div key="blocked" className="flex flex-col gap-2">
          <button
            type="button"
            disabled
            className="h-13 w-full cursor-not-allowed rounded-xl border border-dashed border-field bg-mist text-ui font-semibold text-slate"
          >
            {alreadyBacked ? 'Already backed' : 'Back this campaign'}
          </button>
          <span className="text-center text-meta font-medium text-amber-text">{backBlockedReason}</span>
          {alreadyBacked ? (
            <Link
              href={routes.myPledges}
              className="text-center text-meta font-semibold text-primary no-underline hover:underline"
            >
              View your pledge →
            </Link>
          ) : null}
        </div>
      ) : (
        <ButtonLink key="enabled" href="#rewards" size="xl">
          Back this campaign
        </ButtonLink>
      )}
      <DeadlineReminder campaignId={summary.id} endsAt={campaign.endsAt} />
      <ReferralLink link={campaign.referralLink} />
    </aside>
  );
}
