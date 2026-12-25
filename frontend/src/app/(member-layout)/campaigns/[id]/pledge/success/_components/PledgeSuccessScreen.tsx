'use client';

import { useQuery } from '@tanstack/react-query';

import type { PledgeStatus } from '@/app/(member-layout)/_lib/schemas';
import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import ButtonLink from '@/components/ui/ButtonLink';
import InlineMessage from '@/components/ui/InlineMessage';
import { routes } from '@/constants/routes';
import { formatCurrency, formatCurrencyCents, formatDateTime, formatNumber } from '@/lib/format';
import { isNotFound } from '@/lib/http/error-message';
import { queryKeys } from '@/lib/http/query-keys';

import { useCampaign, useMyPledge } from '../../_lib/hooks/usePledgeData';
import type { PledgeConfirmation } from '../../_lib/schemas';
import { deadlineLabel, goalsUnlockedByPledge, remainingLabel, shortTitle } from '../../_lib/utils';
import FollowCreatorCard from './FollowCreatorCard';
import PledgeDetails from './PledgeDetails';
import ReminderCard from './ReminderCard';
import StretchGoalUnlocked from './StretchGoalUnlocked';
import SuccessHero from './SuccessHero';

interface PledgeSuccessScreenProps {
  campaignId: number;
}

/** The amount row, by what has happened to the money. */
const AMOUNT_LABEL: Record<PledgeStatus, string> = {
  HELD: 'Total held',
  CAPTURED: 'Total collected',
  REFUNDED: 'Total released',
};

const MAIN_CLASS = 'mx-auto flex w-full max-w-190 flex-col gap-6 px-6 pt-14 pb-24';

/**
 * The confirmed pledge. Right after confirming, the POST response is in the cache (unlocked stretch
 * goals, tier stock); after a reload the page falls back to GET /api/pledges/{campaignId}.
 */
export default function PledgeSuccessScreen({ campaignId }: PledgeSuccessScreenProps) {
  // Only ever filled by useConfirmPledge; there is nothing to fetch, so it never refetches.
  const { data: confirmation } = useQuery<PledgeConfirmation | null>({
    queryKey: queryKeys.pledges.confirmation(campaignId),
    queryFn: () => null,
    staleTime: Infinity,
    enabled: false,
  });
  const pledge = useMyPledge(campaignId);
  const campaign = useCampaign(campaignId);

  if (pledge.isError) {
    return (
      <main className={MAIN_CLASS}>
        {isNotFound(pledge.error) ? (
          <InlineMessage key="none">
            <span>You haven’t backed this campaign yet.</span>
          </InlineMessage>
        ) : (
          <QueryErrorMessage key="error" error={pledge.error} subject="your pledge" onRetry={() => void pledge.refetch()} />
        )}
        <div>
          <ButtonLink href={routes.campaign(campaignId)} variant="secondary">
            Back to campaign
          </ButtonLink>
        </div>
      </main>
    );
  }

  if (!pledge.data) {
    return (
      <main className={MAIN_CLASS} aria-busy="true">
        <p className="m-0 text-sm text-slate">Loading your pledge…</p>
      </main>
    );
  }

  const data = pledge.data;
  const campaignName = shortTitle(data.campaignTitle);
  const deadline = deadlineLabel(data.deadline);
  const amountLabel = formatCurrencyCents(data.amount);
  const campaignTotal = confirmation?.currentAmount ?? campaign.data?.currentAmount ?? null;
  const backers = confirmation?.backerCount ?? campaign.data?.backerCount ?? null;
  const unlocked = confirmation ? goalsUnlockedByPledge(confirmation) : [];

  // Reminders only exist for LIVE campaigns; the fetched campaign is fresher than the pledge.
  const isLive = (campaign.data?.status ?? data.campaignStatus) === 'LIVE';

  const rows = [
    { label: 'Reward', value: data.tierTitle },
    { label: 'Shipping region', value: data.regionName },
    { label: AMOUNT_LABEL[data.status], value: amountLabel },
  ];
  if (data.referrerName) rows.push({ label: 'Referred by', value: data.referrerName });

  return (
    <main className={MAIN_CLASS}>
      <SuccessHero campaignName={campaignName} amountLabel={amountLabel} deadline={deadline} status={data.status} />

      {unlocked.map((goal) => (
        <StretchGoalUnlocked
          key={goal.goalNo}
          targetAmount={goal.targetAmount}
          description={goal.description}
          campaignTotal={confirmation?.currentAmount ?? goal.targetAmount}
        />
      ))}

      <PledgeDetails
        pledgedOn={formatDateTime(data.pledgeDate)}
        status={data.status}
        rows={rows}
        campaignTotal={campaignTotal === null ? '—' : formatCurrency(campaignTotal)}
        backers={backers === null ? '—' : formatNumber(backers)}
        tierName={data.tierTitle}
        tierAvailability={confirmation ? remainingLabel(confirmation.remainingQuantity) : null}
      />

      <section aria-label="Next steps" className="grid gap-3.5 md:grid-cols-2">
        {isLive ? (
          <ReminderCard campaignId={campaignId} campaignName={campaignName} deadline={data.deadline} />
        ) : null}
        {campaign.data ? (
          <FollowCreatorCard creatorId={campaign.data.creatorId} creatorName={campaign.data.creatorName} />
        ) : null}
      </section>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <ButtonLink href={routes.wallet} variant="primary" size="lg">
          View in wallet
        </ButtonLink>
        <ButtonLink href={routes.campaign(campaignId)} variant="secondary" size="lg">
          Back to campaign
        </ButtonLink>
      </div>
    </main>
  );
}
