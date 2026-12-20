'use client';

import { useState, type FormEvent } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import { useUpdateProfile } from '@/hooks/useAuth';
import { collectFieldErrors, updateProfileSchema } from '@/lib/auth/schemas';
import { AppError } from '@/lib/http/app-error';

import type { MemberProfile } from '../_lib/types';

interface ProfileFormProps {
  initialProfile: MemberProfile;
}

/** Member profile details (`PUT /api/me/profile`). */
export default function ProfileForm({ initialProfile }: ProfileFormProps) {
  const updateProfile = useUpdateProfile();
  const [fullName, setFullName] = useState(initialProfile.fullName);
  const [phoneNumber, setPhoneNumber] = useState(initialProfile.phoneNumber);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSaved(false);

    const parsed = updateProfileSchema.safeParse({ fullName, phoneNumber });
    if (!parsed.success) {
      setFieldErrors(collectFieldErrors(parsed.error.issues));
      return;
    }

    setFieldErrors({});
    updateProfile.mutate(parsed.data, {
      onSuccess: () => setSaved(true),
      onError: (error) => {
        if (AppError.is(error)) {
          setFormError(error.userMessage ?? 'Could not update profile.');
          return;
        }
        setFormError('Could not reach the server. Please try again.');
      },
    });
  }

  return (
    <Card as="section" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 font-display text-xl font-bold">Profile details</h2>
        <p className="m-0 text-sm text-slate">Your name is shown on campaign teams and comments.</p>
      </div>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        {formError ? (
          <p role="alert" className="m-0 rounded-field bg-danger-tint px-3.5 py-2 text-sm font-medium text-danger">
            {formError}
          </p>
        ) : null}
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="profile-username">Username</Label>
            <Input id="profile-username" value={initialProfile.userName} readOnly className="bg-mist text-slate" />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="profile-email">Email</Label>
            <Input id="profile-email" value={initialProfile.email} readOnly className="bg-mist text-slate" />
          </div>
        </div>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="profile-fullname">Full name</Label>
            <Input
              id="profile-fullname"
              name="fullName"
              value={fullName}
              invalid={Boolean(fieldErrors.fullName)}
              onChange={(event) => {
                setFullName(event.target.value);
                setSaved(false);
                if (fieldErrors.fullName) setFieldErrors((prev) => ({ ...prev, fullName: '' }));
              }}
            />
            {fieldErrors.fullName ? <span className="text-meta text-danger">{fieldErrors.fullName}</span> : null}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="profile-phone">Phone number</Label>
            <Input
              id="profile-phone"
              name="phoneNumber"
              value={phoneNumber}
              invalid={Boolean(fieldErrors.phoneNumber)}
              placeholder="+90 5XX XXX XX XX"
              onChange={(event) => {
                setPhoneNumber(event.target.value);
                setSaved(false);
                if (fieldErrors.phoneNumber) setFieldErrors((prev) => ({ ...prev, phoneNumber: '' }));
              }}
            />
            {fieldErrors.phoneNumber ? <span className="text-meta text-danger">{fieldErrors.phoneNumber}</span> : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {saved ? (
            <span key="saved" role="status" className="text-sm font-medium text-primary">
              Profile details saved.
            </span>
          ) : (
            <span key="hint" className="text-meta text-slate">
              Username and email cannot be changed.
            </span>
          )}
          <Button type="submit" size="md" disabled={updateProfile.isPending}>
            {updateProfile.isPending ? 'Saving…' : 'Save profile'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
