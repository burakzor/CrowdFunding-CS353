export type ReportStatus = 'OPEN' | 'IN_REVIEW' | 'RESOLVED' | 'REJECTED';

export type ReportFilter = 'all' | ReportStatus;

export interface DeliveryReport {
  id: string;
  /** Display number, e.g. "#DR-118". */
  number: string;
  backer: string;
  campaign: string;
  creator: string;
  reportedOn: string;
  status: ReportStatus;
  text: string;
  /** "Carrier · tracking" */
  tracking: string;
  shipmentStatus: string;
  estimated: string;
  deliveredAt: string;
  late: boolean;
  handledOn?: string;
  note?: string;
}

/** Local edits an administrator made to a report in this session. */
export type ReportChange = Pick<DeliveryReport, 'status'> & Partial<Pick<DeliveryReport, 'handledOn' | 'note'>>;

export interface CreatorDeliveryRecord {
  creator: string;
  shipments: number;
  deliveredLate: number;
  /** Late-delivery rate in percent, or null when there are no finished/overdue deliveries yet. */
  lateRate: number | null;
  reports: number;
  /** Reliability score (0–100), or null when the creator has no ended campaigns yet. */
  reliability: number | null;
}
