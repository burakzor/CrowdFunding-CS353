'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';
import Label from '@/components/ui/Label';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';

import type { CommentAuthor } from '../_lib/types';

interface CommentComposerProps {
  team: CommentAuthor[];
  onPost: (comment: { text: string; tag: string }) => void;
}

/** "Ask a question or leave a comment" box with an optional team-member tag. */
export default function CommentComposer({ team, onPost }: CommentComposerProps) {
  const [draft, setDraft] = useState('');
  const [tag, setTag] = useState('');

  return (
    <form
      aria-label="Write a comment"
      className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5"
      onSubmit={(event) => {
        event.preventDefault();
        const text = draft.trim();
        if (!text) return;
        onPost({ text, tag });
        setDraft('');
      }}
    >
      <label htmlFor="comment-text" className="text-ui font-semibold">
        Ask a question or leave a comment
      </label>
      <Textarea
        id="comment-text"
        rows={3}
        placeholder="Does the Studio Pair ship with two walnut bases?"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        className="text-ui"
      />
      <div className="flex flex-wrap items-center gap-2.5">
        <Label htmlFor="comment-tag">Tag a team member</Label>
        <Select id="comment-tag" value={tag} onChange={(event) => setTag(event.target.value)}>
          <option value="">No one</option>
          {team.map((member) => (
            <option key={member.id} value={member.name}>
              {`${member.name} — ${member.role}`}
            </option>
          ))}
        </Select>
        <div className="flex-1" />
        <Button type="submit">Post comment</Button>
      </div>
    </form>
  );
}
