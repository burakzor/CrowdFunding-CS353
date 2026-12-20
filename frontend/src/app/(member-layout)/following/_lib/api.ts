import { z } from 'zod';

import { basicFetch } from '@/lib/http/basic-fetch';

import { followedCreatorSchema } from './schemas';

export function fetchFollowing() {
  return basicFetch('/api/me/following', { schema: z.array(followedCreatorSchema) });
}
