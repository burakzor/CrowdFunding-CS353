import type { SurveyQuestionType } from './schemas';

/** A question being written in the "New survey" form. */
export interface SurveyDraftQuestion {
  /** Stable React key; not sent to the backend. */
  key: number;
  text: string;
  type: SurveyQuestionType;
}

export interface ShipmentTotals {
  delivered: number;
  shipped: number;
  preparing: number;
  late: number;
}
