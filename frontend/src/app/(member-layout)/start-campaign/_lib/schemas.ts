import { z } from 'zod';

import { decimalNumberSchema } from '@/lib/campaigns/schemas';

export const campaignCreatedSchema = z.object({ campaignId: z.number().int() });
export const goalCreatedSchema = z.object({ goalNo: z.number().int() });
export const itemCreatedSchema = z.object({ itemId: z.number().int() });
export const tierCreatedSchema = z.object({ tierNo: z.number().int() });

export const shippingResponseSchema = z.object({
  regionId: z.number().int(),
  cost: decimalNumberSchema,
  estimatedDeliveryDate: z.string(),
});

export const itemResponseSchema = z.object({
  itemId: z.number().int(),
  name: z.string(),
  description: z.string().nullable(),
  weight: decimalNumberSchema.nullable(),
  link: z.string().nullable(),
  shipping: z.array(shippingResponseSchema),
});
export type DraftItemApiResponse = z.infer<typeof itemResponseSchema>;
export const itemListSchema = z.array(itemResponseSchema);

export const campaignBasicsFormSchema = z
  .object({
    title: z.string().trim().min(1, 'Campaign title is required').max(120, 'Title must be 120 characters or fewer'),
    description: z.string().trim().min(1, 'Description is required'),
    categoryId: z.number().int().positive('Choose a category'),
    fundingGoal: z.number().positive('Funding goal must be greater than 0'),
    deadlineDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a deadline date'),
  })
  .refine(
    (data) => {
      const deadline = new Date(`${data.deadlineDate}T23:59:59Z`);
      const now = new Date();
      return deadline.getTime() > now.getTime();
    },
    { path: ['deadlineDate'], message: 'Deadline must be in the future' },
  )
  .refine(
    (data) => {
      const deadline = new Date(`${data.deadlineDate}T23:59:59Z`);
      const maxDeadline = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000);
      return deadline.getTime() <= maxDeadline.getTime();
    },
    { path: ['deadlineDate'], message: 'Campaign duration cannot exceed 60 days' },
  );
export type CampaignBasicsFormValues = z.infer<typeof campaignBasicsFormSchema>;

export const shippingRuleSchema = z.object({
  regionId: z.number().int().positive('Select a region'),
  cost: z.number().min(0, 'Shipping cost cannot be negative'),
  estimatedDeliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose an estimated delivery date'),
});

export const rewardItemFormSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('PHYSICAL'),
    name: z.string().trim().min(1, 'Item name is required').max(100, 'Max 100 characters'),
    description: z.string().trim().optional().default(''),
    weight: z.number().positive('Weight must be greater than 0'),
    shipping: z.array(shippingRuleSchema).min(1, 'Add at least one shipping region for a physical item'),
  }),
  z.object({
    kind: z.literal('DIGITAL'),
    name: z.string().trim().min(1, 'Item name is required').max(100, 'Max 100 characters'),
    description: z.string().trim().optional().default(''),
    link: z.string().trim().url('Enter a valid download URL (https://...)'),
  }),
]);
export type RewardItemFormValues = z.infer<typeof rewardItemFormSchema>;

export const rewardTierFormSchema = z.object({
  title: z.string().trim().min(1, 'Tier title is required').max(100, 'Max 100 characters'),
  description: z.string().trim().optional().default(''),
  minAmount: z.number().positive('Minimum pledge must be greater than 0'),
  quantityLimit: z.number().int().positive('Quantity limit must be positive').nullable(),
  items: z
    .array(
      z.object({
        itemId: z.number().int().positive(),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1, 'Select at least one reward item for this tier'),
});
export type RewardTierFormValues = z.infer<typeof rewardTierFormSchema>;

export const stretchGoalFormSchema = z.object({
  targetAmount: z.number().positive('Target amount must be greater than 0'),
  description: z.string().trim().min(1, 'Describe what backers unlock'),
});
export type StretchGoalFormValues = z.infer<typeof stretchGoalFormSchema>;

export const teamRoleSchema = z.enum(['MANAGER', 'DESIGNER', 'ENGINEER', 'MARKETER', 'DEVELOPER', 'OTHER']);
export type TeamRoleValue = z.infer<typeof teamRoleSchema>;

export const invitationCandidateSchema = z.object({
  memberId: z.number().int(),
  userName: z.string(),
});
export type InvitationCandidate = z.infer<typeof invitationCandidateSchema>;
export const invitationCandidateListSchema = z.array(invitationCandidateSchema);

export const invitationResponseSchema = z.object({
  campaignId: z.number().int(),
  title: z.string(),
  memberId: z.number().int(),
  role: z.string(),
  status: z.string(),
});
export type InvitationApiResponse = z.infer<typeof invitationResponseSchema>;

export const pendingInvitationSchema = z.object({
  memberId: z.number().int(),
  userName: z.string(),
  fullName: z.string(),
  role: z.string(),
  invitedAt: z.string(),
});
export type PendingInvitationApiResponse = z.infer<typeof pendingInvitationSchema>;
export const pendingInvitationListSchema = z.array(pendingInvitationSchema);

export const inviteMemberFormSchema = z.object({
  memberId: z.number().int().positive('Select a member from search results'),
  role: teamRoleSchema,
});
export type InviteMemberFormValues = z.infer<typeof inviteMemberFormSchema>;
