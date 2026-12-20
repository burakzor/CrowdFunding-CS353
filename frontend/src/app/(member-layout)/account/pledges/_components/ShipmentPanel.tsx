import Card from '@/components/ui/Card';
import { cn } from '@/lib/cn';

import type { MyShipment } from '../_lib/schemas';
import { shipmentSteps } from '../_lib/utils';

interface ShipmentPanelProps {
  shipment: MyShipment;
}

const DOT = {
  done: 'border-primary bg-primary',
  todo: 'border-muted bg-surface',
  failed: 'border-danger bg-danger',
} as const;

/** Shipment timeline (preparing → shipped → delivered, or lost / returned) with tracking. */
export default function ShipmentPanel({ shipment }: ShipmentPanelProps) {
  return (
    <Card as="section" padding="none" className="flex flex-col gap-3.5 px-6 py-5.5">
      <h2 className="m-0 font-display text-lg font-bold">Shipment</h2>
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {shipmentSteps(shipment).map((step) => (
          <li key={step.label} className="flex items-start gap-3">
            <span aria-hidden="true" className={cn('size-5.5 flex-none rounded-full border-2', DOT[step.state])} />
            <div className="flex flex-col gap-0.5">
              <strong className={cn('text-sm', step.state === 'failed' && 'text-danger')}>{step.label}</strong>
              <span className="text-meta text-slate">{step.detail}</span>
            </div>
          </li>
        ))}
      </ol>
      <span className="text-meta text-slate">The address comes from your profile when the shipment is created.</span>
    </Card>
  );
}
