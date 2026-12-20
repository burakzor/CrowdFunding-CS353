'use client';

import { useState, type FormEvent } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import { collectFieldErrors } from '@/lib/auth/schemas';
import { AppError } from '@/lib/http/app-error';

import { useCreateAdminUser } from '../_lib/hooks/useAdminUsers';
import { createAdminFormSchema } from '../_lib/schemas';

/** Create-administrator form wired to `POST /api/admin/users` with Zod validation & 409 handling. */
export default function CreateAdminForm() {
  const createAdmin = useCreateAdminUser();

  const [fullName, setFullName] = useState('');
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [createdNotice, setCreatedNotice] = useState<string | null>(null);

  function clearField(field: string) {
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    if (createdNotice) setCreatedNotice(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setCreatedNotice(null);

    const parsed = createAdminFormSchema.safeParse({ fullName, userName, email, password });
    if (!parsed.success) {
      setFieldErrors(collectFieldErrors(parsed.error.issues));
      return;
    }

    setFieldErrors({});
    createAdmin.mutate(parsed.data, {
      onSuccess: (created) => {
        setFullName('');
        setUserName('');
        setEmail('');
        setPassword('');
        setCreatedNotice(`Administrator @${created.userName} created.`);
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
          setFormError(error.userMessage ?? 'Could not create administrator.');
          return;
        }
        setFormError('Could not reach the server. Please try again.');
      },
    });
  }

  return (
    <Card as="section" className="flex min-w-0 grow basis-105 flex-col gap-3.5">
      <h2 className="m-0 font-display text-xl font-bold">Create an administrator</h2>
      <p className="m-0 text-sm text-slate">
        Administrator accounts can’t self-register — only an existing administrator can create one.
      </p>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        {formError ? (
          <p role="alert" className="m-0 rounded-field bg-danger-tint px-3.5 py-2 text-sm font-medium text-danger">
            {formError}
          </p>
        ) : null}
        {createdNotice ? (
          <p role="status" className="m-0 rounded-field bg-primary-wash px-3.5 py-2 text-sm font-medium text-primary">
            {createdNotice}
          </p>
        ) : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="admin-name">Full name</Label>
            <Input
              id="admin-name"
              name="fullName"
              autoComplete="off"
              placeholder="e.g. Ayşe Demir"
              value={fullName}
              invalid={Boolean(fieldErrors.fullName)}
              onChange={(event) => {
                setFullName(event.target.value);
                clearField('fullName');
              }}
            />
            {fieldErrors.fullName ? <span className="text-meta text-danger">{fieldErrors.fullName}</span> : null}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="admin-username">User name</Label>
            <Input
              id="admin-username"
              name="userName"
              autoComplete="off"
              placeholder="e.g. aysed"
              value={userName}
              invalid={Boolean(fieldErrors.userName)}
              onChange={(event) => {
                setUserName(event.target.value);
                clearField('userName');
              }}
            />
            {fieldErrors.userName ? <span className="text-meta text-danger">{fieldErrors.userName}</span> : null}
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="admin-email">Email</Label>
          <Input
            id="admin-email"
            name="email"
            type="email"
            autoComplete="off"
            placeholder="name@seedline.app"
            value={email}
            invalid={Boolean(fieldErrors.email)}
            onChange={(event) => {
              setEmail(event.target.value);
              clearField('email');
            }}
          />
          {fieldErrors.email ? <span className="text-meta text-danger">{fieldErrors.email}</span> : null}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="admin-password">Temporary password</Label>
          <Input
            id="admin-password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 8 characters"
            value={password}
            invalid={Boolean(fieldErrors.password)}
            onChange={(event) => {
              setPassword(event.target.value);
              clearField('password');
            }}
          />
          {fieldErrors.password ? <span className="text-meta text-danger">{fieldErrors.password}</span> : null}
        </div>
        <Button type="submit" disabled={createAdmin.isPending} className="self-start">
          {createAdmin.isPending ? 'Creating…' : 'Create administrator'}
        </Button>
      </form>
    </Card>
  );
}
