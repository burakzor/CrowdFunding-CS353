import Link from 'next/link';

import InlineMessage from '@/components/ui/InlineMessage';
import { routes } from '@/constants/routes';
import { errorMessage, isUnauthorized } from '@/lib/http/error-message';

interface QueryErrorMessageProps {
  error: unknown;
  /** What failed to load, e.g. "your wallet". */
  subject: string;
  onRetry?: () => void;
  className?: string;
}

/** Inline error for a failed query: a sign-in link on 401, otherwise the message and a retry button. */
export default function QueryErrorMessage({ error, subject, onRetry, className }: QueryErrorMessageProps) {
  if (isUnauthorized(error)) {
    return (
      <InlineMessage key="signed-out" className={className}>
        <span>{`Log in to see ${subject}.`}</span>
        <Link href={routes.login} className="font-semibold no-underline">
          Log in
        </Link>
      </InlineMessage>
    );
  }

  return (
    <InlineMessage key="failed" tone="error" className={className}>
      <span>{`Couldn’t load ${subject}. ${errorMessage(error)}`}</span>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-danger-ink underline"
        >
          Try again
        </button>
      ) : null}
    </InlineMessage>
  );
}
