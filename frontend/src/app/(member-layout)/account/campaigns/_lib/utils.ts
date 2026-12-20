import { formatCurrency, formatShortDate } from '@/lib/format';

import type { MyCampaign, Shipment } from './schemas';
import type { ShipmentTotals } from './types';

/** One line under the title in the list, e.g. "$18,400 of $12,000 · ended Oct 1". */
export function campaignMeta(campaign: MyCampaign) {
  const goal = formatCurrency(campaign.fundingGoal);
  const deadline = campaign.deadline ? formatShortDate(campaign.deadline) : null;
  switch (campaign.status) {
    case 'LIVE':
      return `${formatCurrency(campaign.currentAmount)} of ${goal}${deadline ? ` · ends ${deadline}` : ''}`;
    case 'SUCCESSFUL':
    case 'FAILED':
    case 'SUSPENDED':
      return `${formatCurrency(campaign.currentAmount)} of ${goal}${deadline ? ` · ended ${deadline}` : ''}`;
    default:
      return `Goal ${goal}${deadline ? ` · deadline ${deadline}` : ''}`;
  }
}

/** The status-specific explanation under the title. */
export function campaignSummary(campaign: MyCampaign) {
  switch (campaign.status) {
    case 'DRAFT':
      return 'Not submitted yet. Finish the details and submit it for review.';
    case 'PENDING_REVIEW':
      return 'Waiting for an administrator. It goes live on the start date once approved.';
    case 'REJECTED':
      return 'The campaign was rejected. Fix the issue below and submit it again.';
    case 'LIVE':
      return `Live and collecting pledges — ${campaign.progressPct}% funded so far.`;
    case 'SUCCESSFUL':
      return `Funded at ${campaign.progressPct}%. The payout is in your wallet; now collect survey answers and ship the rewards.`;
    case 'FAILED':
      return 'The campaign ended below its goal. Every pledge was released back to the backers.';
    case 'SUSPENDED':
      return 'An administrator suspended this campaign. Pledges were released back to the backers.';
  }
}

export function shipmentTotals(shipments: Shipment[]): ShipmentTotals {
  return {
    delivered: shipments.filter((s) => s.status === 'DELIVERED').length,
    shipped: shipments.filter((s) => s.status === 'SHIPPED').length,
    preparing: shipments.filter((s) => s.status === 'PREPARING').length,
    late: shipments.filter((s) => s.late).length,
  };
}

/** The end of the chosen day, in the browser's time zone, as an ISO date-time. */
export function endOfDayIso(date: string) {
  return new Date(`${date}T23:59:59`).toISOString();
}

/** Tomorrow as `YYYY-MM-DD`, the earliest due date a survey can have. */
export function tomorrowDate(now = new Date()) {
  const next = new Date(now);
  next.setDate(next.getDate() + 1);
  const month = String(next.getMonth() + 1).padStart(2, '0');
  const day = String(next.getDate()).padStart(2, '0');
  return `${next.getFullYear()}-${month}-${day}`;
}
