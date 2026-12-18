'use client';

import { useState } from 'react';

import { DEFAULT_SELECTED_PLEDGE } from '../_lib/constants';
import { SAMPLE_DELIVERY_REPORTS, SAMPLE_PLEDGES } from '../_lib/sample-data';
import type { DeliveryReport, PledgeFilter } from '../_lib/types';
import DeliveryReportPanel from './DeliveryReportPanel';
import PledgeFilters from './PledgeFilters';
import PledgeOverview from './PledgeOverview';
import PledgeRow from './PledgeRow';
import ShipmentPanel from './ShipmentPanel';
import SurveyPanel from './SurveyPanel';

const NEW_REPORT_STATUS: DeliveryReport['status'] = 'Open';

/** Filterable pledge list with the selected pledge's details, survey, shipment and delivery report. */
export default function PledgesBrowser() {
  const [filter, setFilter] = useState<PledgeFilter>('all');
  const [selectedId, setSelectedId] = useState(DEFAULT_SELECTED_PLEDGE);
  const [answeredSurveys, setAnsweredSurveys] = useState<string[]>([]);
  const [reports, setReports] = useState(SAMPLE_DELIVERY_REPORTS);

  const visible = SAMPLE_PLEDGES.filter((pledge) => filter === 'all' || pledge.status === filter);
  const selected = SAMPLE_PLEDGES.find((pledge) => pledge.id === selectedId) ?? SAMPLE_PLEDGES[0];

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
                  key={pledge.id}
                  pledge={pledge}
                  selected={pledge.id === selected.id}
                  onSelect={() => setSelectedId(pledge.id)}
                />
              ))}
            </ul>
          ) : (
            <p key="empty" className="m-0 px-5 py-4 text-sm text-slate">
              No pledges with this status.
            </p>
          )}
        </section>

        <div className="flex min-w-0 flex-col gap-4.5 lg:flex-1 lg:basis-130">
          <PledgeOverview pledge={selected} />
          {selected.hasSurvey ? (
            <SurveyPanel
              answered={answeredSurveys.includes(selected.id)}
              onSubmit={() =>
                setAnsweredSurveys((ids) => (ids.includes(selected.id) ? ids : [...ids, selected.id]))
              }
            />
          ) : null}
          {selected.shipment ? <ShipmentPanel shipment={selected.shipment} /> : null}
          {selected.shipment ? (
            <DeliveryReportPanel
              key={selected.id}
              report={reports[selected.id]}
              onSend={(text) =>
                setReports((current) => ({
                  ...current,
                  [selected.id]: { status: NEW_REPORT_STATUS, date: 'Today', text },
                }))
              }
            />
          ) : null}
        </div>
      </div>
    </>
  );
}
