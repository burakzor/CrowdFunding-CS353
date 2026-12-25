'use client';

import { type FormEvent, useRef, useState } from 'react';

import { amountTextSchema } from '@/app/(member-layout)/_lib/schemas';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import InlineMessage from '@/components/ui/InlineMessage';
import Label from '@/components/ui/Label';
import { cn } from '@/lib/cn';
import { errorMessage } from '@/lib/http/error-message';
import { formatCurrencyCents } from '@/lib/format';

import { ADD_FUNDS_PRESETS, DEFAULT_ADD_AMOUNT } from '../_lib/constants';
import { useDeposit } from '../_lib/hooks/useDeposit';

function submitLabel(value: number | null, pending: boolean) {
  if (pending) return 'Adding funds…';
  // An invalid amount (-50, 10.999) never shows a negative or rounded figure on the button.
  return value === null ? 'Add funds to wallet' : `Add ${formatCurrencyCents(value)} to wallet`;
}

/** "Add funds" panel: preset amounts, a custom amount and the simulated test card (POST /api/wallet/deposits). */
export default function AddFundsForm() {
  const [amount, setAmount] = useState(DEFAULT_ADD_AMOUNT);
  const [added, setAdded] = useState<number | null>(null);
  const deposit = useDeposit();
  // `isPending` only changes on the next render; the ref also stops a second click before that.
  const sending = useRef(false);
  const parsed = amountTextSchema.safeParse(amount);
  const value = parsed.success ? parsed.data : null;
  const inputError = !parsed.success && amount.trim() ? (parsed.error.issues[0]?.message ?? 'Enter a valid amount.') : null;

  function changeAmount(next: string) {
    setAmount(next);
    setAdded(null);
    // Clear the last failure; a running deposit keeps its state so it can't be sent twice.
    if (!deposit.isPending) deposit.reset();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (value === null || deposit.isPending || sending.current) return;
    sending.current = true;
    deposit.mutate(value, {
      onSuccess: () => setAdded(value),
      onSettled: () => {
        sending.current = false;
      },
    });
  }

  return (
    <Card as="section" className="flex min-w-0 flex-col">
      <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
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
                onClick={() => changeAmount(String(preset))}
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
              type="text"
              autoComplete="off"
              inputMode="decimal"
              value={amount}
              aria-invalid={inputError ? true : undefined}
              aria-describedby={inputError ? 'custom-amount-error' : undefined}
              onChange={(event) => changeAmount(event.target.value)}
              className="min-w-0 flex-1 border-0 bg-transparent pl-1.5 text-ui text-ink outline-none"
            />
          </div>
          {inputError ? (
            <span id="custom-amount-error" className="text-meta text-danger">
              {inputError}
            </span>
          ) : null}
        </div>
        <div className="flex items-center gap-3 rounded-field border border-line bg-mist px-3.5 py-3">
          <span aria-hidden="true" className="h-7 w-10 flex-none rounded-md bg-ink" />
          <div className="flex flex-col gap-0.5 text-sm">
            <strong>Simulated card •••• 4242</strong>
            <span className="text-meta text-slate">Test method — no charge is made</span>
          </div>
        </div>
        <Button type="submit" size="xl" disabled={value === null || deposit.isPending}>
          {submitLabel(value, deposit.isPending)}
        </Button>
        {deposit.isError ? (
          <InlineMessage key="error" tone="error">
            <span>{errorMessage(deposit.error, 'The deposit failed. Please try again.')}</span>
          </InlineMessage>
        ) : null}
        {added !== null && !deposit.isError ? (
          <InlineMessage key="added" tone="success">
            <span>{`${formatCurrencyCents(added)} added to your wallet.`}</span>
          </InlineMessage>
        ) : null}
      </form>
    </Card>
  );
}
