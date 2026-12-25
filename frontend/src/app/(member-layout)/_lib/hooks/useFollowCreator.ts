'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@/lib/http/query-keys';

import { fetchCreatorProfile, followCreator, unfollowCreator } from '../api';
import type { CreatorProfile } from '../schemas';

/** A creator's public profile, including whether the viewer follows them. */
export function useCreatorProfile(creatorId: number) {
  return useQuery({
    queryKey: queryKeys.creators.profile(creatorId),
    queryFn: () => fetchCreatorProfile(creatorId),
  });
}

interface ToggleFollowInput {
  creatorId: number;
  follow: boolean;
}

interface ToggleFollowOptions {
  /**
   * Refetch GET /api/me/following right away (default). The Following page turns this off so an
   * unfollowed row stays on screen, dimmed, and can be followed again; the list is only marked stale
   * and refetches the next time the page is opened.
   */
  refreshFollowingList?: boolean;
}

/** Follow or unfollow a creator, then update the cached profile and (optionally) the Following list. */
export function useToggleFollow({ refreshFollowingList = true }: ToggleFollowOptions = {}) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ creatorId, follow }: ToggleFollowInput) =>
      follow ? followCreator(creatorId) : unfollowCreator(creatorId),
    onSuccess: (_data, { creatorId, follow }) => {
      queryClient.setQueryData<CreatorProfile>(queryKeys.creators.profile(creatorId), (profile) =>
        profile
          ? {
              ...profile,
              following: follow,
              followerCount: Math.max(0, profile.followerCount + (follow === profile.following ? 0 : follow ? 1 : -1)),
            }
          : profile,
      );
    },
    onSettled: (_data, _error, { creatorId }) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.creators.profile(creatorId) });
      void queryClient.invalidateQueries({
        queryKey: queryKeys.me.following,
        refetchType: refreshFollowingList ? 'active' : 'none',
      });
    },
  });
}
