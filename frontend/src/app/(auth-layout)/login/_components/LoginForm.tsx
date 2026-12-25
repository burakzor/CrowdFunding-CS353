'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, type FormEvent } from 'react';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import { routes } from '@/constants/routes';
import { useLogin } from '@/hooks/useAuth';
import { collectFieldErrors, loginSchema } from '@/lib/auth/schemas';
import { AppError } from '@/lib/http/app-error';

import CheckboxField from '../../_components/CheckboxField';
import { LOGIN_ROLES, type LoginRole } from '../_lib/constants';

import AdminNotice from './AdminNotice';
import PasswordField from './PasswordField';
import RoleTabs from './RoleTabs';

const CONTROL_CHAR_PATTERN = /[\u0000-\u001f\u007f]/;

function isAdminPath(path: string): boolean {
  return path === '/admin' || path.startsWith('/admin/') || path.startsWith('/admin?');
}

function parseSafeReturnPath(raw: string | null): string | null {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return null;
  if (raw.includes('\\') || CONTROL_CHAR_PATTERN.test(raw)) return null;
  try {
    const parsed = new URL(raw, 'http://localhost');
    if (parsed.origin !== 'http://localhost') return null;
    if (parsed.pathname.startsWith(routes.login) || parsed.pathname.startsWith(routes.register)) return null;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return null;
  }
}

/** Role tabs + credentials form wired to `POST /api/auth/login` with Zod validation. */
export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const loginMutation = useLogin();

  const returnTo = parseSafeReturnPath(searchParams.get('next'));
  const [roleId, setRoleId] = useState<LoginRole>(returnTo && isAdminPath(returnTo) ? 'admin' : 'member');
  const [loginValue, setLoginValue] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const role = LOGIN_ROLES.find((option) => option.id === roleId) ?? LOGIN_ROLES[0];
  const isAdmin = role.id === 'admin';

  function handleRoleChange(nextRole: LoginRole) {
    setRoleId(nextRole);
    setFormError(null);
    setFieldErrors({});
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsed = loginSchema.safeParse({
      login: loginValue,
      password,
      accountType: isAdmin ? 'ADMIN' : 'MEMBER',
      rememberMe,
    });

    if (!parsed.success) {
      setFieldErrors(collectFieldErrors(parsed.error.issues));
      return;
    }

    setFieldErrors({});
    loginMutation.mutate(parsed.data, {
      onSuccess: (user) => {
        if (user.accountType === 'ADMIN') {
          router.push(returnTo && isAdminPath(returnTo) ? returnTo : routes.adminReview);
        } else {
          router.push(returnTo && !isAdminPath(returnTo) ? returnTo : routes.explore);
        }
      },
      onError: (error) => {
        if (AppError.is(error)) {
          const nextFields: Record<string, string> = {};
          for (const item of error.fieldErrors) {
            nextFields[item.field] = item.message;
          }
          if (Object.keys(nextFields).length > 0) {
            setFieldErrors(nextFields);
          }
          setFormError(error.userMessage ?? 'Could not sign in. Please check your credentials.');
          return;
        }
        setFormError('Could not reach the server. Please try again.');
      },
    });
  }

  return (
    <>
      <RoleTabs roles={LOGIN_ROLES} selected={role.id} onSelect={handleRoleChange} />

      {isAdmin ? <AdminNotice /> : null}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4.5">
        {formError ? (
          <p role="alert" className="m-0 rounded-field border border-danger/30 bg-danger-tint px-3.5 py-2.5 text-sm font-medium text-danger">
            {formError}
          </p>
        ) : null}

        <div className="flex flex-col gap-2">
          <Label htmlFor="login-email" variant="form">
            Email or username
          </Label>
          <Input
            id="login-email"
            name="login"
            type="text"
            autoComplete="username"
            placeholder={role.placeholder}
            fieldSize="lg"
            value={loginValue}
            invalid={Boolean(fieldErrors.login)}
            onChange={(event) => {
              setLoginValue(event.target.value);
              if (fieldErrors.login) setFieldErrors((prev) => ({ ...prev, login: '' }));
            }}
          />
          {fieldErrors.login ? <span className="text-meta text-danger">{fieldErrors.login}</span> : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="login-pass" variant="form">
            Password
          </Label>
          <PasswordField
            id="login-pass"
            value={password}
            invalid={Boolean(fieldErrors.password)}
            onChange={(value) => {
              setPassword(value);
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
            }}
          />
          {fieldErrors.password ? <span className="text-meta text-danger">{fieldErrors.password}</span> : null}
        </div>

        <CheckboxField
          name="remember"
          label="Keep me logged in"
          checked={rememberMe}
          onChange={setRememberMe}
        />

        <Button type="submit" variant={role.submitVariant} size="xl" disabled={loginMutation.isPending}>
          {loginMutation.isPending ? 'Signing in…' : role.submitLabel}
        </Button>
      </form>

      {isAdmin ? null : (
        <p className="m-0 text-center text-ui text-body">
          <span>{'New to Seedline? '}</span>
          <Link href={routes.register} className="font-semibold no-underline">
            Create an account
          </Link>
        </p>
      )}
    </>
  );
}
