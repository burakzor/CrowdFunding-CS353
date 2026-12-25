'use client';

import { usePathname } from 'next/navigation';

import { useCreatorProfile, useToggleFollow } from '@/app/(member-layout)/_lib/hooks/useFollowCreator';
import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { errorMessage } from '@/lib/http/error-message';

interface FollowButtonProps {
  creatorId: number;
  creatorName: string;
}

/**
 * Follow / Following toggle on the creator chip. The state comes from GET /api/creators/{id}
 * (`following`); clicking sends PUT or DELETE /api/creators/{id}/follow. Signed out it links to the
 * log-in page; administrators and the creator themself can't follow, so they don't see it.
 */
export default function FollowButton({ creatorId, creatorName }: FollowButtonProps) {
  const pathname = usePathname();
  const { data: me } = useMe();
  const profile = useCreatorProfile(creatorId);
  const toggle = useToggleFollow();
  const following = profile.data?.following ?? false;

  if (me?.accountType === 'ADMIN' || me?.userId === creatorId) return null;
  if (me === null) {
    return (
      <ButtonLink
        href={routes.loginWithReturn(pathname)}
        variant="dark"
        size="sm"
        aria-label={`Follow ${creatorName}: log in first`}
        className="h-10 md:text-sm"
      >
        Follow
      </ButtonLink>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Button
        variant={following ? 'tint' : 'dark'}
        size="sm"
        aria-pressed={following}
        aria-label={following ? `Following ${creatorName}` : `Follow ${creatorName}`}
        disabled={!me || profile.isPending || toggle.isPending}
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
