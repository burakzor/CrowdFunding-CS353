'use client';

import { useCreatorProfile, useToggleFollow } from '@/app/(member-layout)/_lib/hooks/useFollowCreator';
import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { errorMessage } from '@/lib/http/error-message';

import FollowUpCard from './FollowUpCard';

interface FollowCreatorCardProps {
  creatorId: number;
  creatorName: string;
}

/** Offers to follow the campaign's creator, or confirms the viewer already does. */
export default function FollowCreatorCard({ creatorId, creatorName }: FollowCreatorCardProps) {
  const profile = useCreatorProfile(creatorId);
  const toggle = useToggleFollow();

  if (profile.data?.following) {
    return (
      <FollowUpCard
        title={`You follow ${creatorName}`}
        description="You’ll be notified when this creator launches a new campaign."
        action={
          <ButtonLink href={routes.following} variant="tint">
            View following
          </ButtonLink>
        }
      />
    );
  }

  return (
    <FollowUpCard
      done={false}
      title={`Follow ${creatorName}`}
      description="Get a notification when this creator launches a new campaign."
      action={
        <div className="flex flex-col items-start gap-1.5">
          <Button
            variant="dark"
            disabled={profile.isPending || toggle.isPending}
            onClick={() => toggle.mutate({ creatorId, follow: true })}
          >
            Follow
          </Button>
          {toggle.isError ? (
            <span role="alert" className="text-meta text-danger">
              {errorMessage(toggle.error)}
            </span>
          ) : null}
        </div>
      }
    />
  );
}
