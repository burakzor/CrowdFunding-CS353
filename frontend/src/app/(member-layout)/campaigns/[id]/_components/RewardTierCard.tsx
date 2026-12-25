import Badge from '@/components/ui/Badge';
import ButtonLink from '@/components/ui/ButtonLink';
import Eyebrow from '@/components/ui/Eyebrow';
import { routes } from '@/constants/routes';
import { cn } from '@/lib/cn';
import { formatCurrency } from '@/lib/format';

import type { RewardTierView } from '../_lib/utils';

interface RewardTierCardProps {
  campaignId: number;
  view: RewardTierView;
  referrerId?: string | null;
  regionId?: number | null;
}

function itemsLine(view: RewardTierView) {
  return view.tier.items
    .map((item) => `${item.qty}× ${item.name}${item.kind === 'Digital' ? ' (digital)' : ''}`)
    .join(' · ');
}

function buildPledgeHref(
  campaignId: number,
  tierId: string,
  regionId?: number | null,
  referrerId?: string | null,
) {
  const params = new URLSearchParams({ tier: tierId });
  if (regionId !== undefined && regionId !== null && regionId > 0) {
    params.set('region', String(regionId));
  }
  if (referrerId) {
    params.set('ref', referrerId);
  }
  return `${routes.pledge(campaignId)}?${params.toString()}`;
}

/** One reward tier: price, contents, remaining / shipping / delivery / backers, and the select action. */
export default function RewardTierCard({ campaignId, view, referrerId, regionId }: RewardTierCardProps) {
  const { tier, available } = view;
  const highlighted = tier.popular && available;
  const pledgeHref = buildPledgeHref(campaignId, tier.id, regionId, referrerId);

  return (
    <article
      className={cn(
        'flex flex-col gap-2.5 rounded-tile border bg-surface p-4 md:gap-3.5 md:rounded-2xl md:p-5.5',
        highlighted ? 'border-primary' : 'border-line',
        !available && 'opacity-72',
      )}
    >
      <div className="flex items-start justify-between gap-2 md:gap-3">
        <div className="flex flex-col gap-0.5 md:gap-1">
          <h3 className="m-0 font-display text-body-lg font-bold md:text-lg">{tier.name}</h3>
          <span className="text-meta text-slate md:text-sm">
            Pledge <strong className="text-ink" translate="no">{formatCurrency(tier.minPledge)}</strong> or more
          </span>
        </div>
        {view.badge === 'sold-out' ? (
          <Badge tone="neutral" shape="tag">
            Sold out
          </Badge>
        ) : null}
        {view.badge === 'popular' ? (
          <Badge tone="amber" shape="tag">
            Most popular
          </Badge>
        ) : null}
      </div>
      {/* Phones show the contents and facts as compact text lines (MobileCampaign). */}
      <p className="m-0 text-meta leading-normal text-body md:hidden">{itemsLine(view)}</p>
      <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-xs text-slate md:hidden">
        <span>{view.remainingLabel}</span>
        <span>{`Shipping ${view.shippingLabel}`}</span>
        <span>{`Est. ${tier.estimatedDelivery}`}</span>
      </div>
      <div className="hidden flex-col gap-2 md:flex">
        <Eyebrow>Includes</Eyebrow>
        <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
          {tier.items.map((item) => (
            <li key={item.name} className="flex items-center gap-2.5 text-sm">
              <span className="min-w-7 font-bold text-primary">{`${item.qty}×`}</span>
              <span className="flex-1">{item.name}</span>
              <span className="text-xs text-slate">{item.kind}</span>
            </li>
          ))}
        </ul>
      </div>
      <dl className="m-0 hidden grid-cols-2 gap-2.5 rounded-field bg-mist p-3 text-meta md:grid">
        <div className="flex flex-col gap-0.5">
          <dt className="text-slate">Remaining</dt>
          <dd className="m-0 font-semibold">{view.remainingLabel}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-slate">Shipping</dt>
          <dd className={cn('m-0 font-semibold', view.ships ? 'text-ink' : 'text-amber-text')}>{view.shippingLabel}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-slate">Est. delivery</dt>
          <dd className="m-0 font-semibold">{tier.estimatedDelivery}</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="text-slate">Backers</dt>
          <dd className="m-0 font-semibold">{view.backersLabel}</dd>
        </div>
      </dl>
      {available ? (
        <ButtonLink key="select" href={pledgeHref} size="lg">
          Select this reward
        </ButtonLink>
      ) : (
        <button
          key="blocked"
          type="button"
          disabled
          className="h-12 cursor-not-allowed rounded-field border border-dashed border-field bg-mist text-sm font-semibold text-slate"
        >
          {view.blockedReason}
        </button>
      )}
    </article>
  );
}
