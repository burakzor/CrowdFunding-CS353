/** One row of the "Pledge checks" list. */
export interface PledgeCheck {
  id: string;
  ok: boolean;
  text: string;
}

/** Totals the summary derives from the selected tier, region and amount. */
export interface PledgeQuote {
  ships: boolean;
  shipCost: number;
  minimum: number;
  amount: number;
  extra: number;
  balanceAfter: number;
}

/** What the confirm button can do right now. */
export type ConfirmState = 'ready' | 'checking' | 'blocked' | 'submitting' | 'signed-out';
