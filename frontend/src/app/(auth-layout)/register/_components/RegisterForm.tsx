'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import Button from '@/components/ui/Button';
import Label from '@/components/ui/Label';
import { routes } from '@/constants/routes';
import { useRegister } from '@/hooks/useAuth';
import { collectFieldErrors, registerFormSchema } from '@/lib/auth/schemas';
import { AppError } from '@/lib/http/app-error';

import CheckboxField from '../../_components/CheckboxField';
import PasswordInput from '../../_components/PasswordInput';

import PasswordStrengthField from './PasswordStrengthField';
import TextField from './TextField';
import UsernameField from './UsernameField';

/** Member registration form wired to `POST /api/auth/register` with Zod validation and 409 conflict handling. */
export default function RegisterForm() {
  const router = useRouter();
  const registerMutation = useRegister();

  const [fullName, setFullName] = useState('');
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [terms, setTerms] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  function clearField(field: string) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = registerFormSchema.safeParse({
      fullName,
      userName,
      email,
      phoneNumber,
      password,
      confirmPassword,
      terms,
    });

    if (!parsed.success) {
      const nextErrors = collectFieldErrors(parsed.error.issues);
      if (confirmPassword.length > 0 && password !== confirmPassword && !nextErrors.confirmPassword) {
        nextErrors.confirmPassword = 'Passwords do not match';
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    registerMutation.mutate(
      {
        fullName: parsed.data.fullName,
        userName: parsed.data.userName,
        email: parsed.data.email,
        password: parsed.data.password,
        phoneNumber: parsed.data.phoneNumber ? parsed.data.phoneNumber : null,
      },
      {
        onSuccess: () => {
          router.push(routes.explore);
        },
        onError: (error) => {
          if (AppError.is(error)) {
            if (error.status === 409 && error.code === 'USERNAME_TAKEN') {
              setFieldErrors({ userName: error.userMessage ?? 'This username is already taken' });
              return;
            }
            if (error.status === 409 && error.code === 'EMAIL_TAKEN') {
              setFieldErrors({ email: error.userMessage ?? 'This email is already registered' });
              return;
            }
            const nextFields: Record<string, string> = {};
            for (const item of error.fieldErrors) {
              nextFields[item.field] = item.message;
            }
            if (Object.keys(nextFields).length > 0) {
              setFieldErrors(nextFields);
            }
            setFormError(error.userMessage ?? 'Could not create account. Please check your details.');
            return;
          }
          setFormError('Could not reach the server. Please try again.');
        },
      },
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      {formError ? (
        <p role="alert" className="m-0 rounded-field border border-danger/30 bg-danger-tint px-3.5 py-2.5 text-sm font-medium text-danger">
          {formError}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="reg-name"
          name="fullName"
          label="Full name"
          autoComplete="name"
          placeholder="Talha Berktan Baş"
          value={fullName}
          error={fieldErrors.fullName}
          onChange={(value) => {
            setFullName(value);
            clearField('fullName');
          }}
        />
        <UsernameField
          value={userName}
          error={fieldErrors.userName}
          onChange={(value) => {
            setUserName(value);
            clearField('userName');
          }}
        />
      </div>

      <TextField
        id="reg-email"
        name="email"
        type="email"
        label="Email"
        autoComplete="email"
        placeholder="you@example.com"
        value={email}
        error={fieldErrors.email}
        onChange={(value) => {
          setEmail(value);
          clearField('email');
        }}
      />

      <TextField
        id="reg-phone"
        name="phoneNumber"
        type="tel"
        label="Phone number"
        labelHint="(optional)"
        autoComplete="tel"
        placeholder="+90 5XX XXX XX XX"
        value={phoneNumber}
        error={fieldErrors.phoneNumber}
        onChange={(value) => {
          setPhoneNumber(value);
          clearField('phoneNumber');
        }}
      />

      <PasswordStrengthField
        value={password}
        error={fieldErrors.password}
        onChange={(value) => {
          setPassword(value);
          clearField('password');
        }}
      />

      <div className="flex flex-col gap-2">
        <Label htmlFor="reg-pass2" variant="form">
          Confirm password
        </Label>
        <PasswordInput
          id="reg-pass2"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Repeat your password"
          value={confirmPassword}
          invalid={Boolean(fieldErrors.confirmPassword)}
          toggleSubject="confirm password"
          onChange={(value) => {
            setConfirmPassword(value);
            clearField('confirmPassword');
          }}
        />
        {fieldErrors.confirmPassword ? <span className="text-meta text-danger">{fieldErrors.confirmPassword}</span> : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <CheckboxField
          name="terms"
          align="start"
          checked={terms}
          onChange={(checked) => {
            setTerms(checked);
            clearField('terms');
          }}
          label="I agree to the Terms of Use and understand that all payments on Seedline are simulated."
        />
        {fieldErrors.terms ? <span className="text-meta text-danger">{fieldErrors.terms}</span> : null}
      </div>

      <Button type="submit" size="xl" className="mt-1" disabled={registerMutation.isPending}>
        {registerMutation.isPending ? 'Creating account…' : 'Create account'}
      </Button>
      <p className="m-0 text-center text-meta text-slate">Administrator accounts can’t be self-registered.</p>
    </form>
  );
}
