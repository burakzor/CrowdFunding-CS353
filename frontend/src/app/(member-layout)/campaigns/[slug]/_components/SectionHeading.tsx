import type { ReactNode } from 'react';

interface SectionHeadingProps {
  children: ReactNode;
}

/** Space Grotesk h2 used by the About, Stretch goals and Team sections (20px on phones, 28px on desktop). */
export default function SectionHeading({ children }: SectionHeadingProps) {
  return <h2 className="m-0 font-display text-xl font-bold tracking-tight md:text-title">{children}</h2>;
}
