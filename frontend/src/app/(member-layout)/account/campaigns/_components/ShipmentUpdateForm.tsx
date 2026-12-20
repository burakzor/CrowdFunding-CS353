'use client';

import { type FormEvent, useState } from 'react';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import Select from '@/components/ui/Select';
import { errorMessage } from '@/lib/http/error-message';

import { NEXT_SHIPMENT_STATUSES, SHIPMENT_STATUS } from '../_lib/constants';
import { useUpdateShipment } from '../_lib/hooks/useCreatorDashboard';
import { type Shipment, SHIPMENT_LIMITS, type ShipmentStatus } from '../_lib/schemas';

interface ShipmentUpdateFormProps {
  shipment: Shipment;
  onDone: () => void;
}

/** Moves a shipment to its next status (PATCH /api/shipments/{id}); shipping takes an optional carrier and tracking number. */
export default function ShipmentUpdateForm({ shipment, onDone }: ShipmentUpdateFormProps) {
  const options = NEXT_SHIPMENT_STATUSES[shipment.status];
  const [status, setStatus] = useState<ShipmentStatus>(options[0] ?? shipment.status);
  const [carrier, setCarrier] = useState(shipment.carrier ?? '');
  const [trackingNo, setTrackingNo] = useState(shipment.trackingNo ?? '');
  const update = useUpdateShipment();
  const prefix = `shipment-${shipment.shipmentId}`;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    update.mutate(
      {
        shipmentId: shipment.shipmentId,
        status,
        ...(status === 'SHIPPED' ? { carrier: carrier.trim(), trackingNo: trackingNo.trim() } : {}),
      },
      { onSuccess: onDone },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${prefix}-status`}>New status</Label>
          <Select
            id={`${prefix}-status`}
            value={status}
            onChange={(event) => setStatus(event.target.value as ShipmentStatus)}
          >
            {options.map((option) => (
              <option key={option} value={option}>
                {SHIPMENT_STATUS[option].label}
              </option>
            ))}
          </Select>
        </div>
        {status === 'SHIPPED' ? (
          <>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${prefix}-carrier`}>Carrier (optional)</Label>
              <Input
                id={`${prefix}-carrier`}
                maxLength={SHIPMENT_LIMITS.carrier}
                value={carrier}
                onChange={(event) => setCarrier(event.target.value)}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={`${prefix}-tracking`}>Tracking number (optional)</Label>
              <Input
                id={`${prefix}-tracking`}
                maxLength={SHIPMENT_LIMITS.trackingNo}
                value={trackingNo}
                onChange={(event) => setTrackingNo(event.target.value)}
              />
            </div>
          </>
        ) : null}
        <Button type="submit" disabled={update.isPending}>
          {update.isPending ? 'Saving…' : 'Save'}
        </Button>
      </div>
      {update.isError ? (
        <span role="alert" className="text-meta text-danger">
          {errorMessage(update.error)}
        </span>
      ) : null}
    </form>
  );
}
