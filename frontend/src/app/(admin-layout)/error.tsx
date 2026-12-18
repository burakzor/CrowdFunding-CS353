'use client';

import { useEffect } from 'react';

import Button from '@/components/ui/Button';

interface AdminErrorBoundaryProps {
  error: unknown;
  retry: () => void;
}

/** Keeps a failing admin page inside the admin frame (header stays usable). */
export default function AdminErrorBoundary({ error, retry }: AdminErrorBoundaryProps) {
  useEffect(() => {
    // Report once per error (Sentry when installed, see error-handling.md §7).
    console.error(error);
  }, [error]);

  return (
    <main
      role="alert"
      className="mx-auto flex max-w-reading flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center"
    >
      <h1 className="m-0 font-display text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className="m-0 text-base text-slate">We couldn’t load this admin page. Please try again.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </main>
  );
}
