import { z } from 'zod';

/*
 * Team invitations (Group B). Kept apart from the profile form's schemas so both can change in parallel.
 */

export const TEAM_ROLES = ['MANAGER', 'DESIGNER', 'ENGINEER', 'MARKETER', 'DEVELOPER', 'OTHER'] as const;
export type TeamRole = (typeof TEAM_ROLES)[number];

/** `InvitationResponse` from GET /api/me/invitations (pending invitations only, newest first). */
export const invitationSchema = z.object({
  campaignId: z.number(),
  title: z.string(),
  memberId: z.number(),
  role: z.enum(TEAM_ROLES).or(z.string()),
  status: z.string(),
});
export type Invitation = z.infer<typeof invitationSchema>;
