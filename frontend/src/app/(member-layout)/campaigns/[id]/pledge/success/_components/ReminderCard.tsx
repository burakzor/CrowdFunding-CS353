'use client';

import {
  useCampaignReminder,
  useSetReminder,
} from '@/app/(member-layout)/_lib/hooks/useReminders';
import { hoursText, quickReminderHours } from '@/app/(member-layout)/_lib/utils';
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

/** Offers a deadline reminder (48 hours before, or less when time is short), or confirms the one already set. */
export default function ReminderCard({ campaignId, campaignName, deadline }: ReminderCardProps) {
  const { data: reminder, isPending } = useCampaignReminder(campaignId);
  const save = useSetReminder();
  const suggested = quickReminderHours(deadline);

  if (reminder) {
    return (
      <FollowUpCard
        title="Deadline reminder set"
        description={`We’ll notify you ${hoursText(reminder.hoursBefore)} before ${campaignName} ends.`}
        action={
          <ButtonLink href={routes.notifications} variant="secondary">
            Manage reminders
          </ButtonLink>
        }
      />
    );
  }

  // Less than an hour left: a reminder is no longer possible.
  if (suggested === null) return null;

  return (
    <FollowUpCard
      done={false}
      title="Get a deadline reminder"
      description={
        deadline
          ? `We can notify you ${hoursText(suggested)} before ${campaignName} ends.`
          : `Get notified before ${campaignName} ends.`
      }
      action={
        <div className="flex flex-col items-start gap-1.5">
          <Button
            variant="secondary"
            disabled={isPending || save.isPending}
            onClick={() => save.mutate({ campaignId, hoursBefore: suggested })}
          >
            {`Remind me ${hoursText(suggested)} before`}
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
