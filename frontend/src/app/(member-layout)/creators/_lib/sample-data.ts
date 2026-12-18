import { routes } from '@/constants/routes';

import type { CreatorProfile } from './types';

/*
 * Design sample data for creator profiles. The backend has no user/follow
 * endpoints yet; replace this with `_lib/api.ts` fetchers built on `basicFetch`.
 *
 * Only Lumen has a detail page in the sample data, so every card opens it,
 * as every card does in the design.
 */

const ATELIER_NORD: CreatorProfile = {
  slug: 'atelier-nord',
  name: 'Atelier Nord',
  initials: 'AN',
  tone: 'sage',
  bio: 'Two industrial designers in Oslo making modular lighting and small furniture from recycled aluminium and oak.',
  followers: 1248,
  viewerFollows: true,
  featuredCampaign: { slug: 'lumen', title: 'Lumen — Modular Desk Lamp' },
  campaigns: [
    {
      id: 'lumen',
      title: 'Lumen — Modular Desk Lamp',
      blurb: 'Recycled-aluminium lamp with swappable heads and a walnut base.',
      status: 'live',
      statusLabel: 'Live',
      raised: 99940,
      goal: 60000,
      when: '9 days left',
      tone: 'sage',
      href: routes.campaign('lumen'),
    },
    {
      id: 'halo',
      title: 'Halo — Pendant Light',
      blurb: 'A folded-aluminium pendant that packs flat and clicks together.',
      status: 'live',
      statusLabel: 'Live',
      raised: 6210,
      goal: 40000,
      when: '29 days left',
      tone: 'moss',
      href: routes.campaign('lumen'),
    },
    {
      id: 'frame',
      title: 'Frame — Oak Wall Shelf',
      blurb: 'A three-piece oak shelf that hangs on a single rail.',
      status: 'ended',
      statusLabel: 'Funded',
      raised: 48300,
      goal: 40000,
      when: 'Ended Mar 2026',
      tone: 'wheat',
      href: routes.campaign('lumen'),
    },
  ],
  team: [
    { name: 'Can Öztürk', role: 'Manager', initials: 'CÖ', tone: 'blue' },
    { name: 'Deniz Aydın', role: 'Designer', initials: 'DA', tone: 'sand' },
    { name: 'Mert Şahin', role: 'Engineer', initials: 'MŞ', tone: 'lilac' },
  ],
};

const CREATORS = [ATELIER_NORD];

/** Slugs to prerender with `generateStaticParams`. */
export function sampleCreatorSlugs() {
  return CREATORS.map((creator) => ({ slug: creator.slug }));
}

/** Profile for a creator slug, or `undefined` when unknown (call `notFound()`). */
export function getSampleCreator(slug: string) {
  return CREATORS.find((creator) => creator.slug === slug);
}
