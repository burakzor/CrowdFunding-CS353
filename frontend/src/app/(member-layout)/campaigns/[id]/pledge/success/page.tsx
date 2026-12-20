import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getSampleCampaignDetail } from '@/app/(member-layout)/campaigns/_lib/sample-data';
import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { formatCurrency, formatCurrencyCents, formatNumber } from '@/lib/format';

import { SAMPLE_CONFIRMED_PLEDGE, SAMPLE_REFERRER } from '../_lib/sample-data';
import {
  availabilityLabel,
  deadlineLabel,
  regionName,
  resolveTier,
  shippingCost,
  shortTitle,
  unlockedStretchGoal,
} from '../_lib/utils';
import FollowUpCard from './_components/FollowUpCard';
import PledgeDetails from './_components/PledgeDetails';
import StretchGoalUnlocked from './_components/StretchGoalUnlocked';
import SuccessHero from './_components/SuccessHero';

interface PledgeSuccessContentProps {
  params: Promise<{ id: string }>;
}

async function PledgeSuccessContent({ params }: PledgeSuccessContentProps) {
  const { id } = await params;
  const detail = getSampleCampaignDetail(id);
  if (!detail) notFound();

  const pledge = SAMPLE_CONFIRMED_PLEDGE;
  const tier = resolveTier(detail, pledge.tierId);
  const { summary } = detail;
  const campaignName = shortTitle(summary.title);
  const deadline = deadlineLabel(detail.endsAt);
  const amountLabel = formatCurrencyCents(pledge.amount);
  const campaignTotal = summary.pledged + pledge.amount;
  const stretchGoal = unlockedStretchGoal(detail.stretchGoals, summary.pledged, campaignTotal);
  const tierAfterPledge = { ...tier, remaining: Math.max(0, tier.remaining - 1) };

  const rows = [
    { label: 'Reward', value: tier.name },
    {
      label: 'Shipping',
      value: tier.digitalOnly
        ? 'Digital reward'
        : `${regionName(pledge.region)} · ${formatCurrencyCents(shippingCost(tier, pledge.region))}`,
    },
    { label: 'Total held', value: amountLabel },
    { label: 'Referred by', value: SAMPLE_REFERRER.name },
  ];

  return (
    <main className="mx-auto flex w-full max-w-190 flex-col gap-6 px-6 pt-14 pb-24">
      <SuccessHero campaignName={campaignName} amountLabel={amountLabel} deadline={deadline} />

      {stretchGoal ? <StretchGoalUnlocked goal={stretchGoal} campaignTotal={campaignTotal} /> : null}

      <PledgeDetails
        pledgedOn={pledge.pledgedOn}
        rows={rows}
        campaignTotal={formatCurrency(campaignTotal)}
        backers={formatNumber(detail.backers + 1)}
        tierName={tier.name}
        tierAvailability={availabilityLabel(tierAfterPledge)}
      />

      <section aria-label="Next steps" className="grid gap-3.5 md:grid-cols-2">
        <FollowUpCard
          title="Deadline reminder set"
          description={`We’ll notify you 48 hours before ${campaignName} ends, on ${pledge.reminderAt}.`}
          action={
            <ButtonLink href={routes.notifications} variant="secondary">
              Manage reminders
            </ButtonLink>
          }
        />
        <FollowUpCard
          title={`You follow ${detail.creator.name}`}
          description="You’ll be notified when this creator launches a new campaign."
          action={
            <ButtonLink href={routes.following} variant="tint">
              View following
            </ButtonLink>
          }
        />
      </section>

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <ButtonLink href={routes.wallet} variant="primary" size="lg">
          View in wallet
        </ButtonLink>
        <ButtonLink href={routes.campaign(summary.id)} variant="secondary" size="lg">
          Back to campaign
        </ButtonLink>
      </div>
    </main>
  );
}

/** "Pledge confirmed": the held amount, any unlocked stretch goal, details and next steps. */
export default function PledgeSuccessPage({ params }: PageProps<'/campaigns/[id]/pledge/success'>) {
  return (
    <Suspense fallback={<main className="mx-auto flex w-full max-w-190 flex-1 px-6 pt-14 pb-24" />}>
      <PledgeSuccessContent params={params} />
    </Suspense>
  );
}
