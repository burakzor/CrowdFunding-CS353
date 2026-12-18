interface SectionHeadingProps {
  step: number;
  title: string;
}

/** Numbered section title ("① Basics"). */
export default function SectionHeading({ step, title }: SectionHeadingProps) {
  return (
    <h2 className="m-0 flex items-center gap-2.5 font-display text-xl font-bold">
      <span
        aria-hidden="true"
        className="inline-flex size-7 flex-none items-center justify-center rounded-full bg-ink text-meta font-bold text-surface"
      >
        {String(step)}
      </span>
      <span>{title}</span>
    </h2>
  );
}
