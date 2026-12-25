import type { Pledge } from '@/app/(member-layout)/_lib/schemas';
import { formatDate, formatShortDate } from '@/lib/format';

import type { BackerSurvey, MyShipment } from './schemas';
import type { ShipmentStep } from './types';

/** Row subtitle: "Lamp tier · ends Nov 16" / "Lamp tier · collected" / "Lamp tier · released". */
export function pledgeMeta(pledge: Pledge) {
  if (pledge.status === 'CAPTURED') return `${pledge.tierTitle} · collected`;
  if (pledge.status === 'REFUNDED') return `${pledge.tierTitle} · released`;
  return pledge.deadline ? `${pledge.tierTitle} · ends ${formatShortDate(pledge.deadline)}` : pledge.tierTitle;
}

/** What happens (or happened) to the pledged money. */
export function pledgeNote(pledge: Pledge) {
  if (pledge.status === 'CAPTURED') return 'The campaign reached its goal and your pledge was collected.';
  if (pledge.status === 'REFUNDED') {
    return 'The campaign didn’t reach its goal or was stopped, so the amount went back to your wallet.';
  }
  const until = pledge.deadline ? ` until ${formatDate(pledge.deadline)}` : ' until the deadline';
  return `The amount is held in your wallet${until}. It is collected only if the campaign reaches its goal.`;
}

/** Preparing → Shipped → Delivered (or Lost / Returned) with dates and tracking. */
export function shipmentSteps(shipment: MyShipment): ShipmentStep[] {
  const shipped = shipment.status !== 'PREPARING';
  const tracking = [shipment.carrier, shipment.trackingNo].filter(Boolean).join(' · ');
  const estimate = shipment.estimatedDelivery ? `Estimated ${formatDate(shipment.estimatedDelivery)}` : 'Not delivered yet';

  const last: ShipmentStep =
    shipment.status === 'LOST' || shipment.status === 'RETURNED'
      ? {
          label: shipment.status === 'LOST' ? 'Lost in transit' : 'Returned to the creator',
          detail: 'The creator has been told. You can report the problem below.',
          state: 'failed',
        }
      : {
          label: 'Delivered',
          detail: shipment.deliveredAt
            ? `${formatDate(shipment.deliveredAt)}${shipment.late ? ' · late' : ''}`
            : `${estimate}${shipment.late ? ' · overdue' : ''}`,
          state: shipment.status === 'DELIVERED' ? 'done' : 'todo',
        };

  return [
    { label: 'Preparing', detail: `${shipment.tierTitle} · to ${shipment.regionName}`, state: 'done' },
    {
      label: 'Shipped',
      detail: shipped ? [shipment.shipDate ? formatDate(shipment.shipDate) : null, tracking || null].filter(Boolean).join(' · ') || 'On its way' : 'Not shipped yet',
      state: shipped ? 'done' : 'todo',
    },
    last,
  ];
}

/** True once the whole estimated delivery day (`YYYY-MM-DD`) is over. */
export function isDeliveryOverdue(estimatedDelivery: string | null, today = new Date()) {
  return estimatedDelivery !== null && new Date(`${estimatedDelivery}T23:59:59`) < today;
}

/** A backer can report a missing reward once the estimated delivery date has passed. */
export function canReportShipment(shipment: MyShipment) {
  if (shipment.status === 'DELIVERED') return false;
  if (shipment.status === 'LOST' || shipment.status === 'RETURNED' || shipment.late) return true;
  return isDeliveryOverdue(shipment.estimatedDelivery);
}

/** Status pill for a backer's survey: closed and partly answered (e.g. seeded data) reads as such. */
export function surveyStatus(survey: BackerSurvey): { label: string; done: boolean } {
  const answeredCount = survey.questions.filter((q) => q.answer !== null && q.answer.trim() !== '').length;
  if (survey.answered) return { label: 'Answered', done: true };
  if (survey.open) {
    return { label: answeredCount > 0 ? 'Partly answered' : 'Not answered yet', done: false };
  }
  if (answeredCount === 0) return { label: 'Closed · not answered', done: false };
  return { label: `Closed · ${answeredCount} of ${survey.questions.length} answered`, done: false };
}

/** The link if it is a real http(s) URL, else null: a stored `javascript:` or `data:` link must never be clickable. */
export function safeDownloadUrl(link: string) {
  try {
    const { protocol } = new URL(link);
    return protocol === 'https:' || protocol === 'http:' ? link : null;
  } catch {
    return null;
  }
}
