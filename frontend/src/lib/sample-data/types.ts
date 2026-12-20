/**
 * Shapes of the design's sample data. The backend has no REST endpoints yet;
 * when it does, these move to the generated API types and the sample data is
 * replaced by `basicFetch` fetchers in each domain's `_lib/api.ts`.
 */

/** Background tone of an image placeholder or avatar (maps to a `--color-tone-*` token). */
export type Tone =
  | 'sage'
  | 'blue'
  | 'sand'
  | 'rose'
  | 'olive'
  | 'lilac'
  | 'peach'
  | 'sky'
  | 'moss'
  | 'wheat';

export type CategoryName =
  | 'Technology'
  | 'Design'
  | 'Games'
  | 'Film & Video'
  | 'Music'
  | 'Publishing'
  | 'Food & Craft'
  | 'Art';

export interface CampaignSummary {
  id: number;
  title: string;
  creator: string;
  creatorId: number;
  category: CategoryName;
  blurb: string;
  pledged: number;
  goal: number;
  daysLeft: number;
  /** Days since launch; used for "Newest" sorting. */
  ageDays: number;
  tone: Tone;
}

/** The signed-in member shown in the header (sample until auth exists). */
export interface Viewer {
  id: number;
  name: string;
  handle: string;
  initials: string;
  walletBalance: number;
  unreadNotifications: number;
}
