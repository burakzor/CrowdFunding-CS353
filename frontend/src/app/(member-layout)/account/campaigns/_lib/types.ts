export type CreatorCampaignStatus = 'DRAFT' | 'PENDING_REVIEW' | 'SUCCESSFUL' | 'REJECTED' | 'FAILED';

export interface CampaignRejection {
  reviewedOn: string;
  reason: string;
}

export interface CreatorCampaign {
  id: string;
  title: string;
  status: CreatorCampaignStatus;
  /** One-line summary under the title in the list, e.g. "Goal $25,000 · 45 days". */
  meta: string;
  summary: string;
  /** Submission date, shown while the campaign waits for review. */
  submittedOn?: string;
  rejection?: CampaignRejection;
}

export interface CampaignPayout {
  collected: number;
  backers: number;
  feePercent: number;
  fee: number;
  paid: number;
  paidOn: string;
}

export interface BackerSurvey {
  id: string;
  title: string;
  rewardTier: string;
  questions: number;
  due: string;
  answered: number;
  recipients: number;
}

export type ShipmentStatus = 'PREPARING' | 'SHIPPED' | 'DELIVERED' | 'LOST';

export interface Shipment {
  id: string;
  backer: string;
  /** "Tier · region" */
  tierRegion: string;
  /** "Carrier · tracking" */
  tracking: string;
  estimated: string;
  status: ShipmentStatus;
  late: boolean;
}

export interface ShipmentTotals {
  delivered: number;
  shipped: number;
  preparing: number;
  late: number;
}
