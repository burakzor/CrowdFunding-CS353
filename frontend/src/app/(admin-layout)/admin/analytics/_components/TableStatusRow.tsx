interface TableStatusRowProps {
  /** Number of columns to span. */
  columns: number;
  loading: boolean;
  /** Shown once loading has finished without any rows. */
  emptyText: string;
}

/** Full-width table row for a table without data rows: "Loading…" or why it is empty. */
export default function TableStatusRow({ columns, loading, emptyText }: TableStatusRowProps) {
  return (
    <tr>
      <td colSpan={columns} className="px-4 py-6 text-center text-sm text-slate">
        {loading ? 'Loading…' : emptyText}
      </td>
    </tr>
  );
}
