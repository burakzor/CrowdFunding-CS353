'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Label from '@/components/ui/Label';
import Textarea from '@/components/ui/Textarea';
import { routes } from '@/constants/routes';
import { useUpdateBio } from '@/hooks/useAuth';
import { collectFieldErrors, updateBioSchema } from '@/lib/auth/schemas';
import { AppError } from '@/lib/http/app-error';

interface BioFormProps {
  initialBio: string;
  isCreator: boolean;
}

/** Creator bio shown on campaign pages and creator profiles (`PUT /api/me/bio`). */
export default function BioForm({ initialBio, isCreator }: BioFormProps) {
  const updateBio = useUpdateBio();
  const [bio, setBio] = useState(initialBio);
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFieldError(null);
    setSaved(false);

    const parsed = updateBioSchema.safeParse({ bio });
    if (!parsed.success) {
      setFieldError(collectFieldErrors(parsed.error.issues).bio ?? 'Invalid bio');
      return;
    }

    updateBio.mutate(parsed.data, {
      onSuccess: () => setSaved(true),
      onError: (error) => {
        if (AppError.is(error)) {
          setFormError(error.userMessage ?? 'Could not save creator bio.');
          return;
        }
        setFormError('Could not reach the server. Please try again.');
      },
    });
  }

  return (
    <Card as="section" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 font-display text-xl font-bold">Creator bio</h2>
        <p className="m-0 text-sm text-slate">
          Shown on your creator profile and campaign cards once you have started a campaign.
        </p>
      </div>
      {!isCreator ? (
        <p className="m-0 rounded-field bg-mist px-4 py-3 text-sm text-body">
          <span>{'You become a creator automatically when you start your first campaign. '}</span>
          <Link href={routes.startCampaign} className="font-semibold no-underline">
            Start a campaign →
          </Link>
        </p>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
          {formError ? (
            <p role="alert" className="m-0 rounded-field bg-danger-tint px-3.5 py-2 text-sm font-medium text-danger">
              {formError}
            </p>
          ) : null}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="creator-bio">About you</Label>
            <Textarea
              id="creator-bio"
              name="bio"
              rows={4}
              value={bio}
              placeholder="Tell backers what you build and your past experience."
              onChange={(event) => {
                setBio(event.target.value);
                setSaved(false);
                setFieldError(null);
              }}
            />
            {fieldError ? <span className="text-meta text-danger">{fieldError}</span> : null}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            {saved ? (
              <span key="saved" role="status" className="text-sm font-medium text-primary">
                Creator bio saved.
              </span>
            ) : (
              <span key="count" className="text-meta text-slate">{`${bio.length} / 2000 characters`}</span>
            )}
            <Button type="submit" size="md" disabled={updateBio.isPending}>
              {updateBio.isPending ? 'Saving…' : 'Save bio'}
            </Button>
          </div>
        </form>
      )}
    </Card>
  );
}
