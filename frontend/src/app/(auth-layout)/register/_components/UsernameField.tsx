import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';

interface UsernameFieldProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

/** Username input; availability is checked by `POST /api/auth/register` (409 on conflict). */
export default function UsernameField({ value, onChange, error }: UsernameFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor="reg-user" variant="form">
        Username
      </Label>
      <Input
        id="reg-user"
        name="userName"
        type="text"
        autoComplete="username"
        placeholder="e.g. talhab"
        fieldSize="lg"
        value={value}
        invalid={Boolean(error)}
        aria-describedby="reg-user-hint"
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? (
        <span id="reg-user-hint" className="text-meta text-danger">
          {error}
        </span>
      ) : (
        <span id="reg-user-hint" className="text-meta text-slate">
          Letters, numbers, “.”, “_” and “-” only.
        </span>
      )}
    </div>
  );
}
