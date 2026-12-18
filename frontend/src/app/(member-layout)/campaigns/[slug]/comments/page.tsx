import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { routes } from '@/constants/routes';

import { getSampleCampaignDetail, sampleCampaignSlugs } from '../../_lib/sample-data';
import CampaignSectionTabs from '../_components/CampaignSectionTabs';
import CommentBoard from './_components/CommentBoard';
import QaTeamAside from './_components/QaTeamAside';
import { countComments, QA_TEAM, SAMPLE_THREADS, VIEWER_AUTHOR } from './_lib/sample-data';

export function generateStaticParams() {
  return sampleCampaignSlugs();
}

export async function generateMetadata({ params }: PageProps<'/campaigns/[slug]/comments'>): Promise<Metadata> {
  const { slug } = await params;
  const campaign = getSampleCampaignDetail(slug);
  return campaign ? { title: `${campaign.summary.title} — Q&A` } : {};
}

/** "Lumen — Modular Desk Lamp" → "Lumen" */
function shortName(title: string) {
  return title.split(' — ')[0] ?? title;
}

export default async function CampaignCommentsPage({ params }: PageProps<'/campaigns/[slug]/comments'>) {
  const { slug } = await params;
  const campaign = getSampleCampaignDetail(slug);
  if (!campaign) notFound();

  const { title } = campaign.summary;

  return (
    <main className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 pt-8 pb-24 md:px-6">
      <div className="flex flex-col gap-2.5">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-1 text-sm text-slate">
          <Link href={routes.explore} className="no-underline">
            Explore
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={routes.campaign(slug)} className="no-underline">
            {title}
          </Link>
          <span aria-hidden="true">/</span>
          <span>Q&amp;A</span>
        </nav>
        <h1 className="m-0 font-display text-title font-bold tracking-tight lg:text-4xl">Questions &amp; comments</h1>
        <p className="m-0 text-base text-slate">
          {`Ask the ${shortName(title)} team anything. Tag a team member to send them a notification.`}
        </p>
      </div>
      <CampaignSectionTabs slug={slug} current="qa" commentCount={countComments(SAMPLE_THREADS)} />
      <div className="flex flex-wrap items-start gap-6">
        <CommentBoard initialThreads={SAMPLE_THREADS} team={QA_TEAM} viewer={VIEWER_AUTHOR} />
        <QaTeamAside team={QA_TEAM} />
      </div>
    </main>
  );
}
