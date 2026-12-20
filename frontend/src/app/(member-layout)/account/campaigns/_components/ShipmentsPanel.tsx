'use client';

import { Fragment, useState } from 'react';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import InlineMessage from '@/components/ui/InlineMessage';
import Table from '@/components/ui/Table';
import TableCell from '@/components/ui/TableCell';
import TableHeaderCell from '@/components/ui/TableHeaderCell';
import { cn } from '@/lib/cn';
import { formatShortDate } from '@/lib/format';
import { errorMessage } from '@/lib/http/error-message';

import { NEXT_SHIPMENT_STATUSES, SHIPMENT_STATUS } from '../_lib/constants';
import { useCampaignShipments, useCreateShipments } from '../_lib/hooks/useCreatorDashboard';
import type { Shipment } from '../_lib/schemas';
import { shipmentTotals } from '../_lib/utils';
import ShipmentTotalsSummary from './ShipmentTotalsSummary';
import ShipmentUpdateForm from './ShipmentUpdateForm';

interface ShipmentsPanelProps {
  campaignId: number;
}

const COLUMNS = 6;

function trackingLabel(shipment: Shipment) {
  const text = [shipment.carrier, shipment.trackingNo].filter(Boolean).join(' · ');
  return text || '—';
}

/** Shipments (GET /api/shipments?campaignId=): create the missing ones, then move each one along. */
export default function ShipmentsPanel({ campaignId }: ShipmentsPanelProps) {
  const { data: shipments, isPending, isError, error, refetch } = useCampaignShipments(campaignId);
  const create = useCreateShipments();
  const [editingId, setEditingId] = useState<number | null>(null);

  return (
    <Card as="section" padding="none" className="flex flex-col gap-3.5 px-6 py-5.5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="m-0 font-display text-xl font-bold">Shipments</h2>
          <Button variant="secondary" size="sm" disabled={create.isPending} onClick={() => create.mutate(campaignId)}>
            {create.isPending ? 'Creating…' : 'Create shipments'}
          </Button>
        </div>
        {shipments ? <ShipmentTotalsSummary totals={shipmentTotals(shipments)} /> : null}
      </div>
      {create.isSuccess ? (
        <InlineMessage key="created" tone="success">
          <span>Shipments are up to date for all collected physical pledges.</span>
        </InlineMessage>
      ) : null}
      {create.isError ? (
        <InlineMessage key="create-error" tone="error">
          <span>{errorMessage(create.error)}</span>
        </InlineMessage>
      ) : null}
      {isError ? (
        <QueryErrorMessage key="error" error={error} subject="the shipments" onRetry={() => void refetch()} />
      ) : null}
      {isPending ? (
        <p key="loading" className="m-0 text-sm text-slate">
          Loading shipments…
        </p>
      ) : null}
      {shipments && shipments.length === 0 ? (
        <p key="empty" className="m-0 text-sm text-slate">
          No shipments yet. “Create shipments” adds one for every collected pledge with physical items.
        </p>
      ) : null}
      {shipments && shipments.length > 0 ? (
        <div key="table" className="overflow-x-auto">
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
                const badge = SHIPMENT_STATUS[shipment.status];
                const next = NEXT_SHIPMENT_STATUSES[shipment.status];
                const editing = editingId === shipment.shipmentId;
                return (
                  <Fragment key={shipment.shipmentId}>
                    <tr>
                      <TableCell className="font-semibold">{shipment.backerName}</TableCell>
                      <TableCell className="text-body">{`${shipment.tierTitle} · ${shipment.regionName}`}</TableCell>
                      <TableCell className="text-body">{trackingLabel(shipment)}</TableCell>
                      <TableCell className={cn(shipment.late ? 'text-danger' : 'text-body')}>
                        {shipment.estimatedDelivery ? formatShortDate(shipment.estimatedDelivery) : '—'}
                      </TableCell>
                      <TableCell>
                        <Badge tone={badge.tone}>{badge.label}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {next.length > 0 ? (
                          <Button
                            variant="secondary"
                            size="sm"
                            aria-expanded={editing}
                            onClick={() => setEditingId(editing ? null : shipment.shipmentId)}
                          >
                            {editing ? 'Cancel' : 'Update'}
                          </Button>
                        ) : (
                          <span className="text-meta text-slate">Done</span>
                        )}
                      </TableCell>
                    </tr>
                    {editing ? (
                      <tr>
                        <td colSpan={COLUMNS} className="border-b border-line bg-mist px-3 py-3">
                          <ShipmentUpdateForm shipment={shipment} onDone={() => setEditingId(null)} />
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </Table>
        </div>
      ) : null}
      <span className="text-meta text-slate">
        The address is copied from the backer’s profile when the shipment is marked shipped. A shipment delivered
        after the region’s estimated date counts as late.
      </span>
    </Card>
  );
}
