import type { ButtonVariant } from '@/components/ui/button-styles';
import { routes } from '@/constants/routes';

export type LoginRole = 'member' | 'admin';

export interface LoginRoleOption {
  id: LoginRole;
  label: string;
  placeholder: string;
  submitLabel: string;
  submitVariant: ButtonVariant;
  /** Where "Log in" goes until real auth exists. */
  redirectTo: string;
}

export const LOGIN_ROLES: LoginRoleOption[] = [
  {
    id: 'member',
    label: 'Member',
    placeholder: 'you@example.com',
    submitLabel: 'Log in',
    submitVariant: 'primary',
    redirectTo: routes.explore,
  },
  {
    id: 'admin',
    label: 'Administrator',
    placeholder: 'admin@seedline.app',
    submitLabel: 'Log in as administrator',
    submitVariant: 'dark',
    redirectTo: routes.adminReview,
  },
];

export const BRAND_BENEFITS = [
  'Every member can back and create campaigns',
  'A wallet with simulated funds for pledging',
  'Follow creators and set deadline reminders',
];

/** The campaign featured on the brand panel's progress card. */
export const FEATURED_CAMPAIGN_SLUG = 'lumen';
