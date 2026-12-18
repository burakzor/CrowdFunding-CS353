import Label from '@/components/ui/Label';

interface UsernameFieldProps {
  defaultValue: string;
}

/**
 * Username input in its "available" state (Evergreen border + check message).
 * The shared `Input` has no valid/success state, so the input is styled here with the same tokens.
 */
export default function UsernameField({ defaultValue }: UsernameFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="reg-user" variant="form">
        Username
      </Label>
      <input
        id="reg-user"
        name="username"
        type="text"
        autoComplete="username"
        defaultValue={defaultValue}
        aria-describedby="reg-user-status"
        className="h-12.5 w-full min-w-0 rounded-field border border-primary bg-surface px-3.5 text-ui text-ink focus:outline-2 focus:outline-offset-1 focus:outline-primary"
      />
      <span id="reg-user-status" className="flex items-center gap-1.5 text-meta font-medium text-primary">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12l5 5 9-10" />
        </svg>
        <span>Username is available</span>
      </span>
    </div>
  );
}
