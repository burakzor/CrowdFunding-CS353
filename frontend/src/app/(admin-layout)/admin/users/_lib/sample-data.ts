/**
 * Design sample data for user and category management. Replace with `basicFetch`
 * fetchers in `_lib/api.ts` once the backend exposes the user and category endpoints.
 */
import type { Category, PlatformUser } from './types';

export const SAMPLE_USERS: PlatformUser[] = [
  { id: 'u1', name: 'Talha Berktan Baş', handle: 'talhab', email: 'talha@example.com', roles: ['Creator', 'Backer'], registeredOn: 'Sep 3, 2026', status: 'ACTIVE' },
  { id: 'u2', name: 'Atelier Nord', handle: 'ateliernord', email: 'hello@ateliernord.no', roles: ['Creator', 'Backer'], registeredOn: 'Mar 12, 2025', status: 'ACTIVE' },
  { id: 'u3', name: 'Ege Koyuncu', handle: 'egek', email: 'ege@example.com', roles: ['Backer'], registeredOn: 'Sep 4, 2026', status: 'ACTIVE' },
  { id: 'u4', name: 'Northwind Kites', handle: 'northwind', email: 'team@northwindkites.com', roles: ['Creator', 'Backer'], registeredOn: 'Jan 8, 2026', status: 'SUSPENDED' },
  { id: 'u5', name: 'Mert Polat', handle: 'mpolat', email: 'mert.polat@example.com', roles: ['Backer'], registeredOn: 'Feb 19, 2026', status: 'DISABLED' },
  { id: 'u6', name: 'Deniz Kaya', handle: 'dkaya', email: 'deniz@seedline.app', roles: ['Admin'], registeredOn: 'Jan 2, 2025', status: 'ACTIVE' },
];

export const SAMPLE_CATEGORIES: Category[] = [
  { name: 'Technology', parent: null, campaigns: 14 },
  { name: 'Gadgets', parent: 'Technology', campaigns: 9 },
  { name: 'Open hardware', parent: 'Technology', campaigns: 5 },
  { name: 'Design', parent: null, campaigns: 11 },
  { name: 'Product design', parent: 'Design', campaigns: 7 },
  { name: 'Home & living', parent: 'Design', campaigns: 4 },
  { name: 'Games', parent: null, campaigns: 8 },
  { name: 'Tabletop', parent: 'Games', campaigns: 5 },
  { name: 'Video games', parent: 'Games', campaigns: 3 },
  { name: 'Film & Video', parent: null, campaigns: 4 },
  { name: 'Music', parent: null, campaigns: 3 },
  { name: 'Publishing', parent: null, campaigns: 6 },
  { name: 'Photo books', parent: 'Publishing', campaigns: 2 },
  { name: 'Food & Craft', parent: null, campaigns: 5 },
  { name: 'Crafts', parent: 'Food & Craft', campaigns: 3 },
];
