import type { ShipmentTotals } from '../_lib/types';

interface ShipmentTotalsSummaryProps {
  totals: ShipmentTotals;
}

export default function ShipmentTotalsSummary({ totals }: ShipmentTotalsSummaryProps) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 text-meta text-body">
      <span>
        <strong>{String(totals.delivered)}</strong>
        <span> delivered</span>
      </span>
      <span>
        <strong>{String(totals.shipped)}</strong>
        <span> shipped</span>
      </span>
      <span>
        <strong>{String(totals.preparing)}</strong>
        <span> preparing</span>
      </span>
      <span className="text-danger">
        <strong>{String(totals.late)}</strong>
        <span> late</span>
      </span>
    </div>
  );
}
