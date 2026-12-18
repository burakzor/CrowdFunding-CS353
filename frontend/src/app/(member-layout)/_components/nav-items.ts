import { routes } from '@/constants/routes';

export interface NavItem {
  label: string;
  href: string;
  /** Path prefixes that mark this item as the current section. */
  matches: string[];
}

export const PRIMARY_NAV: NavItem[] = [
  { label: 'Explore', href: routes.explore, matches: ['/explore', '/campaigns', '/creators'] },
  { label: 'Following', href: routes.following, matches: ['/following'] },
  { label: 'Start a campaign', href: routes.startCampaign, matches: ['/start-campaign'] },
];

export function isActive(item: NavItem, pathname: string) {
  return item.matches.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
