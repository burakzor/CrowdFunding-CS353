import { REGIONS } from '@/app/(member-layout)/campaigns/_lib/sample-data';
import type { RegionCode, RewardTier } from '@/app/(member-layout)/campaigns/_lib/types';
import { cn } from '@/lib/cn';

interface RegionPickerProps {
  tier: RewardTier;
  selected: RegionCode;
  onSelect: (region: RegionCode) => void;
}

function costLabels(tier: RewardTier, region: RegionCode) {
  const cost = tier.shipping[region];
  if (cost === undefined) return { short: 'Not shipped', long: 'This reward doesn’t ship here', ok: false };
  return { short: `+$${cost}`, long: `+$${cost} shipping`, ok: true };
}

/** Radio cards for the shipping region; regions the tier doesn't ship to are shown in amber. */
export default function RegionPicker({ tier, selected, onSelect }: RegionPickerProps) {
  return (
    <div className="flex flex-col gap-2.5 md:gap-3.5">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 font-display text-body-lg font-semibold md:text-xl">Shipping region</h2>
        <p className="m-0 hidden text-sm text-slate md:block">
          Your shipping address is copied from your account profile when the shipment is created.
        </p>
      </div>
      <div role="radiogroup" aria-label="Shipping region" className="grid gap-2 sm:grid-cols-2 md:gap-2.5 xl:grid-cols-3">
        {REGIONS.map((region) => {
          const on = region.code === selected;
          const cost = costLabels(tier, region.code);
          return (
            <button
              key={region.code}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onSelect(region.code)}
              className={cn(
                'flex min-h-13 cursor-pointer items-center gap-3 rounded-xl px-3.5 text-left text-ink sm:min-h-15 sm:py-3',
                on ? 'border-2 border-primary bg-primary-wash' : 'border border-line-strong bg-surface',
              )}
            >
              <span
                aria-hidden="true"
                className={cn('size-4.5 flex-none rounded-full', on ? 'border-5 border-primary' : 'border-2 border-muted')}
              />
              <span className="flex flex-1 items-center justify-between gap-2 sm:flex-col sm:items-start sm:justify-start sm:gap-0.5">
                <span className="text-ui font-semibold">{region.name}</span>
                <span className={cn('text-meta', cost.ok ? 'text-slate' : 'text-amber-text')}>
                  <span className="sm:hidden">{cost.short}</span>
                  <span className="hidden sm:inline">{cost.long}</span>
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
