import type { ReactNode } from 'react';

import ImagePlaceholder from '@/components/ui/ImagePlaceholder';
import { cn } from '@/lib/cn';
import { formatCurrencyCents } from '@/lib/format';
import { toneForId } from '@/lib/tone';

import type { ConfirmState, PledgeCheck, PledgeQuote } from '../_lib/types';
import ConfirmAction from './ConfirmAction';
import PledgeChecks from './PledgeChecks';

interface PledgeSummaryProps {
  campaignId: number;
  quote: PledgeQuote;
  checks: PledgeCheck[];
  rewardMinimum: number;
  shippingLabel: string;
  /** Available wallet balance, or null while it loads / when signed out. */
  balance: number | null;
  campaignTitle: string;
  campaignName: string;
  creatorName: string;
  deadline: string;
  confirmState: ConfirmState;
  onConfirm: () => void;
  /** Check or confirm errors, shown above the confirm button. */
  notice?: ReactNode;
}

/** Pledge summary: totals, wallet hold, pledge checks and the confirm action (desktop/tablet). */
export default function PledgeSummary({
  campaignId,
  quote,
  checks,
  rewardMinimum,
  shippingLabel,
  balance,
  campaignTitle,
  campaignName,
  creatorName,
  deadline,
  confirmState,
  onConfirm,
  notice,
}: PledgeSummaryProps) {
  const unknown = '—';
  const total = quote.amount === null ? unknown : formatCurrencyCents(quote.amount);
  const after = balance === null ? null : quote.balanceAfter;

  return (
    <aside
      aria-label="Pledge summary"
      className="flex flex-col gap-3.5 rounded-tile border border-line bg-surface p-4 md:gap-4.5 md:rounded-2xl md:p-6 lg:w-90 lg:flex-none"
    >
      <h2 className="m-0 font-display text-body-lg font-semibold md:hidden">Summary</h2>
      <div className="hidden items-center gap-3.5 md:flex">
        <ImagePlaceholder tone={toneForId(campaignId)} className="h-14 w-18 flex-none rounded-field" />
        <div className="flex flex-col gap-0.5">
          <strong className="text-ui">{campaignTitle}</strong>
          <span className="text-meta text-slate">{`by ${creatorName} · ends ${deadline}`}</span>
        </div>
      </div>

      <dl className="m-0 flex flex-col gap-2 text-sm md:gap-2.5 md:border-t md:border-line md:pt-4 md:text-ui" translate="no">
        <div className="flex justify-between gap-3">
          <dt className="text-body">Reward minimum</dt>
          <dd className="m-0">{formatCurrencyCents(rewardMinimum)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-body">{`Shipping · ${shippingLabel}`}</dt>
          <dd className="m-0">{quote.ships ? formatCurrencyCents(quote.shipCost) : unknown}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-body">Extra support</dt>
          <dd className="m-0">{quote.extra === null ? unknown : formatCurrencyCents(quote.extra)}</dd>
        </div>
        <div className="flex justify-between gap-3 border-t border-line pt-2.5 text-base font-bold md:pt-3 md:text-lg">
          <dt>Total pledge</dt>
          <dd className="m-0 md:font-display">{total}</dd>
        </div>
      </dl>

      <div className="flex flex-col gap-1.5 rounded-field bg-mist p-3 text-meta md:gap-2 md:rounded-xl md:p-3.5 md:text-sm" translate="no">
        <div className="flex justify-between gap-3">
          <span className="text-body">Wallet available</span>
          <span className="font-semibold">{balance === null ? unknown : formatCurrencyCents(balance)}</span>
        </div>
        <div className="hidden justify-between gap-3 md:flex">
          <span className="text-body">Held for this pledge</span>
          <span className="font-semibold">{quote.amount === null ? unknown : `−${total}`}</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-body">
            <span className="md:hidden">Available after hold</span>
            <span className="hidden md:inline">Available after</span>
          </span>
          <span className={cn('font-bold', after !== null && after < 0 ? 'text-danger' : 'text-primary')}>
            {after === null ? unknown : formatCurrencyCents(after)}
          </span>
        </div>
      </div>

      <PledgeChecks checks={checks} />

      {notice}

      <div className="hidden flex-col gap-4.5 md:flex">
        <ConfirmAction state={confirmState} total={quote.amount} onConfirm={onConfirm} />
        <p className="m-0 text-meta leading-relaxed text-slate">
          {`Your pledge is held, not charged. If ${campaignName} reaches its goal by ${deadline}, the amount is collected; otherwise it is released back to your wallet.`}
        </p>
      </div>
    </aside>
  );
}
