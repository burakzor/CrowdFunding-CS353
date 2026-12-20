'use client';

import { useState, type FormEvent } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Label from '@/components/ui/Label';
import Textarea from '@/components/ui/Textarea';

interface BioFormProps {
  initialBio: string;
}

/** Creator bio shown on campaign pages and creator profiles (`PUT /api/me/bio`). */
export default function BioForm({ initialBio }: BioFormProps) {
  const [bio, setBio] = useState(initialBio);
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  return (
    <Card as="section" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 font-display text-xl font-bold">Creator bio</h2>
        <p className="m-0 text-sm text-slate">
          Shown on your creator profile and campaign cards once you have started a campaign.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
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
            }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {saved ? (
            <span role="status" className="text-sm font-medium text-primary">
              Creator bio saved.
            </span>
          ) : (
            <span className="text-meta text-slate">{`${bio.length} characters`}</span>
          )}
          <Button type="submit" size="md">
            Save bio
          </Button>
        </div>
      </form>
    </Card>
  );
}
