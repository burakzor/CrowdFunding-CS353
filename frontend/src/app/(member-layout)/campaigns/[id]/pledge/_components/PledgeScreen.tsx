'use client';

import { useSearchParams } from 'next/navigation';

import MemberAccessGate from '@/app/(member-layout)/_components/MemberAccessGate';
import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import ButtonLink from '@/components/ui/ButtonLink';
import InlineMessage from '@/components/ui/InlineMessage';
import { routes } from '@/constants/routes';
import { isNotFound } from '@/lib/http/error-message';

import { useCampaign, useTiers } from '../_lib/hooks/usePledgeData';
import { parseIdParam, resolveTier, shortTitle } from '../_lib/utils';
import PledgeForm from './PledgeForm';
import PledgeHeading from './PledgeHeading';
import PledgeMobileHeader from './PledgeMobileHeader';

interface PledgeScreenProps {
  campaignId: number;
}

const MAIN_CLASS = 'mx-auto flex w-full max-w-content flex-col gap-7 px-4 pt-4 pb-40 md:px-6 md:pt-9 md:pb-24';

/**
 * Loads the campaign and its tiers, then renders the headers and the form for the tier from `?tier=`.
 * `?region=` is the region picked on the campaign page; `?ref=<userId>` records the referring member. Render inside `<Suspense>` (reads search params).
 */
export default function PledgeScreen({ campaignId }: PledgeScreenProps) {
  const searchParams = useSearchParams();
  const tierNo = parseIdParam(searchParams.get('tier'));
  const initialRegionId = parseIdParam(searchParams.get('region'));
  const referrerId = parseIdParam(searchParams.get('ref'));
  const campaign = useCampaign(campaignId);
  const tiers = useTiers(campaignId, null);
  const campaignHref = routes.campaign(campaignId);

  if (campaign.isError || tiers.isError) {
    const error = campaign.error ?? tiers.error;
    return (
      <main className={MAIN_CLASS}>
        {isNotFound(error) ? (
          <InlineMessage key="missing">
            <span>This campaign doesn’t exist or isn’t open to backers.</span>
          </InlineMessage>
        ) : (
          <QueryErrorMessage
            key="error"
            error={error}
            subject="this campaign"
            onRetry={() => {
              void campaign.refetch();
              void tiers.refetch();
            }}
          />
        )}
        <div>
          <ButtonLink href={routes.explore} variant="secondary">
            Explore campaigns
          </ButtonLink>
        </div>
      </main>
    );
  }

  if (!campaign.data || !tiers.data) {
    return (
      <main className={MAIN_CLASS} aria-busy="true">
        <p className="m-0 text-sm text-slate">Loading the pledge form…</p>
      </main>
    );
  }

  const tier = resolveTier(tiers.data, tierNo);
  const title = campaign.data.title;

  return (
    <>
      <PledgeMobileHeader campaignName={shortTitle(title)} campaignHref={campaignHref} />
      <main className={MAIN_CLASS}>
        <PledgeHeading campaignTitle={title} campaignHref={campaignHref} />
        {tier ? (
          // `key` resets the region and amount when the tier changes.
          <MemberAccessGate
            key={tier.tierNo}
            description="Only member accounts have a wallet and can back campaigns."
            allowSignedOut
          >
            <PledgeForm
              campaign={campaign.data}
              tierNo={tier.tierNo}
              initialRegionId={initialRegionId}
              referrerId={referrerId}
            />
          </MemberAccessGate>
        ) : (
          <InlineMessage>
            <span>This campaign has no reward tiers yet.</span>
          </InlineMessage>
        )}
      </main>
    </>
  );
}
