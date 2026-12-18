import { SHIPMENT_FLOW } from './constants';
import type { ShipmentStatus } from './types';

/** The next status in the shipping flow, or `null` once delivered (or lost). */
export function nextShipmentStatus(status: ShipmentStatus): ShipmentStatus | null {
  const index = SHIPMENT_FLOW.indexOf(status);
  if (index < 0 || index >= SHIPMENT_FLOW.length - 1) return null;
  return SHIPMENT_FLOW[index + 1];
}

export function shipmentActionLabel(status: ShipmentStatus) {
  if (status === 'PREPARING') return 'Mark shipped';
  if (status === 'SHIPPED') return 'Mark delivered';
  return 'Done';
}
