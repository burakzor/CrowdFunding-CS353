export interface MemberProfile {
  fullName: string;
  userName: string;
  email: string;
  phoneNumber: string;
}

export interface ShippingAddress {
  street: string;
  city: string;
  postalCode: string;
  country: string;
}

export type InvitationStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED';

export interface TeamInvitation {
  campaignId: number;
  campaignTitle: string;
  creatorName: string;
  role: 'MANAGER' | 'DESIGNER' | 'ENGINEER' | 'MARKETER' | 'DEVELOPER' | 'OTHER';
  invitedAt: string;
  status: InvitationStatus;
}
