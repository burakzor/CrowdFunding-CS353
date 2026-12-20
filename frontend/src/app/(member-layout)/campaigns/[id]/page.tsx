import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { getSampleCampaignDetail, REGIONS } from '../_lib/sample-data';
import AboutSection from './_components/AboutSection';
import CampaignBreadcrumb from './_components/CampaignBreadcrumb';
import CampaignHeader from './_components/CampaignHeader';
import CampaignMobileHeader from './_components/CampaignMobileHeader';
import CampaignMedia from './_components/CampaignMedia';
import CampaignSectionTabs from './_components/CampaignSectionTabs';
import FundingPanel from './_components/FundingPanel';
import MobileBackBar from './_components/MobileBackBar';
import MobileFundingSummary from './_components/MobileFundingSummary';
import RewardsPanel from './_components/RewardsPanel';
import StretchGoalsSection from './_components/StretchGoalsSection';
import TeamSection from './_components/TeamSection';
import { lowestPledge } from './_lib/utils';

interface CampaignContentProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps<'/campaigns/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const campaign = getSampleCampaignDetail(id);
  return campaign ? { title: campaign.summary.title, description: campaign.tagline } : {};
}

async function CampaignContent({ params }: CampaignContentProps) {
  const { id } = await params;
  const campaign = getSampleCampaignDetail(id);
  if (!campaign) notFound();

  const { summary } = campaign;

  return (
    <>
      <CampaignMobileHeader campaignTitle={summary.title} />
      <div className="mx-auto flex w-full max-w-page flex-col pb-4 md:gap-6 md:px-6 md:pt-6 md:pb-9">
        <CampaignBreadcrumb category={summary.category} subcategory={campaign.subcategory} />
        <CampaignHeader campaign={campaign} />
        {/* On phones the row dissolves so the video can move above the title (MobileCampaign layout). */}
        <div className="contents md:flex md:flex-wrap md:items-stretch md:gap-7">
          <CampaignMedia tone={summary.tone} />
          <FundingPanel campaign={campaign} />
        </div>
        <div className="px-4 pt-3 md:hidden">
          <MobileFundingSummary campaign={campaign} />
        </div>
      </div>

      <CampaignSectionTabs campaignId={summary.id} current="campaign" />

      <main className="mx-auto flex w-full max-w-page flex-wrap items-start gap-7 px-4 pt-5 pb-32 md:gap-10 md:px-6 md:pt-10 md:pb-24">
        <div className="flex min-w-0 shrink grow-999 basis-140 flex-col gap-7 md:gap-14">
          <AboutSection paragraphs={campaign.about} highlights={campaign.highlights} />
          <StretchGoalsSection goals={campaign.stretchGoals} total={summary.pledged} />
          <TeamSection team={campaign.team} />
        </div>
        <RewardsPanel campaignId={summary.id} tiers={campaign.tiers} regions={REGIONS} />
      </main>

      <MobileBackBar lowestPledge={lowestPledge(campaign.tiers)} />
    </>
  );
}

export default function CampaignPage({ params }: PageProps<'/campaigns/[id]'>) {
  return (
    <Suspense fallback={<main className="mx-auto flex w-full max-w-page flex-1 px-4 pt-6 pb-24 md:px-6" />}>
      <CampaignContent params={params} />
    </Suspense>
  );
}
