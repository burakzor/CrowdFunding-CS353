'use client';

import { useQuery } from '@tanstack/react-query';

import { fetchMyPledges } from '@/app/(member-layout)/_lib/api';
import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { useCategories } from '@/hooks/useCatalog';
import { initialsFromName } from '@/lib/auth/schemas';
import { avatarToneForId, formatDeadlineDisplay, toCampaignSummary } from '@/lib/campaigns/mappers';
import { flattenCategoryTree } from '@/lib/catalog/schemas';
import { AppError } from '@/lib/http/app-error';
import { queryKeys } from '@/lib/http/query-keys';

import {
  useCampaignDetail,
  useCampaignEligibility,
  useCampaignGoals,
  useCampaignTeam,
  useCampaignTiers,
} from '@/hooks/useCampaignResources';
import type { CampaignDetail } from '../../_lib/types';
import AboutSection from './AboutSection';
import CampaignBreadcrumb from './CampaignBreadcrumb';
import CampaignHeader from './CampaignHeader';
import CampaignMedia from './CampaignMedia';
import CampaignMobileHeader from './CampaignMobileHeader';
import CampaignSectionTabs from './CampaignSectionTabs';
import FundingPanel from './FundingPanel';
import MobileBackBar from './MobileBackBar';
import MobileFundingSummary from './MobileFundingSummary';
import RewardsPanel from './RewardsPanel';
import StretchGoalsSection from './StretchGoalsSection';
import TeamSection from './TeamSection';

interface CampaignDetailViewProps {
  campaignId: number;
}

function formatRoleLabel(role: string): string {
  return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
}

