'use client';

import { useToggleFollow } from '@/app/(member-layout)/_lib/hooks/useFollowCreator';
import Avatar, { type AvatarTone } from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { formatNumber } from '@/lib/format';
import { errorMessage } from '@/lib/http/error-message';

interface CreatorHeroProps {
  creatorId: number;
  name: string;
  /** Shown under the full name as `@userName`. */
  userName: string;
  initials: string;
  tone: AvatarTone;
  bio: string | null;
  followerCount: number;
  following: boolean;
  publicCampaigns: number;
  liveCampaigns: number;
}

/**
 * Creator header card: avatar, name, bio, stats and a Follow toggle (PUT/DELETE /api/creators/{id}/follow).
 * Signed out, Follow links to the log-in page; administrators and the creator themself don't see it.
 */
export default function CreatorHero({
  creatorId,
  name,
  userName,
  initials,
  tone,
  bio,
  followerCount,
  following,
  publicCampaigns,
  liveCampaigns,
}: CreatorHeroProps) {
  const { data: me } = useMe();
  const toggle = useToggleFollow();
  const canFollow = me?.accountType !== 'ADMIN' && me?.userId !== creatorId;
  const stats = [
    { label: 'Followers', value: formatNumber(followerCount) },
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
        <span className="-mt-1 text-meta text-slate">{`@${userName}`}</span>
        {bio ? <p className="m-0 max-w-160 text-base leading-relaxed text-body">{bio}</p> : null}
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
      {canFollow ? (
        <div className="flex flex-col items-end gap-2">
          {me === null ? (
            <ButtonLink
              key="log-in"
              href={routes.loginWithReturn(routes.creator(creatorId))}
              variant="dark"
              size="lg"
              aria-label={`Follow ${name}: log in first`}
              className="min-w-35"
            >
              Follow
            </ButtonLink>
          ) : (
            <Button
              key="toggle"
              variant={following ? 'tint' : 'dark'}
              size="lg"
              aria-pressed={following}
              disabled={!me || toggle.isPending}
              onClick={() => toggle.mutate({ creatorId, follow: !following })}
              className="min-w-35"
            >
              {following ? 'Following' : 'Follow'}
            </Button>
          )}
          {toggle.error ? (
            <span key="error" role="alert" className="text-meta text-danger">
              {errorMessage(toggle.error, 'Couldn’t update your follow. Please try again.')}
            </span>
          ) : (
            <span key="hint" className="text-meta text-slate">
              {following ? 'You’ll be notified when they launch' : 'Get notified about new campaigns'}
            </span>
          )}
        </div>
      ) : null}
    </section>
  );
}
