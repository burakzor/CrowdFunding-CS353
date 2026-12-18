/** Amber notice shown when the Administrator tab is selected. */
export default function AdminNotice() {
  return (
    <div className="flex items-start gap-2.5 rounded-field border border-amber-border bg-amber-tint px-3.5 py-3 text-sm leading-normal text-amber-ink">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-px flex-none text-amber-text">
        <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />
      </svg>
      <p className="m-0">
        Administrator access is for platform staff. Admin accounts are created by existing administrators.
      </p>
    </div>
  );
}
