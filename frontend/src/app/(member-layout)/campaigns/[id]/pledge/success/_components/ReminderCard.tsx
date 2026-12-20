'use client';

import {
  useCampaignReminder,
  useSetReminder,
} from '@/app/(member-layout)/_lib/hooks/useReminders';
import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { errorMessage } from '@/lib/http/error-message';

import FollowUpCard from './FollowUpCard';

interface ReminderCardProps {
  campaignId: number;
  campaignName: string;
  deadline: string | null;
}

const SUGGESTED_HOURS = 48;

/** Offers a 48-hour deadline reminder, or confirms the one already set. */
export default function ReminderCard({ campaignId, campaignName, deadline }: ReminderCardProps) {
  const { data: reminder, isPending } = useCampaignReminder(campaignId);
  const save = useSetReminder();

  if (reminder) {
    return (
      <FollowUpCard
        title="Deadline reminder set"
        description={`We’ll notify you ${reminder.hoursBefore} hours before ${campaignName} ends.`}
        action={
          <ButtonLink href={routes.notifications} variant="secondary">
            Manage reminders
          </ButtonLink>
        }
      />
    );
  }

  return (
    <FollowUpCard
      done={false}
      title="Get a deadline reminder"
      description={
        deadline
          ? `We can notify you ${SUGGESTED_HOURS} hours before ${campaignName} ends.`
          : `Get notified before ${campaignName} ends.`
      }
      action={
        <div className="flex flex-col items-start gap-1.5">
          <Button
            variant="secondary"
            disabled={isPending || save.isPending}
            onClick={() => save.mutate({ campaignId, hoursBefore: SUGGESTED_HOURS })}
          >
            {`Remind me ${SUGGESTED_HOURS} hours before`}
          </Button>
          {save.isError ? (
            <span role="alert" className="text-meta text-danger">
              {errorMessage(save.error)}
            </span>
          ) : null}
        </div>
      }
    />
  );
}
