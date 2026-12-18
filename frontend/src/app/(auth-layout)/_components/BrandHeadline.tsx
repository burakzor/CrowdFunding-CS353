interface BrandHeadlineProps {
  children: string;
}

/** Large Space Grotesk headline on the brand panel. */
export default function BrandHeadline({ children }: BrandHeadlineProps) {
  return <h1 className="m-0 font-display text-5xl leading-12.5 font-bold tracking-display">{children}</h1>;
}
