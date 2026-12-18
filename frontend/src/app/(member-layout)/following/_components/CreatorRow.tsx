import Link from 'next/link';

import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import { routes } from '@/constants/routes';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

import type { FollowedCreator } from '../_lib/types';

interface CreatorRowProps {
  creator: FollowedCreator;
  following: boolean;
  onToggleFollow: () => void;
}

function liveLabel(count: number) {
  if (count === 0) return 'No live campaigns';
  return count === 1 ? '1 live campaign' : `${count} live campaigns`;
}

/** One followed creator: avatar, name, bio, stats and a Follow/Unfollow toggle. Dims when unfollowed. */
export default function CreatorRow({ creator, following, onToggleFollow }: CreatorRowProps) {
  // Unfollowing removes the viewer from the creator's follower count.
  const followers = creator.followers - (following ? 0 : 1);
  const isLive = creator.liveCampaigns > 0;

  return (
    <li className={cn('flex flex-wrap items-start gap-4 border-b border-line px-6 py-5', following ? null : 'opacity-60')}>
      <Avatar initials={creator.initials} tone={creator.tone} size="2xl" />
      <div className="flex min-w-0 flex-1 basis-80 flex-col gap-1.5">
        <Link
          href={routes.creator(creator.profileSlug)}
          className="self-start text-body-lg font-bold text-ink no-underline hover:text-primary"
        >
          {creator.name}
        </Link>
        <p className="m-0 text-sm leading-normal text-body">{creator.bio}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-meta">
          <Badge tone={isLive ? 'success' : 'neutral'} size="md" dot>
            {liveLabel(creator.liveCampaigns)}
          </Badge>
          <span className="inline-flex items-center gap-1.5 font-semibold text-body">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="8" r="3.5" />
              <path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.8a3.3 3.3 0 0 1 0 6.4M18.5 14.5c1.9.8 3 2.7 3 5.5" />
            </svg>
            <span translate="no">{`${formatNumber(followers)} followers`}</span>
          </span>
          <span className="text-slate">{`Following since ${creator.followingSince}`}</span>
        </div>
      </div>
      <Button
        variant={following ? 'secondary' : 'dark'}
        aria-pressed={following}
        aria-label={`${following ? 'Unfollow' : 'Follow'} ${creator.name}`}
        onClick={onToggleFollow}
        className="min-w-28 flex-none"
      >
        {following ? 'Unfollow' : 'Follow'}
      </Button>
    </li>
  );
}
