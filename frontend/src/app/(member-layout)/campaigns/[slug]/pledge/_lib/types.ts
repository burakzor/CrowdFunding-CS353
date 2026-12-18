import type { RegionCode } from '@/app/(member-layout)/campaigns/_lib/types';

/** The member whose referral link brought the viewer to the pledge page. */
export interface Referrer {
  name: string;
  initials: string;
}

/** One row of the "Pledge checks" list. */
export interface PledgeCheck {
  id: string;
  ok: boolean;
  text: string;
}

/** Everything the summary derives from the selected tier, region and amount. */
export interface PledgeQuote {
  ships: boolean;
  shipCost: number;
  minimum: number;
  amount: number;
  extra: number;
  balanceAfter: number;
  checks: PledgeCheck[];
  allOk: boolean;
}

/** The pledge shown on the confirmation page. */
export interface ConfirmedPledge {
  tierId: string;
  region: RegionCode;
  amount: number;
  pledgedOn: string;
  reminderAt: string;
}
