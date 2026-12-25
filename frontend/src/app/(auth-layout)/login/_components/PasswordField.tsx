'use client';

import PasswordInput from '../../_components/PasswordInput';

interface PasswordFieldProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
}

/** Login password input with a show/hide toggle inside the field border. */
export default function PasswordField({ id, value, onChange, invalid }: PasswordFieldProps) {
  return (
    <PasswordInput
      id={id}
      name="password"
      autoComplete="current-password"
      placeholder="Enter your password"
      value={value}
      onChange={onChange}
      invalid={invalid}
    />
  );
}
