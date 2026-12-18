'use client';

import { useState } from 'react';

import Avatar, { type AvatarTone } from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { formatNumber } from '@/lib/format';

interface CreatorHeroProps {
  name: string;
  initials: string;
  tone: AvatarTone;
  bio: string;
  /** Followers excluding the signed-in member. */
  otherFollowers: number;
  initiallyFollowing: boolean;
  publicCampaigns: number;
  liveCampaigns: number;
}

/** Creator header card: avatar, name, bio, stats and a Follow toggle that updates the follower count. */
export default function CreatorHero({
  name,
  initials,
  tone,
  bio,
  otherFollowers,
  initiallyFollowing,
  publicCampaigns,
  liveCampaigns,
}: CreatorHeroProps) {
  const [following, setFollowing] = useState(initiallyFollowing);
  const stats = [
    { label: 'Followers', value: formatNumber(otherFollowers + (following ? 1 : 0)) },
    { label: 'Public campaigns', value: formatNumber(publicCampaigns) },
    { label: 'Live now', value: formatNumber(liveCampaigns) },
  ];

  return (
    <section className="flex flex-wrap items-center gap-6 rounded-card border border-line bg-surface p-7">
      <Avatar initials={initials} tone={tone} size="hero" />
      <div className="flex min-w-0 shrink grow basis-105 flex-col gap-2">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="m-0 font-display text-display-sm font-bold tracking-tight">{name}</h1>
          <Badge tone="success">Creator</Badge>
        </div>
        <p className="m-0 max-w-160 text-base leading-relaxed text-body">{bio}</p>
        <dl className="m-0 mt-1.5 flex flex-wrap gap-x-7 gap-y-2 text-sm">
          {stats.map((stat) => (
            <div key={stat.label} className="flex gap-1.5">
              <dt className="text-slate">{stat.label}</dt>
              <dd className="m-0 font-bold" translate="no">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="flex flex-col items-end gap-2">
        <Button
          variant={following ? 'tint' : 'dark'}
          size="lg"
          aria-pressed={following}
          onClick={() => setFollowing((value) => !value)}
          className="min-w-35"
        >
          {following ? 'Following' : 'Follow'}
        </Button>
        <span className="text-meta text-slate">
          {following ? 'You’ll be notified when they launch' : 'Get notified about new campaigns'}
        </span>
      </div>
    </section>
  );
}
