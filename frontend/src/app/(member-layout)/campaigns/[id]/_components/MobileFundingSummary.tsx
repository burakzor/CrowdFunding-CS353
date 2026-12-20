import ProgressBar from '@/components/ui/ProgressBar';
import { formatCurrency, formatNumber, percentOf } from '@/lib/format';

import type { CampaignDetail } from '../../_lib/types';
import MobileFundingActions from './MobileFundingActions';

interface MobileFundingSummaryProps {
  campaign: CampaignDetail;
}

/** Phone version of the funding aside: compact totals, three stats and reminder / referral buttons. */
export default function MobileFundingSummary({ campaign }: MobileFundingSummaryProps) {
  const { summary } = campaign;
  const pct = percentOf(summary.pledged, summary.goal);
  const stats = [
    { label: 'funded', value: `${pct}%` },
    { label: 'backers', value: formatNumber(campaign.backers) },
    { label: summary.daysLeft === 1 ? 'day to go' : 'days to go', value: String(summary.daysLeft) },
  ];

  return (
    <section
      aria-label="Funding status"
      className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4.5"
    >
      <div className="flex items-baseline gap-2">
        <span className="font-display text-3xl font-bold text-primary" translate="no">
          {formatCurrency(summary.pledged)}
        </span>
        <span className="text-meta text-slate">{`of ${formatCurrency(summary.goal)}`}</span>
      </div>
      <ProgressBar value={pct} size="md" label="Funding progress" />
      <dl className="m-0 grid grid-cols-3 gap-2">
        {stats.map((stat) => (
          <div key={stat.label} className="flex flex-col-reverse">
            <dt className="text-xs text-slate">{stat.label}</dt>
            <dd className="m-0 text-lg font-bold" translate="no">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>
      <MobileFundingActions campaignId={campaign.summary.id} referralLink={campaign.referralLink} />
    </section>
  );
}
