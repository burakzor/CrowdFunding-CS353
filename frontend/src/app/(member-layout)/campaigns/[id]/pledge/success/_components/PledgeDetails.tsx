import Badge from '@/components/ui/Badge';
import Card from '@/components/ui/Card';

interface DetailRow {
  label: string;
  value: string;
}

interface PledgeDetailsProps {
  pledgedOn: string;
  rows: DetailRow[];
  campaignTotal: string;
  backers: string;
  tierName: string;
  tierAvailability: string;
}

/** "Pledge details" card: the confirmed pledge and the campaign's updated totals. */
export default function PledgeDetails({
  pledgedOn,
  rows,
  campaignTotal,
  backers,
  tierName,
  tierAvailability,
}: PledgeDetailsProps) {
  return (
    <Card as="section" className="flex flex-col gap-4">
      <h2 className="m-0 font-display text-xl font-bold">Pledge details</h2>
      <dl className="m-0 grid gap-x-6 gap-y-4 text-ui sm:grid-cols-2 md:grid-cols-3">
        <div className="flex flex-col gap-1">
          <dt className="text-meta text-slate">Pledged on</dt>
          <dd className="m-0 font-semibold">{pledgedOn}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="text-meta text-slate">Status</dt>
          <dd className="m-0">
            <Badge tone="amber" size="md">
              Held — pending deadline
            </Badge>
          </dd>
        </div>
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col gap-1">
            <dt className="text-meta text-slate">{row.label}</dt>
            <dd className="m-0 font-semibold">{row.value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-3.5 text-sm text-body">
        <span>
          <span>Campaign total </span>
          <strong className="text-ink" translate="no">{campaignTotal}</strong>
        </span>
        <span>
          <span>Backers </span>
          <strong className="text-ink">{backers}</strong>
        </span>
        <span>
          <span>{`${tierName} tier `}</span>
          <strong className="text-ink">{tierAvailability}</strong>
        </span>
      </div>
    </Card>
  );
}
