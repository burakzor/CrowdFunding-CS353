'use client';

import { useState } from 'react';

import { useMyPledges } from '@/app/(member-layout)/_lib/hooks/useMyPledges';
import QueryErrorMessage from '@/components/features/QueryErrorMessage';
import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';

import { useMyDeliveryReports, useMyShipments, useMySurveys } from '../_lib/hooks/useMyPledgeExtras';
import type { PledgeFilter } from '../_lib/types';
import DeliveryReportPanel from './DeliveryReportPanel';
import PledgeFilters from './PledgeFilters';
import PledgeOverview from './PledgeOverview';
import PledgeRow from './PledgeRow';
import ShipmentPanel from './ShipmentPanel';
import SurveyPanel from './SurveyPanel';

/** Filterable pledge list (GET /api/pledges) with the selected pledge's survey, shipment and delivery report. */
export default function PledgesBrowser() {
  const pledges = useMyPledges();
  const surveys = useMySurveys();
  const shipments = useMyShipments();
  const reports = useMyDeliveryReports();
  const [filter, setFilter] = useState<PledgeFilter>('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);

  if (pledges.isError) {
    return <QueryErrorMessage error={pledges.error} subject="your pledges" onRetry={() => void pledges.refetch()} />;
  }
  if (!pledges.data) {
    return (
      <p aria-busy="true" className="m-0 text-sm text-slate">
        Loading your pledges…
      </p>
    );
  }
  if (pledges.data.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-card border border-line bg-surface px-6 py-5">
        <p className="m-0 text-sm text-slate">You haven’t backed any campaigns yet.</p>
        <ButtonLink href={routes.explore}>Explore campaigns</ButtonLink>
      </div>
    );
  }

  const visible = pledges.data.filter((pledge) => filter === 'all' || pledge.status === filter);
  // Only a pledge that is on screen can be selected; an empty filter shows no detail panel.
  const selected = visible.find((pledge) => pledge.campaignId === selectedId) ?? visible[0];
  const pledgeSurveys = (surveys.data ?? []).filter((survey) => survey.campaignId === selected?.campaignId);
  const shipment = shipments.data?.find((s) => s.campaignId === selected?.campaignId);
  const report = reports.data?.find((r) => r.campaignId === selected?.campaignId);

  return (
    <>
      <PledgeFilters selected={filter} onSelect={(next) => setFilter(next)} />

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <section
          aria-label="Pledges"
          className="min-w-0 overflow-hidden rounded-card border border-line bg-surface lg:flex-1 lg:basis-105"
        >
          {visible.length > 0 ? (
            <ul key="list" className="m-0 list-none p-0">
              {visible.map((pledge) => (
                <PledgeRow
                  key={pledge.campaignId}
                  pledge={pledge}
                  selected={pledge.campaignId === selected?.campaignId}
                  onSelect={() => setSelectedId(pledge.campaignId)}
                />
              ))}
            </ul>
          ) : (
            <p key="empty" className="m-0 px-5 py-4 text-sm text-slate">
              No pledges with this status.
            </p>
          )}
        </section>

        {selected ? (
          <div className="flex min-w-0 flex-col gap-4.5 lg:flex-1 lg:basis-130">
            <PledgeOverview pledge={selected} />
            {pledgeSurveys.map((survey) => (
              <SurveyPanel key={`${survey.campaignId}-${survey.surveyNo}`} survey={survey} />
            ))}
            {shipment ? <ShipmentPanel shipment={shipment} /> : null}
            {/* Wait for both lists: until then a missing shipment or report is unknown, not absent. */}
            {selected.status === 'CAPTURED' && shipments.isSuccess && reports.isSuccess ? (
              <DeliveryReportPanel key={selected.campaignId} pledge={selected} shipment={shipment} report={report} />
            ) : null}
          </div>
        ) : null}
      </div>
    </>
  );
}
