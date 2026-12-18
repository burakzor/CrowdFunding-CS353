'use client';

import { useEffect } from 'react';

import Button from '@/components/ui/Button';

interface GlobalErrorBoundaryProps {
  error: unknown;
  retry: () => void;
}

export default function GlobalErrorBoundary({ error, retry }: GlobalErrorBoundaryProps) {
  useEffect(() => {
    // Report once per error (Sentry when installed, see error-handling.md §7).
    console.error(error);
  }, [error]);

  return (
    <main role="alert" className="mx-auto flex max-w-reading flex-1 flex-col items-center justify-center gap-4 px-6 py-24 text-center">
      <h1 className="m-0 font-display text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className="m-0 text-base text-slate">We couldn’t load this page. Please try again.</p>
      <Button onClick={() => retry()}>Try again</Button>
    </main>
  );
}
