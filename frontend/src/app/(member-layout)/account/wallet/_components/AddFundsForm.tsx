'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Label from '@/components/ui/Label';
import { cn } from '@/lib/cn';
import { formatCurrencyCents } from '@/lib/format';

import { ADD_FUNDS_PRESETS, DEFAULT_ADD_AMOUNT } from '../_lib/constants';

function parseAmount(value: string) {
  const amount = Number.parseFloat(value);
  return Number.isFinite(amount) ? amount : 0;
}

/** "Add funds" panel: preset amounts, a custom amount and the simulated test card. */
export default function AddFundsForm() {
  const [amount, setAmount] = useState(DEFAULT_ADD_AMOUNT);
  const value = parseAmount(amount);

  return (
    <Card as="section" className="flex min-w-0 flex-col">
      {/* No backend yet: the form only keeps local state. */}
      <form className="flex flex-col gap-4" onSubmit={(event) => event.preventDefault()}>
        <h2 className="m-0 font-display text-xl font-bold">Add funds</h2>
        <div role="radiogroup" aria-label="Amount" className="grid grid-cols-4 gap-2">
          {ADD_FUNDS_PRESETS.map((preset) => {
            const on = value === preset;
            return (
              <button
                key={preset}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setAmount(String(preset))}
                className={cn(
                  'h-12 cursor-pointer rounded-field text-ui font-semibold',
                  on
                    ? 'border-2 border-primary bg-primary-wash text-primary'
                    : 'border border-line-strong bg-surface text-ink hover:border-ink',
                )}
              >
                {`$${preset}`}
              </button>
            );
          })}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="custom-amount" variant="form">
            Custom amount
          </Label>
          <div className="flex h-12 items-center rounded-field border border-field bg-surface px-3.5 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-primary">
            <span aria-hidden="true" className="font-semibold text-slate">
              $
            </span>
            <input
              id="custom-amount"
              type="number"
              min={1}
              inputMode="decimal"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              className="min-w-0 flex-1 border-0 bg-transparent pl-1.5 text-ui text-ink outline-none"
            />
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-field border border-line bg-mist px-3.5 py-3">
          <span aria-hidden="true" className="h-7 w-10 flex-none rounded-md bg-ink" />
          <div className="flex flex-col gap-0.5 text-sm">
            <strong>Simulated card •••• 4242</strong>
            <span className="text-meta text-slate">Test method — no charge is made</span>
          </div>
        </div>
        <Button type="submit" size="xl" disabled={value <= 0}>
          {`Add ${formatCurrencyCents(value)} to wallet`}
        </Button>
      </form>
    </Card>
  );
}
