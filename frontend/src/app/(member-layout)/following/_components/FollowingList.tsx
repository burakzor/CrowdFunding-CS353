'use client';

import { useState } from 'react';

import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';

import type { FollowedCreator } from '../_lib/types';

import CreatorRow from './CreatorRow';

interface FollowingListProps {
  creators: FollowedCreator[];
}

/** "Creators you follow" card. Unfollowing keeps the row (dimmed) so it can be undone. */
export default function FollowingList({ creators }: FollowingListProps) {
  const [unfollowed, setUnfollowed] = useState<ReadonlySet<string>>(() => new Set());
  const followingCount = creators.filter((creator) => !unfollowed.has(creator.slug)).length;

  function toggleFollow(slug: string) {
    setUnfollowed((current) => {
      const next = new Set(current);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  return (
    <Card as="section" padding="none" aria-labelledby="following-h" className="flex flex-col overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-6 py-5">
        <div className="flex items-center gap-2.5">
          <h2 id="following-h" className="m-0 font-display text-xl font-bold">
            Creators you follow
          </h2>
          <Badge tone="success">{`${followingCount} following`}</Badge>
        </div>
        <span className="text-meta text-slate">Most recently followed first</span>
      </div>
      <ul className="m-0 list-none p-0">
        {creators.map((creator) => (
          <CreatorRow
            key={creator.slug}
            creator={creator}
            following={!unfollowed.has(creator.slug)}
            onToggleFollow={() => toggleFollow(creator.slug)}
          />
        ))}
      </ul>
      <p className="m-0 bg-mist px-6 py-4 text-meta text-slate">Follow more creators from their profile pages.</p>
    </Card>
  );
}
