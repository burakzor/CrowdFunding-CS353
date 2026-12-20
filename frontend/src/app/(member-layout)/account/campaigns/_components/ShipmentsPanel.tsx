'use client';

import { useState } from 'react';

import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';
import { cn } from '@/lib/cn';

import { SHIPMENT_STATUS } from '../_lib/constants';
import type { Shipment, ShipmentStatus, ShipmentTotals } from '../_lib/types';
import { nextShipmentStatus, shipmentActionLabel } from '../_lib/utils';
import ShipmentTotalsSummary from './ShipmentTotalsSummary';

interface ShipmentsPanelProps {
  shipments: Shipment[];
  totals: ShipmentTotals;
}

/** Shipments table; "Mark shipped" / "Mark delivered" advance a row's status locally. */
export default function ShipmentsPanel({ shipments, totals }: ShipmentsPanelProps) {
  const [statusOverrides, setStatusOverrides] = useState<Record<string, ShipmentStatus>>({});
  const [createdNotice, setCreatedNotice] = useState(false);

  function advance(shipment: Shipment) {
    const current = statusOverrides[shipment.id] ?? shipment.status;
    const next = nextShipmentStatus(current);
    if (next) setStatusOverrides((prev) => ({ ...prev, [shipment.id]: next }));
  }

  return (
    <Card as="section" padding="none" className="flex flex-col gap-3.5 px-6 py-5.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="m-0 font-display text-xl font-bold">Shipments</h2>
          <Button variant="secondary" size="sm" onClick={() => setCreatedNotice(true)}>
            Create shipments
          </Button>
        </div>
        <ShipmentTotalsSummary totals={totals} />
      </div>
      {createdNotice ? (
        <p role="status" className="m-0 rounded-field border border-primary/25 bg-primary-wash px-3.5 py-2 text-sm text-primary">
          Shipments are up to date for all captured physical pledges.
        </p>
      ) : null}
      <div className="overflow-x-auto">
        <Table className="min-w-190">
          <thead>
            <tr>
              <TableHeaderCell>Backer</TableHeaderCell>
              <TableHeaderCell>Tier · region</TableHeaderCell>
              <TableHeaderCell>Carrier · tracking</TableHeaderCell>
              <TableHeaderCell>Estimated</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>
                <span className="sr-only">Action</span>
              </TableHeaderCell>
            </tr>
          </thead>
          <tbody>
            {shipments.map((shipment) => {
              const status = statusOverrides[shipment.id] ?? shipment.status;
              const badge = SHIPMENT_STATUS[status];
              const canAdvance = nextShipmentStatus(status) !== null;
              return (
                <tr key={shipment.id}>
                  <TableCell className="font-semibold">{shipment.backer}</TableCell>
                  <TableCell className="text-body">{shipment.tierRegion}</TableCell>
                  <TableCell className="text-body">{shipment.tracking}</TableCell>
                  <TableCell className={cn(shipment.late ? 'text-danger' : 'text-body')}>{shipment.estimated}</TableCell>
                  <TableCell>
                    <Badge tone={badge.tone}>{badge.label}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-disabled={!canAdvance || undefined}
                      onClick={() => advance(shipment)}
                    >
                      {shipmentActionLabel(status)}
                    </Button>
                  </TableCell>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </div>
      <span className="text-meta text-slate">
        The address is copied from the backer’s profile when the shipment is created. A shipment delivered after the
        region’s estimated date counts as late.
      </span>
    </Card>
  );
}
