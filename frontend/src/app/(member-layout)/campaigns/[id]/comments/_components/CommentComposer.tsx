'use client';

import { useState, type FormEvent } from 'react';

import Button from '@/components/ui/Button';
import ButtonLink from '@/components/ui/ButtonLink';
import Label from '@/components/ui/Label';
import Select from '@/components/ui/Select';
import Textarea from '@/components/ui/Textarea';
import { routes } from '@/constants/routes';

import { createCommentSchema, MAX_COMMENT_LENGTH } from '../_lib/schemas';
import type { CommentAuthor } from '../_lib/types';

interface CommentComposerProps {
  campaignId: number;
  team: CommentAuthor[];
  signedIn: boolean;
  closedReason?: string | null;
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onPost: (comment: { content: string; taggedMemberId: number | null }) => void | Promise<void>;
}

const CHAR_COUNT_WARNING_THRESHOLD = 3500;

/** "Ask a question or leave a comment" box with Zod validation and optional team-member tag. */
export default function CommentComposer({
  campaignId,
  team,
  signedIn,
  closedReason,
  isSubmitting,
  errorMessage,
  onPost,
}: CommentComposerProps) {
  const [draft, setDraft] = useState('');
  const [taggedId, setTaggedId] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  if (closedReason) {
    return (
      <div
        role="status"
        className="rounded-card border border-line bg-surface px-5 py-4 text-ui text-slate"
      >
        {closedReason}
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface p-5">
        <span className="text-ui text-body">Log in to ask a question, reply, or tag a team member.</span>
        <ButtonLink href={routes.loginWithReturn(routes.campaignComments(campaignId))} size="md">
          Log in
        </ButtonLink>
      </div>
    );
  }

  const charCount = draft.trim().length;
  const showCharCount = charCount >= CHAR_COUNT_WARNING_THRESHOLD;
  const overLimit = charCount > MAX_COMMENT_LENGTH;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const numericTag = taggedId ? Number(taggedId) : null;
    const parsed = createCommentSchema.safeParse({
      content: draft,
      tags: numericTag ? [numericTag] : [],
    });
    if (!parsed.success) {
      setValidationError(parsed.error.issues[0]?.message ?? 'Write a comment before posting');
      return;
    }
    setValidationError(null);
    try {
      await onPost({ content: parsed.data.content, taggedMemberId: numericTag });
      setDraft('');
      setTaggedId('');
    } catch {
      // Preserve draft & tag when posting fails; parent renders errorMessage.
    }
  }

  return (
    <form
      aria-label="Write a comment"
      className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5"
      onSubmit={handleSubmit}
      noValidate
    >
      <label htmlFor="comment-text" className="text-ui font-semibold">
        Ask a question or leave a comment
      </label>
      {errorMessage ? (
        <p role="alert" className="m-0 rounded-field bg-danger-tint px-3.5 py-2 text-sm font-medium text-danger">
          {errorMessage}
        </p>
      ) : null}
      <Textarea
        id="comment-text"
        rows={3}
        placeholder="Ask the campaign team a question…"
        value={draft}
        invalid={Boolean(validationError) || overLimit}
        onChange={(event) => {
          setDraft(event.target.value);
          if (validationError) setValidationError(null);
        }}
        className="text-ui"
      />
      {validationError || showCharCount ? (
        <div className="flex items-center justify-between gap-2 text-meta">
          {validationError ? <span className="text-danger">{validationError}</span> : <span />}
          {showCharCount ? (
            <span className={overLimit ? 'font-medium text-danger' : 'text-slate'} translate="no">
              {`${charCount.toLocaleString()} / ${MAX_COMMENT_LENGTH.toLocaleString()}`}
            </span>
          ) : null}
        </div>
      ) : null}
      <div className="flex flex-wrap items-center gap-2.5">
        <Label htmlFor="comment-tag">Tag a team member</Label>
        <Select id="comment-tag" value={taggedId} onChange={(event) => setTaggedId(event.target.value)}>
          <option value="">No one</option>
          {team.map((member) => (
            <option key={member.id} value={member.userId ?? member.id}>
              {`${member.name} — ${member.role ?? 'Team'}`}
            </option>
          ))}
        </Select>
        <div className="flex-1" />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Posting…' : 'Post comment'}
        </Button>
      </div>
    </form>
  );
}
