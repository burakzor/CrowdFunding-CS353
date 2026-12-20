import type { MemberProfile, ShippingAddress, TeamInvitation } from './types';

/**
 * Sample data for Profile, Address, Bio and Team Invitations.
 * Replace with `basicFetch` hooks from `_lib/api.ts` during API integration
 * (`GET /api/me`, `PUT /api/me/{profile,address,bio}`, `GET/PUT /api/me/invitations`).
 */
export const SAMPLE_PROFILE: MemberProfile = {
  fullName: 'Talha Berktan Baş',
  userName: 'talhab',
  email: 'talha@seedline.app',
  phoneNumber: '+90 532 555 0142',
};

export const SAMPLE_ADDRESS: ShippingAddress = {
  street: 'Üniversiteler Mah. 1600. Cad. No: 12',
  city: 'Ankara',
  postalCode: '06800',
  country: 'Türkiye',
};

export const SAMPLE_BIO =
  'Independent product designer and printmaker based in Ankara. Building small-batch desk objects and illustrated city maps.';

export const SAMPLE_INVITATIONS: TeamInvitation[] = [
  {
    campaignId: 1,
    campaignTitle: 'Lumen — Modular Desk Lamp',
    creatorName: 'Atelier Nord',
    role: 'DESIGNER',
    invitedAt: 'Nov 10, 2026',
    status: 'PENDING',
  },
  {
    campaignId: 5,
    campaignTitle: 'Orbit Mini — Pocket Weather Station',
    creatorName: 'Northbeam Labs',
    role: 'ENGINEER',
    invitedAt: 'Nov 4, 2026',
    status: 'PENDING',
  },
];
