import { cn } from '@/lib/cn';
import { formatCurrency, formatCurrencyCents } from '@/lib/format';

import { QUICK_ADD_AMOUNTS } from '../_lib/constants';

interface AmountFieldProps {
  value: string;
  minimum: number;
  rewardMinimum: number;
  /** Null while it isn't known (options loading or failed). */
  shipCost: number | null;
  valid: boolean;
  /** Why the typed amount can't be used, e.g. more than two decimals. */
  error: string | null;
  onChange: (value: string) => void;
  onPickMinimum: () => void;
  onAdd: (amount: number) => void;
}

const QUICK_BUTTON =
  'h-10 cursor-pointer rounded-full border border-line-strong bg-surface px-3 text-meta font-semibold text-ink hover:border-ink md:px-3.5 md:text-sm';

/** Pledge amount input with the minimum hint and quick-add pills. */
export default function AmountField({
  value,
  minimum,
  rewardMinimum,
  shipCost,
  valid,
  error,
  onChange,
  onPickMinimum,
  onAdd,
}: AmountFieldProps) {
  const minLabel = formatCurrencyCents(minimum);
  const rewardLabel = formatCurrency(rewardMinimum);
  const shipLabel = shipCost === null ? null : formatCurrency(shipCost);

  return (
    <div className="flex flex-col gap-2.5 md:gap-3.5">
      <div className="flex flex-col gap-1">
        <label htmlFor="pledge-amount" className="font-display text-body-lg font-semibold md:text-xl">
          Pledge amount
        </label>
        <p id="pledge-amount-hint" className="m-0 hidden text-sm text-slate md:block">
          {shipLabel === null
            ? `At least the ${rewardLabel} reward minimum plus shipping. Anything above is extra support.`
            : `At least ${minLabel} — the ${rewardLabel} reward minimum plus ${shipLabel} shipping. Anything above is extra support.`}
        </p>
      </div>
      <div
        className={cn(
          'flex h-14 max-w-90 items-center rounded-xl border-2 bg-surface px-3.5 md:h-15 md:px-4',
          valid ? 'border-primary' : 'border-danger',
        )}
      >
        <span aria-hidden="true" className="font-display text-title-sm font-semibold text-slate md:text-2xl">
          $
        </span>
        <input
          id="pledge-amount"
          type="number"
          min={0}
          step={1}
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-describedby={error ? 'pledge-amount-hint pledge-amount-error' : 'pledge-amount-hint'}
          aria-invalid={!valid || undefined}
          className="min-w-0 flex-1 border-0 bg-transparent pl-1.5 font-display text-title-sm font-semibold text-ink outline-none md:text-2xl"
        />
      </div>
      {error ? (
        <span id="pledge-amount-error" role="status" className="text-meta text-danger">
          {error}
        </span>
      ) : null}
      <span className="text-meta text-slate md:hidden">
        {shipLabel === null
          ? `At least the ${rewardLabel} reward minimum plus shipping.`
          : `At least ${minLabel} — ${rewardLabel} reward + ${shipLabel} shipping.`}
      </span>
      <div className="flex flex-wrap gap-1.5 md:gap-2">
        <button type="button" onClick={onPickMinimum} className={QUICK_BUTTON}>
          <span className="md:hidden">Minimum</span>
          <span className="hidden md:inline">{`Minimum (${minLabel})`}</span>
        </button>
        {QUICK_ADD_AMOUNTS.map((add) => (
          <button key={add} type="button" onClick={() => onAdd(add)} className={QUICK_BUTTON}>
            {`+$${add}`}
          </button>
        ))}
      </div>
    </div>
  );
}
