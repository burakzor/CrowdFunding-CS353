import { routes } from '@/constants/routes';

export interface AdminNavItem {
  label: string;
  href: string;
}

export const ADMIN_NAV: AdminNavItem[] = [
  { label: 'Campaign review', href: routes.adminReview },
  { label: 'Delivery reports', href: routes.adminReports },
  { label: 'Platform analytics', href: routes.adminAnalytics },
  { label: 'Users & categories', href: routes.adminUsers },
];

export function isAdminNavActive(href: string, pathname: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}
