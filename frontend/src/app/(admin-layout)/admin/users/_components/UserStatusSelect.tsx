import Select from '@/components/ui/Select';
import { cn } from '@/lib/cn';

import { ACCOUNT_STATUSES, STATUS_DOT } from '../_lib/constants';
import type { AccountStatus } from '../_lib/types';

interface UserStatusSelectProps {
  id: string;
  userName: string;
  status: AccountStatus;
  disabled?: boolean;
  onChange: (status: AccountStatus) => void;
}

const ACCOUNT_STATUS_LABEL: Record<AccountStatus, string> = {
  ACTIVE: 'Active',
  SUSPENDED: 'Suspended',
  DISABLED: 'Disabled',
};

function isAccountStatus(value: string): value is AccountStatus {
  return (ACCOUNT_STATUSES as string[]).includes(value);
}

/** Account status dropdown with a coloured dot (green active, orange suspended, grey disabled). */
export default function UserStatusSelect({ id, userName, status, disabled, onChange }: UserStatusSelectProps) {
  return (
    <div className="flex items-center gap-2.5">
      <span aria-hidden="true" className={cn('size-2 flex-none rounded-full', STATUS_DOT[status])} />
      <label htmlFor={id} className="sr-only">
        {`Status of ${userName}`}
      </label>
      <Select
        id={id}
        fieldSize="sm"
        value={status}
        disabled={disabled}
        onChange={(event) => {
          if (isAccountStatus(event.target.value)) onChange(event.target.value);
        }}
      >
        {ACCOUNT_STATUSES.map((value) => (
          <option key={value} value={value}>
            {ACCOUNT_STATUS_LABEL[value]}
          </option>
        ))}
      </Select>
    </div>
  );
}
