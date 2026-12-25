'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import InlineMessage from '@/components/ui/InlineMessage';
import { routes } from '@/constants/routes';
import { errorMessage, isForbidden, isUnauthorized } from '@/lib/http/error-message';

interface QueryErrorMessageProps {
  error: unknown;
  /** What failed to load, e.g. "your wallet". */
  subject: string;
  onRetry?: () => void;
  className?: string;
}

/**
 * Inline error for a failed query: a sign-in link on 401, a "wrong account" note on 403 (retrying
 * can't help), otherwise the message and a retry button.
 */
export default function QueryErrorMessage({ error, subject, onRetry, className }: QueryErrorMessageProps) {
  const pathname = usePathname();
  const loginHref = pathname ? routes.loginWithReturn(pathname) : routes.login;

  if (isUnauthorized(error)) {
    return (
      <InlineMessage key="signed-out" className={className}>
        <span>{`Log in to see ${subject}.`}</span>
        <Link href={loginHref} className="font-semibold no-underline">
          Log in
        </Link>
      </InlineMessage>
    );
  }

  if (isForbidden(error)) {
    return (
      <InlineMessage key="forbidden" tone="error" className={className}>
        <span>{`Your account doesn’t have access to ${subject}.`}</span>
        <Link href={loginHref} className="font-semibold no-underline">
          Switch account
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
