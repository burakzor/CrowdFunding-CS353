'use client';

import { useCreatorProfile, useToggleFollow } from '@/app/(member-layout)/_lib/hooks/useFollowCreator';
import Button from '@/components/ui/Button';
import { errorMessage } from '@/lib/http/error-message';

interface FollowButtonProps {
  creatorId: number;
  creatorName: string;
}

/**
 * Follow / Following toggle on the creator chip. The state comes from GET /api/creators/{id}
 * (`following`); clicking sends PUT or DELETE /api/creators/{id}/follow.
 */
export default function FollowButton({ creatorId, creatorName }: FollowButtonProps) {
  const profile = useCreatorProfile(creatorId);
  const toggle = useToggleFollow();
  const following = profile.data?.following ?? false;

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variant={following ? 'tint' : 'dark'}
        size="sm"
        aria-pressed={following}
        aria-label={following ? `Following ${creatorName}` : `Follow ${creatorName}`}
        disabled={profile.isPending || toggle.isPending}
        onClick={() => toggle.mutate({ creatorId, follow: !following })}
        className="h-10 md:text-sm"
      >
        {following ? 'Following' : 'Follow'}
      </Button>
      {toggle.isError ? (
        <span role="alert" className="max-w-40 text-right text-xs text-danger">
          {errorMessage(toggle.error)}
        </span>
      ) : null}
    </div>
  );
}
