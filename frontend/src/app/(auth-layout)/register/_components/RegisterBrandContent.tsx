import { cn } from '@/lib/cn';

import BrandHeadline from '../../_components/BrandHeadline';

const STEPS = ['Create your account', 'Add funds to your wallet', 'Back your first campaign'];

/** Register brand panel copy: headline, lead and the three onboarding steps (step 1 current). */
export default function RegisterBrandContent() {
  return (
    <>
      <div className="flex max-w-115 flex-col gap-6">
        <BrandHeadline>Join the people funding what comes next.</BrandHeadline>
        <p className="m-0 text-body-lg leading-relaxed text-ink-muted">
          Your member account lets you back campaigns, run your own with a team, and keep simulated funds in a
          Seedline wallet.
        </p>
      </div>
      <ol className="m-0 flex max-w-95 list-none flex-col gap-3 p-0">
        {STEPS.map((step, index) => {
          const current = index === 0;
          return (
            <li
              key={step}
              aria-current={current ? 'step' : undefined}
              className={cn('flex items-center gap-3.5 text-ui', current ? 'text-surface' : 'text-ink-muted')}
            >
              <span
                className={cn(
                  'flex size-7.5 flex-none items-center justify-center rounded-full text-sm font-bold',
                  current ? 'bg-amber text-ink' : 'border-2 border-slate',
                )}
              >
                {String(index + 1)}
              </span>
              <span>{step}</span>
            </li>
          );
        })}
      </ol>
    </>
  );
}
