import { routes } from '@/constants/routes';
import { parseNumericId } from '@/lib/sample-data/campaigns';

import type { CreatorProfile } from './types';

/*
 * Design sample data for creator profiles. Replace this with `_lib/api.ts`
 * fetchers built on `basicFetch` during Group B integration.
 *
 * Only Atelier Nord has a detail page in the sample data, so every card opens it,
 * as every card does in the design.
 */

const ATELIER_NORD: CreatorProfile = {
  id: 1,
  name: 'Atelier Nord',
  initials: 'AN',
  tone: 'sage',
  bio: 'Two industrial designers in Oslo making modular lighting and small furniture from recycled aluminium and oak.',
  followers: 1248,
  viewerFollows: true,
  featuredCampaign: { id: 1, title: 'Lumen — Modular Desk Lamp' },
  campaigns: [
    {
      id: '1',
      title: 'Lumen — Modular Desk Lamp',
      blurb: 'Recycled-aluminium lamp with swappable heads and a walnut base.',
      status: 'live',
      statusLabel: 'Live',
      raised: 99940,
      goal: 60000,
      when: '9 days left',
      tone: 'sage',
      href: routes.campaign(1),
    },
    {
      id: '10',
      title: 'Halo — Pendant Light',
      blurb: 'A folded-aluminium pendant that packs flat and clicks together.',
      status: 'live',
      statusLabel: 'Live',
      raised: 6210,
      goal: 40000,
      when: '29 days left',
      tone: 'moss',
      href: routes.campaign(1),
    },
    {
      id: '11',
      title: 'Frame — Oak Wall Shelf',
      blurb: 'A three-piece oak shelf that hangs on a single rail.',
      status: 'ended',
      statusLabel: 'Funded',
      raised: 48300,
      goal: 40000,
      when: 'Ended Mar 2026',
      tone: 'wheat',
      href: routes.campaign(1),
    },
  ],
  team: [
    { name: 'Can Öztürk', role: 'Manager', initials: 'CÖ', tone: 'blue' },
    { name: 'Deniz Aydın', role: 'Designer', initials: 'DA', tone: 'sand' },
    { name: 'Mert Şahin', role: 'Engineer', initials: 'MŞ', tone: 'lilac' },
  ],
};

const CREATORS = [ATELIER_NORD];

/** Profile for a numeric creator id, or `undefined` when unknown (call `notFound()`). */
export function getSampleCreator(id: number | string) {
  const numericId = parseNumericId(id);
  if (numericId === null) return undefined;
  return CREATORS.find((creator) => creator.id === numericId);
}
