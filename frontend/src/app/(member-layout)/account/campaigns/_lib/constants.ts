import type { BadgeTone } from '@/components/ui/Badge';

import type { CreatorCampaignStatus, ShipmentStatus } from './types';

export const CAMPAIGN_STATUS: Record<CreatorCampaignStatus, { label: string; tone: BadgeTone }> = {
  SUCCESSFUL: { label: 'Funded', tone: 'success' },
  PENDING_REVIEW: { label: 'Pending review', tone: 'amber' },
  REJECTED: { label: 'Rejected', tone: 'danger' },
  FAILED: { label: 'Not funded', tone: 'neutral' },
  DRAFT: { label: 'Draft', tone: 'neutral-strong' },
};

export const SHIPMENT_STATUS: Record<ShipmentStatus, { label: string; tone: BadgeTone }> = {
  PREPARING: { label: 'Preparing', tone: 'neutral-strong' },
  SHIPPED: { label: 'Shipped', tone: 'info' },
  DELIVERED: { label: 'Delivered', tone: 'success' },
  LOST: { label: 'Lost', tone: 'danger' },
};

/** A shipment moves PREPARING → SHIPPED → DELIVERED; the creator advances it one step at a time. */
export const SHIPMENT_FLOW: ShipmentStatus[] = ['PREPARING', 'SHIPPED', 'DELIVERED'];

export const SURVEY_ANSWER_TYPES = ['SHORT_TEXT', 'LONG_TEXT', 'NUMBER', 'YES_NO', 'DATE'] as const;
