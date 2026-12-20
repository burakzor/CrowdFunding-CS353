import type { PledgeStatus } from '@/app/(member-layout)/_lib/schemas';

export type PledgeFilter = 'all' | PledgeStatus;

/** One step of the shipment timeline. */
export interface ShipmentStep {
  label: string;
  detail: string;
  state: 'done' | 'todo' | 'failed';
}
