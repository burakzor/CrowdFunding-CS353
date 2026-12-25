'use client';

interface ExploreHeaderProps {
  search: string;
  onSearchChange: (value: string) => void;
}

/** White page header: title, lead and live campaign search field. */
export default function ExploreHeader({ search, onSearchChange }: ExploreHeaderProps) {
  return (
    <section className="bg-surface px-4 pt-5 pb-3.5 nav:border-b nav:border-line nav:px-6 nav:pt-10 nav:pb-8">
      <div className="mx-auto flex max-w-page flex-col gap-3.5 nav:gap-5">
        <div className="flex flex-col gap-2">
          <h1 className="m-0 font-display text-title leading-tight font-bold tracking-tight nav:text-3xl lg:text-display">
            <span>Explore</span>
            <span className="hidden nav:inline">{' campaigns'}</span>
          </h1>
          <p className="m-0 hidden text-base text-slate nav:block">
            Discover live projects and back the ones you believe in.
          </p>
        </div>
        <label className="flex h-12 max-w-160 items-center gap-2.5 rounded-xl border border-line-strong bg-mist px-3.5 focus-within:outline-2 focus-within:outline-offset-1 focus-within:outline-primary nav:h-13 nav:gap-3 nav:px-4">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="size-4.5 flex-none text-slate nav:size-5">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            aria-label="Search campaigns"
            placeholder="Search campaigns by title or description"
            maxLength={200}
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="min-w-0 flex-1 border-0 bg-transparent text-ui text-ink outline-none nav:text-base"
          />
        </label>
      </div>
    </section>
  );
}
