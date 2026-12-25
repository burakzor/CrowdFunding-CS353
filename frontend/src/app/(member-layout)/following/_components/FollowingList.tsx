'use client';

import { useState } from 'react';

import { useToggleFollow } from '@/app/(member-layout)/_lib/hooks/useFollowCreator';
import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';
import { errorMessage } from '@/lib/http/error-message';

import { useFollowing } from '../_lib/hooks/useFollowing';
import CreatorRow from './CreatorRow';

/** A copy of `ids` with `id` added or removed. */
function withId(ids: ReadonlySet<number>, id: number, present: boolean): ReadonlySet<number> {
  const next = new Set(ids);
  if (present) next.add(id);
  else next.delete(id);
  return next;
}

/**
 * "Creators you follow" card (GET /api/me/following). Unfollowing keeps the row on screen, dimmed,
 * so it can be undone; the list drops it the next time the page is opened. Rows save independently.
 */
export default function FollowingList() {
  const { data: creators, isPending, isError, error, refetch } = useFollowing();
  const toggle = useToggleFollow({ refreshFollowingList: false });
  const [unfollowed, setUnfollowed] = useState<ReadonlySet<number>>(() => new Set());
  const [pendingIds, setPendingIds] = useState<ReadonlySet<number>>(() => new Set());
  const [toggleError, setToggleError] = useState<unknown>(null);
  const followingCount = (creators ?? []).filter((creator) => !unfollowed.has(creator.creatorId)).length;

  function toggleFollow(creatorId: number) {
    const follow = unfollowed.has(creatorId);
    setToggleError(null);
    setPendingIds((current) => withId(current, creatorId, true));
    // mutateAsync, because mutate() only runs its callbacks for the latest of several quick clicks.
    void toggle
      .mutateAsync({ creatorId, follow })
      .then(() => setUnfollowed((current) => withId(current, creatorId, !follow)))
      .catch((error: unknown) => setToggleError(error))
      .finally(() => setPendingIds((current) => withId(current, creatorId, false)));
  }

  return (
    <Card
      as="section"
      padding="none"
      aria-labelledby="following-h"
      aria-busy={isPending}
      className="flex flex-col overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-line px-6 py-5">
        <div className="flex items-center gap-2.5">
          <h2 id="following-h" className="m-0 font-display text-xl font-bold">
            Creators you follow
          </h2>
          {creators ? <Badge tone="success">{`${followingCount} following`}</Badge> : null}
        </div>
        <span className="text-meta text-slate">Most recently followed first</span>
      </div>
      {toggleError ? (
        <p role="alert" className="m-0 border-b border-line px-6 py-3 text-sm text-danger">
          {errorMessage(toggleError)}
        </p>
      ) : null}
      {isError ? (
        <div key="error" className="p-6">
          <QueryErrorMessage error={error} subject="the creators you follow" onRetry={() => void refetch()} />
        </div>
      ) : null}
      {isPending ? (
        <p key="loading" className="m-0 px-6 py-8 text-sm text-slate">
          Loading…
        </p>
      ) : null}
      {creators && creators.length === 0 ? (
        <p key="empty" className="m-0 px-6 py-8 text-sm text-slate">
          You don’t follow anyone yet. Use the Follow button on a campaign page to hear when its creator launches
          something new.
        </p>
      ) : null}
      {creators && creators.length > 0 ? (
        <ul key="list" className="m-0 list-none p-0">
          {creators.map((creator) => (
            <CreatorRow
              key={creator.creatorId}
              creator={creator}
              following={!unfollowed.has(creator.creatorId)}
              pending={pendingIds.has(creator.creatorId)}
              onToggleFollow={() => toggleFollow(creator.creatorId)}
            />
          ))}
        </ul>
      ) : null}
      <p className="m-0 bg-mist px-6 py-4 text-meta text-slate">Follow more creators from their campaign pages.</p>
    </Card>
  );
}
