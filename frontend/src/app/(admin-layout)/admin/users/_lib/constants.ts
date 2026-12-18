import type { BadgeTone } from '@/components/ui/Badge';

import type { AccountStatus, UserRole } from './types';

export const ACCOUNT_STATUSES: AccountStatus[] = ['ACTIVE', 'SUSPENDED', 'DISABLED'];

export const STATUS_DOT: Record<AccountStatus, string> = {
  ACTIVE: 'bg-primary',
  SUSPENDED: 'bg-attention',
  DISABLED: 'bg-muted',
};

export const ROLE_TONE: Record<UserRole, BadgeTone> = {
  Admin: 'ink',
  Creator: 'success',
  Backer: 'info',
};

export const CATEGORY_HINT = 'A category with campaigns or subcategories can’t be deleted.';
export const DUPLICATE_CATEGORY_ERROR = 'A category with this name already exists — names are unique.';
