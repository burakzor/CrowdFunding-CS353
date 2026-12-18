'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';

interface FollowButtonProps {
  creatorName: string;
  initiallyFollowing?: boolean;
}

/** Follow / Following toggle on the creator chip (local state until the follow API exists). */
export default function FollowButton({ creatorName, initiallyFollowing = false }: FollowButtonProps) {
  const [following, setFollowing] = useState(initiallyFollowing);

  return (
    <Button
      variant={following ? 'tint' : 'dark'}
      size="sm"
      aria-pressed={following}
      aria-label={following ? `Following ${creatorName}` : `Follow ${creatorName}`}
      onClick={() => setFollowing((value) => !value)}
      className="h-10 md:text-sm"
    >
      {following ? 'Following' : 'Follow'}
    </Button>
  );
}
