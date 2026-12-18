export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'DISABLED';

export type UserRole = 'Admin' | 'Creator' | 'Backer';

export interface PlatformUser {
  id: string;
  name: string;
  handle: string;
  email: string;
  roles: UserRole[];
  registeredOn: string;
  status: AccountStatus;
}

export interface Category {
  name: string;
  /** Name of the parent category; `null` for a top-level category. */
  parent: string | null;
  campaigns: number;
}
