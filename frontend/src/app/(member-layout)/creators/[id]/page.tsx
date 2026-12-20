import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import { routes } from '@/constants/routes';

import CreatorCampaigns from '../_components/CreatorCampaigns';
import CreatorHero from '../_components/CreatorHero';
import CreatorTeam from '../_components/CreatorTeam';
import { getSampleCreator } from '../_lib/sample-data';

interface CreatorContentProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps<'/creators/[id]'>): Promise<Metadata> {
  const { id } = await params;
  const creator = getSampleCreator(id);
  return creator ? { title: creator.name, description: creator.bio } : {};
}

async function CreatorProfileContent({ params }: CreatorContentProps) {
  const { id } = await params;
  const creator = getSampleCreator(id);
  if (!creator) notFound();

  const liveCampaigns = creator.campaigns.filter((campaign) => campaign.status === 'live').length;

  return (
    <main className="mx-auto flex w-full max-w-content flex-col gap-7 px-4 pt-9 pb-24 md:px-6">
      <nav aria-label="Breadcrumb" className="flex flex-wrap gap-1 text-sm text-slate">
        <Link href={routes.campaign(creator.featuredCampaign.id)} className="no-underline">
          {creator.featuredCampaign.title}
        </Link>
        <span aria-hidden="true">/</span>
        <span>Creator</span>
      </nav>
      <CreatorHero
        name={creator.name}
        initials={creator.initials}
        tone={creator.tone}
        bio={creator.bio}
        otherFollowers={creator.viewerFollows ? creator.followers - 1 : creator.followers}
        initiallyFollowing={creator.viewerFollows}
        publicCampaigns={creator.campaigns.length}
        liveCampaigns={liveCampaigns}
      />
      <CreatorCampaigns creatorName={creator.name} campaigns={creator.campaigns} />
      <CreatorTeam team={creator.team} />
    </main>
  );
}

export default function CreatorProfilePage({ params }: PageProps<'/creators/[id]'>) {
  return (
    <Suspense fallback={<main className="mx-auto flex w-full max-w-content flex-1 px-4 pt-9 pb-24 md:px-6" />}>
      <CreatorProfileContent params={params} />
    </Suspense>
  );
}
