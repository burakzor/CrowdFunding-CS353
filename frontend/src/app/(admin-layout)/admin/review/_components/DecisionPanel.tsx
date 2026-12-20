import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Label from '@/components/ui/Label';
import Textarea from '@/components/ui/Textarea';
import { cn } from '@/lib/cn';

import { MISSING_REASON_ERROR } from '../_lib/constants';
import type { ReviewDecision } from '../_lib/types';

interface DecisionPanelProps {
  creator: string;
  decision: ReviewDecision | undefined;
  reason: string;
  reasonMissing: boolean;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onReasonChange: (value: string) => void;
  onApprove: () => void;
  onReject: () => void;
}

/** Approve, or reject with a required reason; shows the result once decided. */
export default function DecisionPanel({
  creator,
  decision,
  reason,
  reasonMissing,
  isSubmitting,
  errorMessage,
  onReasonChange,
  onApprove,
  onReject,
}: DecisionPanelProps) {
  return (
    <Card as="section" className="flex flex-col gap-3">
      <h2 className="m-0 font-display text-xl font-bold">Decision</h2>
      {decision ? (
        <div
          key="decided"
          role="status"
          className={cn(
            'flex flex-col gap-1.5 rounded-xl px-4 py-3.5',
            decision === 'APPROVED' ? 'bg-primary-tint text-primary' : 'bg-danger-tint text-danger-ink',
          )}
        >
          <strong className="text-ui">
            {decision === 'APPROVED' ? 'Approved — the campaign is live' : 'Rejected'}
          </strong>
          <span className="text-sm leading-normal">
            {decision === 'APPROVED'
              ? `The creator was notified, and followers of ${creator} got a “new campaign” notification.`
              : `Reason sent to the creator: ${reason}`}
          </span>
        </div>
      ) : (
        <div key="undecided" className="flex flex-col gap-3">
          {errorMessage ? (
            <p role="alert" className="m-0 rounded-field bg-danger-tint px-3.5 py-2 text-sm font-medium text-danger">
              {errorMessage}
            </p>
          ) : null}
          <Label htmlFor="review-reason">Reason (required to reject — the creator sees it)</Label>
          <Textarea
            id="review-reason"
            rows={3}
            value={reason}
            invalid={reasonMissing}
            aria-describedby="review-reason-error"
            placeholder="e.g. Physical items have no shipping regions."
            onChange={(event) => onReasonChange(event.target.value)}
          />
          <span id="review-reason-error" className="text-meta text-danger">
            {reasonMissing ? MISSING_REASON_ERROR : ''}
          </span>
          <div className="flex flex-wrap gap-2.5">
            <Button size="lg" disabled={isSubmitting} onClick={onApprove}>
              {isSubmitting ? 'Saving…' : 'Approve and go live'}
            </Button>
            <Button size="lg" variant="danger" disabled={isSubmitting} onClick={onReject}>
              {isSubmitting ? 'Saving…' : 'Reject'}
            </Button>
          </div>
          <span className="text-meta text-slate">
            Approving sets the campaign live on its start date and notifies everyone who follows the creator.
          </span>
        </div>
      )}
    </Card>
  );
}
