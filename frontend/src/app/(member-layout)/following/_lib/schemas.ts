import { z } from 'zod';

import { dateTimeSchema } from '@/lib/http/schemas';

/** `FollowedCreatorResponse` from GET /api/me/following, most recently followed first. */
export const followedCreatorSchema = z.object({
  creatorId: z.number(),
  userName: z.string(),
  fullName: z.string(),
  followedSince: dateTimeSchema,
  bio: z.string().nullable(),
  liveCampaigns: z.number(),
  followerCount: z.number(),
});
export type FollowedCreator = z.infer<typeof followedCreatorSchema>;
