import type { Tone } from '@/lib/sample-data/types';

/** Pledge lifecycle as the backend names it: held until the deadline, then captured or refunded. */
export type PledgeStatus = 'HELD' | 'CAPTURED' | 'REFUNDED';

export type PledgeFilter = 'all' | PledgeStatus;

export interface ShipmentStep {
  label: string;
  detail: string;
  done: boolean;
}

export interface Shipment {
  steps: ShipmentStep[];
  carrier: string;
}

export interface MyPledge {
  id: string;
  title: string;
  status: PledgeStatus;
  amount: number;
  /** Row subtitle, e.g. "Lumen Lamp · ends Nov 16". */
  meta: string;
  tier: string;
  region: string;
  pledgedOn: string;
  tone: Tone;
  note: string;
  /** The creator sent a backer survey for this pledge. */
  hasSurvey: boolean;
  shipment: Shipment | null;
}

export interface DeliveryReport {
  status: 'Open' | 'In review' | 'Resolved';
  date: string;
  text: string;
}

export interface SurveyAnswers {
  address: string;
  phone: string;
  copies: string;
  bookplate: 'yes' | 'no';
}
