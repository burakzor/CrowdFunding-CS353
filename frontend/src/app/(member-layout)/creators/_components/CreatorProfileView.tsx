'use client';

import Link from 'next/link';

import { useCreatorProfile } from '@/app/(member-layout)/_lib/hooks/useFollowCreator';
import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { initialsOf } from '@/lib/format';
import { isNotFound } from '@/lib/http/error-message';
import { toneForId } from '@/lib/tone';

import { useCreatorCampaigns, useCreatorTeam } from '../_lib/hooks/useCreatorCampaigns';
import { toCreatorCampaign } from '../_lib/utils';
import CreatorCampaigns from './CreatorCampaigns';
import CreatorHero from './CreatorHero';
import CreatorTeam from './CreatorTeam';

interface CreatorProfileViewProps {
  creatorId: number;
}

/** Public creator profile: GET /api/creators/{id}, its public campaigns and their teams. */
export default function CreatorProfileView({ creatorId }: CreatorProfileViewProps) {
  const profile = useCreatorProfile(creatorId);
  const campaigns = useCreatorCampaigns(creatorId);
  const team = useCreatorTeam((campaigns.data ?? []).map((campaign) => campaign.campaignId));

  const error = profile.error ?? campaigns.error;
  if (isNotFound(error)) {
    return (
      <div className="flex flex-col items-start gap-4 py-8">
        <h1 className="m-0 font-display text-3xl font-bold">Creator not found</h1>
        <p className="m-0 text-ui text-slate">This member doesn’t have a creator profile.</p>
        <ButtonLink href={routes.explore}>Back to Explore</ButtonLink>
      </div>
    );
  }
  if (error) {
    return (
      <QueryErrorMessage
        error={error}
        subject="this creator"
        onRetry={() => {
          void profile.refetch();
          void campaigns.refetch();
        }}
      />
    );
  }
  if (!profile.data || !campaigns.data) {
    return <Card className="py-12 text-center text-sm text-slate">Loading creator…</Card>;
  }

  const cards = campaigns.data.map(toCreatorCampaign);
  const name = profile.data.fullName;
  const liveCampaigns = cards.filter((campaign) => campaign.status === 'live').length;

  return (
    <>
      <nav aria-label="Breadcrumb" className="flex flex-wrap gap-1 text-sm text-slate">
        <Link href={routes.explore} className="no-underline">
          Explore
        </Link>
        <span aria-hidden="true">/</span>
        <span>{name}</span>
      </nav>
      <CreatorHero
        creatorId={creatorId}
        name={name}
        userName={profile.data.userName}
        initials={initialsOf(name)}
        tone={toneForId(creatorId)}
        bio={profile.data.bio}
        followerCount={profile.data.followerCount}
        following={profile.data.following}
        publicCampaigns={cards.length}
        liveCampaigns={liveCampaigns}
      />
      <CreatorCampaigns creatorName={name} campaigns={cards} />
      {team.length > 0 ? <CreatorTeam team={team} /> : null}
    </>
  );
}
