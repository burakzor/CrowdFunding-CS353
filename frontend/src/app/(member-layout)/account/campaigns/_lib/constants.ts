import type { CampaignStatus } from '@/app/(member-layout)/_lib/schemas';
import type { BadgeTone } from '@/components/ui/Badge';

import type { ShipmentStatus, SurveyQuestionType } from './schemas';

export const CAMPAIGN_STATUS: Record<CampaignStatus, { label: string; tone: BadgeTone }> = {
  LIVE: { label: 'Live', tone: 'success' },
  SUCCESSFUL: { label: 'Funded', tone: 'success' },
  PENDING_REVIEW: { label: 'Pending review', tone: 'amber' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  FAILED: { label: 'Not funded', tone: 'neutral' },
  SUSPENDED: { label: 'Suspended', tone: 'danger' },
  DRAFT: { label: 'Draft', tone: 'neutral-strong' },
};

export const SHIPMENT_STATUS: Record<ShipmentStatus, { label: string; tone: BadgeTone }> = {
  PREPARING: { label: 'Preparing', tone: 'neutral-strong' },
  SHIPPED: { label: 'Shipped', tone: 'info' },
  DELIVERED: { label: 'Delivered', tone: 'success' },
  LOST: { label: 'Lost', tone: 'danger' },
  RETURNED: { label: 'Returned', tone: 'danger' },
};

/** Status changes the backend allows: PREPARING → SHIPPED → DELIVERED, LOST or RETURNED. */
export const NEXT_SHIPMENT_STATUSES: Record<ShipmentStatus, ShipmentStatus[]> = {
  PREPARING: ['SHIPPED'],
  SHIPPED: ['DELIVERED', 'LOST', 'RETURNED'],
  DELIVERED: [],
  LOST: [],
  RETURNED: [],
};

export const SURVEY_TYPE_LABEL: Record<SurveyQuestionType, string> = {
  SHORT_TEXT: 'Short text',
  LONG_TEXT: 'Long text',
  NUMBER: 'Number',
  YES_NO: 'Yes / No',
  DATE: 'Date',
};

/** Statuses whose pledges, backers and tiers are worth showing. */
export const STATUSES_WITH_STATS: CampaignStatus[] = ['LIVE', 'SUCCESSFUL', 'FAILED', 'SUSPENDED'];
