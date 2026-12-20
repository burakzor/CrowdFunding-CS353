import { z } from 'zod';

export const categoryPayloadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Category name is required')
    .max(50, 'Category name must be 50 characters or fewer'),
  parentCategoryId: z.number().int().positive().nullable(),
});
export type CategoryPayload = z.infer<typeof categoryPayloadSchema>;
