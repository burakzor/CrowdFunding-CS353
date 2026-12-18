import Card from '@/components/ui/Card';
import { cn } from '@/lib/cn';

import type { Shipment } from '../_lib/types';

interface ShipmentPanelProps {
  shipment: Shipment;
}

/** Shipment timeline (preparing → shipped → delivered) and the tracking line. */
export default function ShipmentPanel({ shipment }: ShipmentPanelProps) {
  return (
    <Card as="section" padding="none" className="flex flex-col gap-3.5 px-6 py-5.5">
      <h2 className="m-0 font-display text-lg font-bold">Shipment</h2>
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {shipment.steps.map((step) => (
          <li key={step.label} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className={cn(
                'size-5.5 flex-none rounded-full border-2',
                step.done ? 'border-primary bg-primary' : 'border-muted bg-surface',
              )}
            />
            <div className="flex flex-col gap-0.5">
              <strong className="text-sm">{step.label}</strong>
              <span className="text-meta text-slate">{step.detail}</span>
            </div>
          </li>
        ))}
      </ol>
      <span className="text-meta text-slate">{shipment.carrier}</span>
    </Card>
  );
}
