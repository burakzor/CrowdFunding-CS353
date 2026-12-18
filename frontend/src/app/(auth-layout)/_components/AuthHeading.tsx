import type { ReactNode } from 'react';

interface AuthHeadingProps {
  title: string;
  /** Lead line under the title (may contain a link). */
  children: ReactNode;
}

/** Form-column heading: 34px Space Grotesk title with a slate lead line. */
export default function AuthHeading({ title, children }: AuthHeadingProps) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="m-0 font-display text-display-sm font-bold tracking-tight">{title}</h2>
      <p className="m-0 text-ui text-slate">{children}</p>
    </div>
  );
}
