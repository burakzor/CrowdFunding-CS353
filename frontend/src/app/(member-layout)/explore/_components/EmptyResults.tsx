import Button from '@/components/ui/Button';

interface EmptyResultsProps {
  onReset: () => void;
}

/** Shown when no campaign matches the current filters. */
export default function EmptyResults({ onReset }: EmptyResultsProps) {
  return (
    <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-dashed border-field bg-surface px-6 py-14 text-center">
      <h3 className="m-0 font-display text-xl font-bold">No campaigns match these filters</h3>
      <p className="m-0 text-slate">Try widening the funding range or days remaining.</p>
      <Button onClick={onReset} className="mt-1.5">
        Reset filters
      </Button>
    </div>
  );
}
