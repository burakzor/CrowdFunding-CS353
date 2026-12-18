'use client';

import Link from 'next/link';
import { useState } from 'react';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import { routes } from '@/constants/routes';

import AuthForm from '../../_components/AuthForm';
import CheckboxField from '../../_components/CheckboxField';
import { LOGIN_ROLES, type LoginRole } from '../_lib/constants';

import AdminNotice from './AdminNotice';
import PasswordField from './PasswordField';
import RoleTabs from './RoleTabs';

/** Role tabs + credentials form. The chosen role changes hints, the button and where it navigates. */
export default function LoginForm() {
  const [roleId, setRoleId] = useState<LoginRole>('member');
  const role = LOGIN_ROLES.find((option) => option.id === roleId) ?? LOGIN_ROLES[0];
  const isAdmin = role.id === 'admin';

  return (
    <>
      <RoleTabs roles={LOGIN_ROLES} selected={role.id} onSelect={setRoleId} />

      {isAdmin ? <AdminNotice /> : null}

      <AuthForm redirectTo={role.redirectTo} className="gap-4.5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="login-email" variant="form">
            Email or username
          </Label>
          <Input
            id="login-email"
            name="username"
            type="text"
            autoComplete="username"
            placeholder={role.placeholder}
            fieldSize="lg"
          />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <Label htmlFor="login-pass" variant="form">
              Password
            </Label>
            <a href="#" className="text-sm font-semibold no-underline">
              Forgot password?
            </a>
          </div>
          <PasswordField id="login-pass" />
        </div>
        <CheckboxField name="remember" label="Keep me logged in" />
        <Button type="submit" variant={role.submitVariant} size="xl">
          {role.submitLabel}
        </Button>
      </AuthForm>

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
