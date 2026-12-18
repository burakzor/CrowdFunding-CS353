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

/**
 * Pages that bring their own phone chrome (MobileCampaign / MobilePledge designs): a back-button
 * header at the top and a fixed action bar at the bottom ("Back this campaign", "Confirm pledge").
 * On phones the layout hides its own header and tab bar there.
 */
export const OWN_PHONE_CHROME = /^\/campaigns\/[^/]+(\/pledge)?$/;
