/** One row of the "Pledge checks" list. */
export interface PledgeCheck {
  id: string;
  ok: boolean;
  text: string;
}

/** Totals the summary derives from the selected tier, region and amount. */
export interface PledgeQuote {
  /** Whether the tier ships to the region; null while the shipping options load or if they failed. */
  ships: boolean | null;
  shipCost: number;
  minimum: number;
  /** Null while the typed amount is empty or invalid; the values derived from it are null too. */
  amount: number | null;
  extra: number | null;
  balanceAfter: number | null;
}

/** What the confirm button can do right now. */
export type ConfirmState = 'ready' | 'checking' | 'blocked' | 'submitting' | 'signed-out';
