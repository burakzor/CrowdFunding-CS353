import SectionHeading from './SectionHeading';

interface AboutSectionProps {
  paragraphs: string[];
  highlights: string[];
}

/** "About this project": story paragraphs and category highlight chips. */
export default function AboutSection({ paragraphs, highlights }: AboutSectionProps) {
  return (
    <section id="about" className="flex scroll-mt-20 flex-col gap-2.5 md:gap-4.5">
      <SectionHeading>About this project</SectionHeading>
      {paragraphs.map((paragraph) => (
        <p key={paragraph} className="m-0 text-ui leading-relaxed text-body md:text-body-lg">
          {paragraph}
        </p>
      ))}
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {highlights.map((highlight) => (
          <li key={highlight} className="rounded-lg border border-line bg-surface px-3 py-2 text-sm">
            {highlight}
          </li>
        ))}
      </ul>
    </section>
  );
}
