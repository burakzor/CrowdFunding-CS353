'use client';

import { useState } from 'react';

import type { CampaignDetail, RegionCode } from '@/app/(member-layout)/campaigns/_lib/types';
import { routes } from '@/constants/routes';
import { SAMPLE_VIEWER } from '@/lib/sample-data/viewer';

import { SAMPLE_REFERRER } from '../_lib/sample-data';
import {
  buildQuote,
  deadlineLabel,
  defaultAmount,
  defaultRegion,
  parseAmount,
  regionName,
  resolveTier,
  shortTitle,
} from '../_lib/utils';
import AmountField from './AmountField';
import MobileConfirmBar from './MobileConfirmBar';
import PledgeSection from './PledgeSection';
import PledgeSummary from './PledgeSummary';
import ReferralNote from './ReferralNote';
import RegionPicker from './RegionPicker';
import SelectedReward from './SelectedReward';

interface PledgeFormProps {
  detail: CampaignDetail;
  /** Tier id from `?tier=`; unknown or missing ids fall back to the popular tier. */
  tierId: string | null;
}

/** Interactive pledge form: region, amount, live totals, wallet hold and pledge checks. */
export default function PledgeForm({ detail, tierId }: PledgeFormProps) {
  const tier = resolveTier(detail, tierId);
  const [region, setRegion] = useState<RegionCode>(() => defaultRegion(tier));
  const [amount, setAmount] = useState(() => defaultAmount(tier));

  const { summary } = detail;
  const balance = SAMPLE_VIEWER.walletBalance;
  const deadline = deadlineLabel(detail.endsAt);
  const campaignName = shortTitle(summary.title);
  const successHref = routes.pledgeSuccess(summary.slug);
  const quote = buildQuote({ tier, region, amount: parseAmount(amount), balance, deadline });

  return (
    <div className="flex flex-col gap-3.5 md:gap-5 lg:flex-row lg:items-start lg:gap-7">
      <div className="flex min-w-0 flex-col gap-3.5 md:gap-5 lg:flex-1">
        <PledgeSection tone="selected">
          <SelectedReward tier={tier} changeHref={`${routes.campaign(summary.slug)}#rewards`} />
        </PledgeSection>
        {tier.digitalOnly ? null : (
          <PledgeSection>
            <RegionPicker tier={tier} selected={region} onSelect={(next) => setRegion(next)} />
          </PledgeSection>
        )}
        <PledgeSection>
          <AmountField
            value={amount}
            minimum={quote.minimum}
            rewardMinimum={tier.minPledge}
            shipCost={quote.shipCost}
            valid={quote.amount >= quote.minimum}
            onChange={(next) => setAmount(next)}
            onPickMinimum={() => setAmount(String(quote.minimum))}
            onAdd={(add) => setAmount(String(quote.amount + add))}
          />
        </PledgeSection>
        <ReferralNote referrer={SAMPLE_REFERRER} campaignName={campaignName} />
      </div>

      <PledgeSummary
        quote={quote}
        rewardMinimum={tier.minPledge}
        shippingLabel={tier.digitalOnly ? 'Digital reward' : regionName(region)}
        balance={balance}
        campaignTitle={summary.title}
        campaignName={campaignName}
        creatorName={detail.creator.name}
        deadline={deadline}
        tone={summary.tone}
        successHref={successHref}
      />
      <MobileConfirmBar quote={quote} deadline={deadline} successHref={successHref} />
    </div>
  );
}
