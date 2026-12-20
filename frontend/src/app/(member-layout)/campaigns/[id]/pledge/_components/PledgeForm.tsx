'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { useWallet } from '@/app/(member-layout)/_lib/hooks/useWallet';
import InlineMessage from '@/components/ui/InlineMessage';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { errorMessage, isUnauthorized } from '@/lib/http/error-message';

import { useConfirmPledge } from '../_lib/hooks/useConfirmPledge';
import { usePledgeCheck } from '../_lib/hooks/usePledgeCheck';
import { useReferrer, useRegions, useShippingOptions, useTiers } from '../_lib/hooks/usePledgeData';
import type { PledgeCampaign, PledgeInput } from '../_lib/schemas';
import type { ConfirmState } from '../_lib/types';
import {
  addressCheck,
  buildChecks,
  buildQuote,
  deadlineLabel,
  hasShippingAddress,
  isDigitalOnly,
  parseAmount,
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
  campaign: PledgeCampaign;
  tierNo: number;
  /** Member id from `?ref=`; sent with the pledge only if it resolves to a member. */
  referrerId: number | null;
}

/** Interactive pledge form: region, amount, live totals, wallet hold, server checks and confirmation. */
export default function PledgeForm({ campaign, tierNo, referrerId }: PledgeFormProps) {
  const router = useRouter();
  const { data: me } = useMe();
  const { campaignId } = campaign;
  const [pickedRegion, setPickedRegion] = useState<number | null>(null);
  // null = follow the minimum for the selected region until the member types an amount.
  const [amountText, setAmountText] = useState<string | null>(null);

  const regions = useRegions();
  const options = useShippingOptions(campaignId, tierNo);
  const wallet = useWallet();
  const referrer = useReferrer(referrerId);
  const confirm = useConfirmPledge();

  const shippingOptions = options.data ?? [];
  const regionId = pickedRegion ?? shippingOptions[0]?.regionId ?? null;
  const tiers = useTiers(campaignId, regionId);
  const tier = tiers.data?.find((t) => t.tierNo === tierNo);

  const option = shippingOptions.find((o) => o.regionId === regionId);
  const shipCost = option?.shippingCost ?? 0;
  const minimum = (tier?.minAmount ?? 0) + shipCost;
  const amountValue = amountText ?? String(minimum);
  const amount = parseAmount(amountValue);
  const input: PledgeInput | null =
    tier && regionId !== null && amount > 0 ? { campaignId, tierNo, regionId, amount } : null;
  const check = usePledgeCheck(input);

  if (!tier) {
    return <p className="m-0 text-sm text-slate">Loading the reward…</p>;
  }

  const digital = isDigitalOnly(tier);
  const ships = option !== undefined;
  const balance = wallet.data?.balance ?? null;
  const quote = buildQuote({ tier, ships, shipCost, amount, balance: balance ?? 0 });
  const deadline = deadlineLabel(campaign.deadline);
  const campaignName = shortTitle(campaign.title);
  const regionName =
    option?.regionName ?? regions.data?.find((r) => r.regionId === regionId)?.name ?? 'your region';
  const serverResult = check.isCurrent ? (check.data ?? null) : null;
  const serverChecks = buildChecks(serverResult, {
    tier,
    quote,
    digital,
    regionName,
    deadline,
    live: campaign.status === 'LIVE',
    balance,
  });
  // Shipments copy the backer's profile address, so a physical reward needs one before pledging.
  const needsAddress = !digital && me !== undefined && me !== null && !hasShippingAddress(me.address);
  const serverHasAddressCheck = serverChecks.some((c) => c.id === 'SHIPPING_ADDRESS_REQUIRED');
  const checks =
    digital || !me || serverHasAddressCheck ? serverChecks : [...serverChecks, addressCheck(!needsAddress)];

  let confirmState: ConfirmState = 'checking';
  if (confirm.isPending || confirm.isSuccess) confirmState = 'submitting';
  else if (isUnauthorized(check.error) || isUnauthorized(wallet.error)) confirmState = 'signed-out';
  else if (serverResult) confirmState = serverResult.valid ? 'ready' : 'blocked';
  else if (input === null || checks.some((c) => !c.ok)) confirmState = 'blocked';
  if (needsAddress && (confirmState === 'ready' || confirmState === 'checking')) confirmState = 'blocked';

  function handleConfirm() {
    if (!input || confirmState !== 'ready') return;
    confirm.mutate(
      { ...input, referrerId: referrer.data?.referrerId ?? null },
      { onSuccess: () => router.push(routes.pledgeSuccess(campaignId)) },
    );
  }

  let notice = null;
  if (confirm.isError) {
    notice = (
      <InlineMessage key="confirm-error" tone="error">
        <span>{errorMessage(confirm.error, 'The pledge could not be confirmed. Please try again.')}</span>
      </InlineMessage>
    );
  } else if (check.isError && !isUnauthorized(check.error)) {
    notice = (
      <InlineMessage key="check-error" tone="error">
        <span>{errorMessage(check.error, 'The pledge could not be checked.')}</span>
      </InlineMessage>
    );
  } else if (needsAddress) {
    notice = (
      <InlineMessage key="address" tone="error">
        <span>This reward ships physical items. Add your shipping address before backing.</span>
        <Link href={routes.profile} className="font-semibold no-underline">
          Add address
        </Link>
      </InlineMessage>
    );
  }

  return (
    <div className="flex flex-col gap-3.5 md:gap-5 lg:flex-row lg:items-start lg:gap-7">
      <div className="flex min-w-0 flex-col gap-3.5 md:gap-5 lg:flex-1">
        <PledgeSection tone="selected">
          <SelectedReward tier={tier} changeHref={`${routes.campaign(campaignId)}#rewards`} />
        </PledgeSection>
        {digital ? null : (
          <PledgeSection>
            <RegionPicker
              regions={regions.data ?? []}
              options={shippingOptions}
              selected={regionId}
              onSelect={(next) => setPickedRegion(next)}
            />
          </PledgeSection>
        )}
        <PledgeSection>
          <AmountField
            value={amountValue}
            minimum={quote.minimum}
            rewardMinimum={tier.minAmount}
            shipCost={quote.shipCost}
            valid={quote.amount >= quote.minimum}
            onChange={(next) => setAmountText(next)}
            onPickMinimum={() => setAmountText(String(quote.minimum))}
            onAdd={(add) => setAmountText(String(quote.amount + add))}
          />
        </PledgeSection>
        {referrer.data ? <ReferralNote referrerName={referrer.data.referrerName} campaignName={campaignName} /> : null}
      </div>

      <PledgeSummary
        campaignId={campaignId}
        quote={quote}
        checks={checks}
        rewardMinimum={tier.minAmount}
        shippingLabel={digital ? 'Digital reward' : regionName}
        balance={balance}
        campaignTitle={campaign.title}
        campaignName={campaignName}
        creatorName={campaign.creatorName}
        deadline={deadline}
        confirmState={confirmState}
        onConfirm={handleConfirm}
        notice={notice}
      />
      <MobileConfirmBar state={confirmState} total={quote.amount} deadline={deadline} onConfirm={handleConfirm} />
    </div>
  );
}
