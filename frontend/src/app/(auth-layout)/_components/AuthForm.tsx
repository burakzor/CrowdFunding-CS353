'use client';

import { useRouter } from 'next/navigation';
import type { FormEvent, ReactNode } from 'react';

import { cn } from '@/lib/cn';

interface AuthFormProps {
  /** Where to go on submit. There is no auth backend yet, so navigation is the only action. */
  redirectTo: string;
  children: ReactNode;
  className?: string;
}

/** Auth form shell: prevents the native submit (no credentials in the URL) and navigates instead. */
export default function AuthForm({ redirectTo, children, className }: AuthFormProps) {
  const router = useRouter();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(redirectTo);
  }

  return (
    <form onSubmit={handleSubmit} className={cn('flex flex-col', className)}>
      {children}
    </form>
  );
}
