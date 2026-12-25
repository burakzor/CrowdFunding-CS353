import { z } from 'zod';

export const commentResponseSchema = z.object({
  commentId: z.number().int(),
  userId: z.number().int(),
  userName: z.string(),
  parentCommentId: z.number().int().nullable(),
  content: z.string(),
  postedAt: z.string(),
  tags: z.array(z.number().int()),
});
export type CommentApiResponse = z.infer<typeof commentResponseSchema>;

export const commentListSchema = z.array(commentResponseSchema);

export const commentCreatedSchema = z.object({
  commentId: z.number().int(),
});
export type CommentCreatedResponse = z.infer<typeof commentCreatedSchema>;

export const MAX_COMMENT_LENGTH = 4000;

export const createCommentSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Write a comment before posting')
    .max(MAX_COMMENT_LENGTH, 'Comment must be 4,000 characters or fewer'),
  parentCommentId: z.number().int().positive().nullable().optional(),
  tags: z.array(z.number().int().positive()).max(50).optional(),
});
export type CreateCommentPayload = z.infer<typeof createCommentSchema>;
