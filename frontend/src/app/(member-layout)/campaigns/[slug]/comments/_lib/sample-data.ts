import { SAMPLE_VIEWER } from '@/lib/sample-data/viewer';

import type { CommentAuthor, CommentThread } from './types';

/*
 * Design sample data for the campaign Q&A page. The backend has no comment
 * endpoints yet; replace this with `_lib/api.ts` fetchers built on `basicFetch`.
 */

const PEOPLE = {
  atelierNord: { id: 'atelier-nord', name: 'Atelier Nord', initials: 'AN', tone: 'sage', role: 'Owner' },
  can: { id: 'can-ozturk', name: 'Can Öztürk', initials: 'CÖ', tone: 'blue', role: 'Manager' },
  deniz: { id: 'deniz-aydin', name: 'Deniz Aydın', initials: 'DA', tone: 'sand', role: 'Designer' },
  mert: { id: 'mert-sahin', name: 'Mert Şahin', initials: 'MŞ', tone: 'lilac', role: 'Engineer' },
  sena: { id: 'sena-kurt', name: 'Sena Kurt', initials: 'SK', tone: 'peach', role: null },
  jonas: { id: 'jonas-weber', name: 'Jonas Weber', initials: 'JW', tone: 'sky', role: null },
} satisfies Record<string, CommentAuthor>;

/** The signed-in member, as a comment author. */
export const VIEWER_AUTHOR: CommentAuthor = {
  id: SAMPLE_VIEWER.handle,
  name: SAMPLE_VIEWER.name,
  initials: SAMPLE_VIEWER.initials,
  tone: 'ink',
  role: null,
};

/** Team members who can be tagged, in the order the design lists them. */
export const QA_TEAM: CommentAuthor[] = [PEOPLE.atelierNord, PEOPLE.can, PEOPLE.deniz, PEOPLE.mert];

export const SAMPLE_THREADS: CommentThread[] = [
  {
    id: 'thread-1',
    author: PEOPLE.sena,
    time: '2 hours ago',
    tag: 'Deniz Aydın',
    text: 'Will the Sage colourway be available for the Workshop Kit too, or only the assembled lamps?',
    replies: [
      {
        id: 'reply-1-1',
        author: PEOPLE.deniz,
        time: '1 hour ago',
        text: 'If we reach $120,000, Sage is unlocked for every tier, including the Workshop Kit.',
      },
    ],
  },
  {
    id: 'thread-2',
    author: PEOPLE.jonas,
    time: 'Yesterday',
    tag: '',
    text: 'What is the cable length, and does the USB-C dock work with a 20 W phone charger?',
    replies: [
      {
        id: 'reply-2-1',
        author: PEOPLE.mert,
        time: 'Yesterday',
        text: 'The cable is 1.8 m. Any 20 W USB-C charger works; 30 W gives full brightness on all three heads.',
      },
      { id: 'reply-2-2', author: PEOPLE.jonas, time: '20 hours ago', text: 'Perfect, thanks!' },
    ],
  },
  {
    id: 'thread-3',
    author: VIEWER_AUTHOR,
    time: 'Nov 3',
    tag: 'Can Öztürk',
    text: 'Is there an estimated shipping date for Türkiye?',
    replies: [
      {
        id: 'reply-3-1',
        author: PEOPLE.can,
        time: 'Nov 3',
        text: 'Rewards ship from Ankara, so Türkiye gets them first — the estimate is March 2027.',
      },
    ],
  },
];

/** Threads plus replies, shown next to the Q&A tab. */
export function countComments(threads: CommentThread[]) {
  return threads.reduce((count, thread) => count + 1 + thread.replies.length, 0);
}
