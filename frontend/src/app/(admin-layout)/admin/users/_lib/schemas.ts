import { z } from 'zod';

import { pageResponseSchema } from '@/lib/http/parse-response';

const UTF8_ENCODER = new TextEncoder();
const BCRYPT_MAX_BYTES = 72;

export const categoryPayloadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Category name is required')
    .max(50, 'Category name must be 50 characters or fewer'),
  parentCategoryId: z.number().int().positive().nullable(),
});
export type CategoryPayload = z.infer<typeof categoryPayloadSchema>;

export const accountStatusSchema = z.enum(['ACTIVE', 'SUSPENDED', 'DISABLED']);
export type AdminAccountStatus = z.infer<typeof accountStatusSchema>;

export const userSummarySchema = z.object({
  userId: z.number().int(),
  fullName: z.string(),
  userName: z.string(),
  userEmail: z.string(),
  roles: z.array(z.string()),
  registrationDate: z.string(),
  status: accountStatusSchema,
});
export type UserSummaryApiResponse = z.infer<typeof userSummarySchema>;

export const userPageSchema = pageResponseSchema(userSummarySchema);
export type UserPageApiResponse = z.infer<typeof userPageSchema>;

export const createAdminFormSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(150, 'Full name must be 150 characters or fewer'),
  userName: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(100, 'Username must be 100 characters or fewer')
    .regex(/^[A-Za-z0-9._-]+$/, 'Only letters, numbers, ".", "_" and "-" are allowed'),
  email: z.string().trim().email('Enter a valid email address').max(255, 'Email is too long'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be 72 characters or fewer')
    .refine((value) => UTF8_ENCODER.encode(value).length <= BCRYPT_MAX_BYTES, 'Password exceeds 72 bytes'),
});
export type CreateAdminPayload = z.infer<typeof createAdminFormSchema>;

export const updateUserStatusSchema = z.object({
  status: accountStatusSchema,
});
export type UpdateUserStatusPayload = z.infer<typeof updateUserStatusSchema>;
