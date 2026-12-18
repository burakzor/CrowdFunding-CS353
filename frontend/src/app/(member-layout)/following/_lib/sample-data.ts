/**
 * Design sample data for the Following page (most recently followed first). Replace with a
 * `basicFetch` fetcher in `_lib/api.ts` once the backend exposes the follow endpoints.
 *
 * Only Atelier Nord has a sample profile page, so every row links there (as in the design)
 * instead of to a profile that would 404.
 */
import type { FollowedCreator } from './types';

export const SAMPLE_FOLLOWED_CREATORS: FollowedCreator[] = [
  {
    slug: 'atelier-nord',
    profileSlug: 'atelier-nord',
    name: 'Atelier Nord',
    initials: 'AN',
    tone: 'sage',
    bio: 'Two industrial designers in Oslo making modular lighting and small furniture from recycled aluminium and oak.',
    followers: 1248,
    liveCampaigns: 2,
    followingSince: 'Nov 2, 2026',
  },
  {
    slug: 'selin-arda',
    profileSlug: 'atelier-nord',
    name: 'Selin Arda',
    initials: 'SA',
    tone: 'sand',
    bio: 'Photographer and writer from İzmir. Publishing a travel photo book about rural Anatolia.',
    followers: 312,
    liveCampaigns: 1,
    followingSince: 'Oct 21, 2026',
  },
  {
    slug: 'northbeam-labs',
    profileSlug: 'atelier-nord',
    name: 'Northbeam Labs',
    initials: 'NB',
    tone: 'olive',
    bio: 'Hardware studio building open-source weather and air-quality sensors for home and classroom use.',
    followers: 2067,
    liveCampaigns: 1,
    followingSince: 'Sep 30, 2026',
  },
  {
    slug: 'tidequarry-games',
    profileSlug: 'atelier-nord',
    name: 'Tidequarry Games',
    initials: 'TG',
    tone: 'sky',
    bio: 'Three-person indie studio making calm puzzle games with hand-drawn art.',
    followers: 154,
    liveCampaigns: 0,
    followingSince: 'Aug 14, 2026',
  },
  {
    slug: 'kiln-and-moss',
    profileSlug: 'atelier-nord',
    name: 'Kiln & Moss',
    initials: 'KM',
    tone: 'peach',
    bio: 'Ceramics workshop in Eskişehir producing stoneware tableware in small batches.',
    followers: 89,
    liveCampaigns: 0,
    followingSince: 'Jun 5, 2026',
  },
];