/** Live campaign detail page powered by `GET /api/campaigns/{id}` and sub-resources. */
export default function CampaignDetailView({ campaignId }: CampaignDetailViewProps) {
  const { data: me, isLoading: isMeLoading } = useMe();
  const { data: campaign, isLoading, error } = useCampaignDetail(campaignId);
  const { data: goals } = useCampaignGoals(campaignId);
  const { data: team } = useCampaignTeam(campaignId);
  const { data: tiers } = useCampaignTiers(campaignId);
  const { data: categoryTree } = useCategories();
  const isMember = me?.accountType === 'MEMBER';
  const { data: eligibility } = useCampaignEligibility(campaignId, isMember);
  const { data: myPledges } = useQuery({
    queryKey: queryKeys.pledges.all,
    queryFn: fetchMyPledges,
    enabled: isMember,
  });

  if (isLoading) {
    return (
      <main className="mx-auto flex w-full max-w-page flex-col gap-6 px-6 py-12">
        <Card className="py-12 text-center text-sm text-slate">Loading campaign…</Card>
      </main>
    );
  }

  if (error) {
    const isNotFound = AppError.is(error) && error.status === 404;
    return (
      <main className="mx-auto flex w-full max-w-reading flex-col items-start gap-4 px-6 py-16">
        <h1 className="m-0 font-display text-3xl font-bold">
          {isNotFound ? 'Campaign not found' : 'Could not load campaign'}
        </h1>
        <p className="m-0 text-ui text-slate">
          {isNotFound
            ? 'This campaign does not exist or is not publicly visible.'
            : (AppError.is(error) ? error.userMessage : null) ?? 'Something went wrong while loading this campaign.'}
        </p>
        <ButtonLink href={routes.explore}>Back to Explore</ButtonLink>
      </main>
    );
  }

  if (!campaign) return null;

  const summary = toCampaignSummary(campaign);
  const paragraphs = campaign.description
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  const isOwnerOrTeam =
    Boolean(me) &&
    (me?.userId === campaign.creatorId ||
      (team ?? []).some((member) => member.userId === me?.userId) ||
      (eligibility !== undefined && eligibility !== null && !eligibility.notOwnerOrTeam));
  const canRefer = isMember && !isOwnerOrTeam;
  const referralMode = isMeLoading ? 'hidden' : !me ? 'signed-out' : canRefer ? 'member' : 'hidden';

  const referralOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://seedline.app';
  const referralLink =
    canRefer && me
      ? `${referralOrigin}${routes.campaign(campaign.campaignId)}?ref=${me.userId}`
      : `${referralOrigin}${routes.campaign(campaign.campaignId)}`;

  const matchedCategory = flattenCategoryTree(categoryTree ?? []).find(
    (cat) => cat.categoryId === campaign.categoryId,
  );
  const parentCategoryId = matchedCategory?.parentCategoryId ?? null;

  const detail: CampaignDetail = {
    summary,
    tagline: paragraphs[0] ?? campaign.description,
    subcategory: campaign.category,
    backers: campaign.backerCount,
    endsAt: formatDeadlineDisplay(campaign.deadline),
    about: paragraphs.length > 0 ? paragraphs : [campaign.description],
    highlights: [campaign.parentCategory ?? campaign.category, campaign.category].filter(
      (value, index, array) => Boolean(value) && array.indexOf(value) === index,
    ),
    creator: {
      name: campaign.creatorName,
      id: campaign.creatorId,
      initials: initialsFromName(campaign.creatorName),
      campaignCount: campaign.campaignCount,
    },
    tiers: [],
    stretchGoals: (goals ?? []).map((goal) => ({
      amount: goal.targetAmount,
      text: goal.description,
    })),
    team: (team ?? []).map((member) => ({
      name: member.fullName,
      role: formatRoleLabel(member.role),
      initials: initialsFromName(member.fullName),
      tone: avatarToneForId(member.userId),
    })),
    referralLink,
  };

  const existingPledge = myPledges?.find((pledge) => pledge.campaignId === campaignId) ?? null;

  let backBlockedReason: string | null = null;
  if (campaign.status === 'DRAFT') {
    backBlockedReason = 'Draft — not live yet';
  } else if (campaign.status === 'PENDING_REVIEW') {
    backBlockedReason = 'Pending administrator review';
  } else if (campaign.status === 'REJECTED') {
    backBlockedReason = 'Revision requested before launch';
  } else if (campaign.status === 'SUSPENDED') {
    backBlockedReason = 'This campaign was suspended';
  } else if (campaign.status !== 'LIVE' || (eligibility && !eligibility.campaignIsLive)) {
    backBlockedReason = 'Funding has ended';
  } else if (me?.accountType === 'ADMIN') {
    backBlockedReason = 'Administrator accounts cannot back campaigns';
  } else if (eligibility && !eligibility.notOwnerOrTeam) {
    backBlockedReason = "You can't back your own campaign";
  } else if (existingPledge) {
    backBlockedReason = 'You have already backed this campaign';
  }

  const canEditDraft =
    Boolean(me) &&
    me?.userId === campaign.creatorId &&
    (campaign.status === 'DRAFT' || campaign.status === 'REJECTED');

  const lowestTierAmount =
    tiers && tiers.length > 0 ? Math.min(...tiers.map((tier) => tier.minAmount)) : 0;

  return (
    <>
      <CampaignMobileHeader campaignTitle={summary.title} />
      <main className="flex flex-1 flex-col">
        <div className="mx-auto flex w-full max-w-page flex-col pb-4 md:gap-6 md:px-6 md:pt-6 md:pb-9">
          <CampaignBreadcrumb
            category={campaign.parentCategory ?? campaign.category}
            subcategory={campaign.category}
            categoryId={campaign.categoryId}
            parentCategoryId={parentCategoryId}
          />

          {canEditDraft ? (
            <div className="mx-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-border bg-amber-tint px-4 py-3 text-sm md:mx-0">
              <span className="font-medium text-ink">
                {campaign.status === 'REJECTED' && campaign.rejectionReason
                  ? `Rejected: ${campaign.rejectionReason}`
                  : 'This campaign is not public yet. Continue editing to submit it for review.'}
              </span>
              <ButtonLink href={`${routes.startCampaign}?id=${campaign.campaignId}`} variant="secondary" size="sm">
                Edit draft
              </ButtonLink>
            </div>
          ) : null}

          <CampaignHeader campaign={detail} status={campaign.status} />

          <div className="contents md:flex md:flex-wrap md:items-stretch md:gap-7">
            <CampaignMedia
              tone={summary.tone}
              title={summary.title}
              category={campaign.category}
              creatorName={campaign.creatorName}
            />
            <FundingPanel
              campaign={detail}
              backBlockedReason={backBlockedReason}
              alreadyBacked={Boolean(existingPledge)}
              referralMode={referralMode}
            />
          </div>
          <div className="px-4 pt-3 md:hidden">
            <MobileFundingSummary campaign={detail} />
          </div>
        </div>

        <CampaignSectionTabs
          campaignId={summary.id}
          current="campaign"
          hasStretchGoals={detail.stretchGoals.length > 0}
          hasTeam={detail.team.length > 0}
        />

        <div className="mx-auto flex w-full max-w-page flex-wrap items-start gap-7 px-4 pt-5 pb-32 md:gap-10 md:px-6 md:pt-10 md:pb-24">
          <div className="flex min-w-0 shrink grow-999 basis-140 flex-col gap-7 md:gap-14">
            <AboutSection paragraphs={detail.about} highlights={detail.highlights} />
            {detail.stretchGoals.length > 0 ? (
              <StretchGoalsSection goals={detail.stretchGoals} total={summary.pledged} />
            ) : null}
            {detail.team.length > 0 ? <TeamSection team={detail.team} /> : null}
          </div>
          <RewardsPanel campaignId={summary.id} backBlockedReason={backBlockedReason} />
        </div>
      </main>

      {lowestTierAmount > 0 && !backBlockedReason ? <MobileBackBar lowestPledge={lowestTierAmount} /> : null}
    </>
  );
}
