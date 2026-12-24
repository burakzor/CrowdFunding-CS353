import StatTile from './StatTile';

interface ReviewOverviewProps {
  pending: number;
  approved: number;
  rejected: number;
  live: number;
}

export default function ReviewOverview({ pending, approved, rejected, live }: ReviewOverviewProps) {
  return (
    <section aria-label="Overview" className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
      <StatTile label="Waiting for review" value={pending} tone="amber" />
      <StatTile label="Approved (this session)" value={approved} />
      <StatTile label="Rejected (this session)" value={rejected} />
      <StatTile label="Live campaigns" value={live} tone="primary" />
    </section>
  );
}
