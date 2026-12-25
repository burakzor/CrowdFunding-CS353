import { z } from 'zod';

const UTF8_ENCODER = new TextEncoder();
const BCRYPT_MAX_BYTES = 72;

export const accountTypeSchema = z.enum(['ADMIN', 'MEMBER']);
export type AccountType = z.infer<typeof accountTypeSchema>;

export const addressSchema = z.object({
  street: z.string(),
  city: z.string(),
  postalCode: z.string(),
  country: z.string(),
});
export type MemberAddress = z.infer<typeof addressSchema>;

export const meSchema = z.object({
  userId: z.number().int(),
  fullName: z.string(),
  userName: z.string(),
  email: z.string(),
  phoneNumber: z.string().nullable(),
  registrationDate: z.string(),
  accountType: accountTypeSchema,
  isCreator: z.boolean(),
  isBacker: z.boolean(),
  bio: z.string().nullable(),
  address: addressSchema.nullable(),
});
export type MeResponse = z.infer<typeof meSchema>;

export const loginSchema = z.object({
  login: z.string().trim().min(1, 'Enter your username or email'),
  password: z.string().min(1, 'Enter your password'),
  accountType: accountTypeSchema,
  rememberMe: z.boolean().optional(),
});
export type LoginPayload = z.infer<typeof loginSchema>;

export const registerFormSchema = z
  .object({
    fullName: z.string().trim().min(1, 'Full name is required').max(150, 'Full name must be 150 characters or fewer'),
    userName: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .max(100, 'Username must be 100 characters or fewer')
      .regex(/^[A-Za-z0-9._-]+$/, 'Only letters, numbers, ".", "_" and "-" are allowed'),
    email: z.string().trim().email('Enter a valid email address').max(255, 'Email is too long'),
    phoneNumber: z.string().trim().max(30, 'Phone number must be 30 characters or fewer').optional().default(''),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be 72 characters or fewer')
      .refine((value) => value.trim().length > 0, 'Password cannot be blank spaces')
      .refine((value) => UTF8_ENCODER.encode(value).length <= BCRYPT_MAX_BYTES, 'Password exceeds 72 bytes'),
    confirmPassword: z.string().min(1, 'Repeat your password'),
    terms: z.literal(true, { message: 'You must agree to the Terms of Use to continue' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });
export type RegisterFormValues = z.infer<typeof registerFormSchema>;

export interface RegisterPayload {
  fullName: string;
  userName: string;
  email: string;
  password: string;
  phoneNumber: string | null;
}

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(150, 'Full name must be 150 characters or fewer'),
  phoneNumber: z.string().trim().max(30, 'Phone number must be 30 characters or fewer').optional().default(''),
});
export type UpdateProfilePayload = z.infer<typeof updateProfileSchema>;

export const updateAddressSchema = z
  .object({
    street: z.string().trim().max(255, 'Street must be 255 characters or fewer'),
    city: z.string().trim().max(100, 'City must be 100 characters or fewer'),
    postalCode: z.string().trim().max(20, 'Postal code must be 20 characters or fewer'),
    country: z.string().trim().max(100, 'Country must be 100 characters or fewer'),
  })
  .refine(
    (addr) => {
      const filled = [addr.street, addr.city, addr.postalCode, addr.country].filter((part) => part.length > 0).length;
      return filled === 0 || filled === 4;
    },
    {
      path: ['street'],
      message: 'Provide all four address fields, or leave all four blank to clear your address',
    },
  );
export type UpdateAddressPayload = z.infer<typeof updateAddressSchema>;

export const updateBioSchema = z.object({
  bio: z.string().trim().max(2000, 'Bio must be 2,000 characters or fewer'),
});
export type UpdateBioPayload = z.infer<typeof updateBioSchema>;

/** Extract 1–2 uppercase initials from a display name. */
export function initialsFromName(name: string): string {
  const letters = name
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? '')
    .join('');
  return letters || 'U';
}

/** Collect Zod safeParse issues into a first-error-per-field dictionary. */
export function collectFieldErrors(issues: z.core.$ZodIssue[]): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? 'form');
    if (!errors[key]) {
      errors[key] = issue.message;
    }
  }
  return errors;
}
