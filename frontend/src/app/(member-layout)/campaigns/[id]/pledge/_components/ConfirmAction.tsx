'use client';

import { usePathname, useSearchParams } from 'next/navigation';

import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import { routes } from '@/constants/routes';
import { formatCurrencyCents } from '@/lib/format';

import type { ConfirmState } from '../_lib/types';

interface ConfirmActionProps {
  state: ConfirmState;
  /** Null while the typed amount is invalid; the button is never `ready` then. */
  total: number | null;
  onConfirm: () => void;
}

const BLOCKED_LABEL: Record<Exclude<ConfirmState, 'ready' | 'signed-out'>, string> = {
  checking: 'Checking your pledge…',
  blocked: 'Resolve the checks above',
  submitting: 'Confirming…',
};

/** "Confirm pledge · $110.00", a disabled button while checks run or fail, or a log-in link. */
export default function ConfirmAction({ state, total, onConfirm }: ConfirmActionProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  if (state === 'signed-out') {
    const query = searchParams.toString();
    const returnTo = query ? `${pathname}?${query}` : pathname;
    return (
      <ButtonLink
        key="login"
        href={returnTo ? routes.loginWithReturn(returnTo) : routes.login}
        variant="primary"
        size="xl"
        className="w-full"
      >
        Log in to back this campaign
      </ButtonLink>
    );
  }

  return state === 'ready' ? (
    <Button key="confirm" variant="primary" size="xl" className="w-full" onClick={onConfirm}>
      {`Confirm pledge · ${formatCurrencyCents(total ?? 0)}`}
    </Button>
  ) : (
    <Button key="blocked" disabled size="xl" className="w-full">
      {BLOCKED_LABEL[state]}
    </Button>
  );
}
