import type { ReactNode } from 'react';

import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';

interface TextFieldProps {
  id: string;
  name: string;
  label: string;
  /** Muted suffix after the label, e.g. "(optional)". */
  labelHint?: string;
  type?: 'text' | 'email' | 'tel' | 'password';
  autoComplete: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  /** Extra content under the input. */
  children?: ReactNode;
}

/** Labelled 50px auth input. */
export default function TextField({
  id,
  name,
  label,
  labelHint,
  type = 'text',
  autoComplete,
  placeholder,
  value,
  onChange,
  error,
  children,
}: TextFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id} variant="form">
        <span>{label}</span>
        {labelHint ? <span className="font-normal text-slate">{` ${labelHint}`}</span> : null}
      </Label>
      <Input
        id={id}
        name={name}
        type={type}
        autoComplete={autoComplete}
        placeholder={placeholder}
        fieldSize="lg"
        value={value}
        invalid={Boolean(error)}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? <span className="text-meta text-danger">{error}</span> : null}
      {children}
    </div>
  );
}
