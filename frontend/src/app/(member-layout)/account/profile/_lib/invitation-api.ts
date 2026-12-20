import { z } from 'zod';

import { basicFetch } from '@/lib/http/basic-fetch';

import { invitationSchema } from './invitation-schemas';

export function fetchInvitations() {
  return basicFetch('/api/me/invitations', { schema: z.array(invitationSchema) });
}

export function respondToInvitation(campaignId: number, accept: boolean) {
  return basicFetch(`/api/me/invitations/${campaignId}?accept=${accept}`, { method: 'PUT' });
}
