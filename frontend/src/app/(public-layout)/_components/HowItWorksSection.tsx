import Eyebrow from '@/components/ui/Eyebrow';

import { HOW_IT_WORKS_ID } from '../_lib/constants';

const STEPS = [
  {
    title: 'Find a campaign',
    body: 'Filter by category, funding progress and days remaining. Sort by newest, ending soon or most funded.',
  },
  {
    title: 'Pledge to a reward',
    body: 'Choose a reward tier and your shipping region. The amount is held from your Seedline wallet — not charged.',
  },
  {
    title: 'Funded or released',
    body: 'Goal met by the deadline? Pledges are collected and rewards ship. If not, every pledge is released back to you.',
  },
];

/** Three-step explainer of all-or-nothing pledging. */
export default function HowItWorksSection() {
  return (
    <section id={HOW_IT_WORKS_ID} className="scroll-mt-4 border-y border-line bg-surface px-6 py-22">
      <div className="mx-auto flex max-w-page flex-col gap-10">
        <div className="flex max-w-160 flex-col gap-2.5">
          <Eyebrow tone="primary" className="text-meta font-semibold tracking-widest">How it works</Eyebrow>
          <h2 className="m-0 font-display text-4xl leading-tight font-bold tracking-tight">
            Your money only moves when a project is funded.
          </h2>
        </div>
        <ol className="m-0 grid list-none gap-6 p-0 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, index) => (
            <li key={step.title} className="flex flex-col gap-3.5 rounded-2xl border border-line bg-mist p-7">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-field bg-ink font-display font-bold text-surface"
              >
                {String(index + 1)}
              </span>
              <h3 className="m-0 font-display text-xl font-bold">{step.title}</h3>
              <p className="m-0 text-ui leading-relaxed text-body">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
