import { routes } from '@/constants/routes';

export interface PublicNavItem {
  label: string;
  href: string;
}

/** In-page anchors on the home page (the "How it works" and creators sections). */
export const HOW_IT_WORKS_ID = 'how';
export const CREATORS_ID = 'creators';

export const HOW_IT_WORKS_HREF = `${routes.home}#${HOW_IT_WORKS_ID}`;
export const CREATORS_HREF = `${routes.home}#${CREATORS_ID}`;

/** Primary links of the signed-out header. */
export const PUBLIC_NAV: PublicNavItem[] = [
  { label: 'Explore', href: routes.explore },
  { label: 'How it works', href: HOW_IT_WORKS_HREF },
  { label: 'Start a campaign', href: CREATORS_HREF },
];
