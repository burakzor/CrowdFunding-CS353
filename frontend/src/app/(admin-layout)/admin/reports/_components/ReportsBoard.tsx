'use client';

import { useState } from 'react';

import QueryErrorMessage from '@/components/features/QueryErrorMessage';

import { useDeliveryReports, useHandleDeliveryReport } from '../_lib/hooks/useDeliveryReports';
import type { ReportStatus } from '../_lib/schemas';
import type { ReportFilter } from '../_lib/types';
import { isOpenReport, matchesFilter } from '../_lib/utils';
import ReportDetail from './ReportDetail';
import ReportFilters from './ReportFilters';
import ReportsTable from './ReportsTable';

/** Status filter, the reports table (GET /api/admin/delivery-reports) and the selected report's detail panel. */
export default function ReportsBoard() {
  const { data: reports, isPending, isError, error, refetch } = useDeliveryReports();
  const handle = useHandleDeliveryReport();
  const [filter, setFilter] = useState<ReportFilter>('all');
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [notes, setNotes] = useState<Record<number, string>>({});

  if (isError) {
    return <QueryErrorMessage error={error} subject="the delivery reports" onRetry={() => void refetch()} />;
  }
  if (isPending) {
    return (
      <p aria-busy="true" className="m-0 text-sm text-slate">
        Loading delivery reports…
      </p>
    );
  }

  if (reports.length === 0) {
    return <p className="m-0 rounded-card border border-line bg-surface px-6 py-5 text-sm text-slate">No delivery reports yet.</p>;
  }

  // Only a report in the filtered list can be selected; default to the oldest one still waiting for an administrator.
  const visible = reports.filter((r) => matchesFilter(r, filter));
  const firstOpen = [...visible].reverse().find(isOpenReport);
  const selected = visible.find((r) => r.reportId === selectedId) ?? firstOpen ?? visible[0];
  // Start from the note saved with "Start review", so the note sent on Resolve/Reject is what's on screen.
  const note = selected ? (notes[selected.reportId] ?? selected.resolutionNote ?? '') : '';

  function changeStatus(status: ReportStatus) {
    if (!selected) return;
    const trimmed = note.trim();
    handle.mutate({ reportId: selected.reportId, status, ...(trimmed ? { resolutionNote: trimmed } : {}) });
  }

  return (
    <>
      <ReportFilters reports={reports} filter={filter} onFilterChange={(value) => {
          setFilter(value);
          handle.reset();
        }} />
      <div className="flex flex-wrap items-start gap-6">
        <ReportsTable
          reports={visible}
          selectedId={selected?.reportId ?? null}
          onSelect={(id) => {
            setSelectedId(id);
            handle.reset();
          }}
        />
        {selected ? (
          <ReportDetail
            report={selected}
            note={note}
            busy={handle.isPending}
            error={handle.isError ? handle.error : null}
            onNoteChange={(value) => setNotes((prev) => ({ ...prev, [selected.reportId]: value }))}
            onStartReview={() => changeStatus('IN_REVIEW')}
            onResolve={() => changeStatus('RESOLVED')}
            onReject={() => changeStatus('REJECTED')}
          />
        ) : null}
      </div>
    </>
  );
}
