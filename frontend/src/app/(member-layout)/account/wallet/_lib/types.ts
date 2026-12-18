/** Wallet money held for a pledge until its campaign's deadline. */
export interface WalletHold {
  campaignSlug: string;
  amount: number;
  /** Deadline, e.g. "Nov 16". */
  endsOn: string;
}
