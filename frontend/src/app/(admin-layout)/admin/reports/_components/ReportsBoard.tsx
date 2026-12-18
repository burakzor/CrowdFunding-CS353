'use client';

import { useState } from 'react';

import type { DeliveryReport, ReportChange, ReportFilter, ReportStatus } from '../_lib/types';
import ReportDetail from './ReportDetail';
import ReportFilters from './ReportFilters';
import ReportsTable from './ReportsTable';

interface ReportsBoardProps {
  reports: DeliveryReport[];
  defaultSelectedId: string;
}

const CLOSED_DEFAULT_NOTE: Partial<Record<ReportStatus, string>> = {
  RESOLVED: 'Resolved.',
  REJECTED: 'Rejected.',
};

/** Status filter, the reports table and the selected report's detail panel. */
export default function ReportsBoard({ reports, defaultSelectedId }: ReportsBoardProps) {
  const [filter, setFilter] = useState<ReportFilter>('all');
  const [selectedId, setSelectedId] = useState(defaultSelectedId);
  const [changes, setChanges] = useState<Record<string, ReportChange>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  const current = reports.map((report) => ({ ...report, ...changes[report.id] }));
  const selected = current.find((r) => r.id === selectedId) ?? current[0];
  if (!selected) return null;

  const note = notes[selected.id] ?? '';

  function close(status: ReportStatus) {
    setChanges((prev) => ({
      ...prev,
      [selected.id]: { status, handledOn: 'Today', note: note.trim() || CLOSED_DEFAULT_NOTE[status] },
    }));
  }

  return (
    <>
      <ReportFilters reports={current} filter={filter} onFilterChange={(value) => setFilter(value)} />
      <div className="flex flex-wrap items-start gap-6">
        <ReportsTable
          reports={current}
          filter={filter}
          selectedId={selected.id}
          onSelect={(id) => setSelectedId(id)}
        />
        <ReportDetail
          report={selected}
          note={note}
          onNoteChange={(value) => setNotes((prev) => ({ ...prev, [selected.id]: value }))}
          onStartReview={() => setChanges((prev) => ({ ...prev, [selected.id]: { status: 'IN_REVIEW' } }))}
          onResolve={() => close('RESOLVED')}
          onReject={() => close('REJECTED')}
        />
      </div>
    </>
  );
}
