'use client';

import { useState, type FormEvent } from 'react';

import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { AppError } from '@/lib/http/app-error';

import { createCommentSchema } from '../_lib/schemas';
import type { CommentThread } from '../_lib/types';
import CommentMeta from './CommentMeta';
import CommentReplyItem from './CommentReplyItem';

interface CommentThreadCardProps {
  thread: CommentThread;
  signedIn: boolean;
  isReplying?: boolean;
  onReply: (parentCommentId: number, content: string) => void | Promise<void>;
  onDelete: (commentId: number) => void | Promise<void>;
}

/** A question or comment with its replies, reply composer, and delete action. */
export default function CommentThreadCard({
  thread,
  signedIn,
  isReplying,
  onReply,
  onDelete,
}: CommentThreadCardProps) {
  const [replyOpen, setReplyOpen] = useState(false);
  const [draft, setDraft] = useState('');
  const [replyError, setReplyError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const replyFieldId = `reply-${thread.id}`;

  async function handleSubmitReply(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!thread.commentId || isReplying) return;
    const parsed = createCommentSchema.safeParse({ content: draft, parentCommentId: thread.commentId });
    if (!parsed.success) {
      setReplyError(parsed.error.issues[0]?.message ?? 'Write a reply');
      return;
    }
    setReplyError(null);
    try {
      await onReply(thread.commentId, parsed.data.content);
      setDraft('');
      setReplyOpen(false);
    } catch (error) {
      setReplyError(AppError.is(error) ? error.userMessage ?? 'Could not send reply.' : 'Could not send reply.');
    }
  }

  async function handleDeleteThread() {
    if (!thread.commentId || isDeleting) return;
    setIsDeleting(true);
    try {
      await onDelete(thread.commentId);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <li className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
      <div className="flex gap-3">
        <Avatar initials={thread.author.initials} tone={thread.author.tone} size="md" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <CommentMeta author={thread.author} time={thread.time} />
            {thread.canDelete && thread.commentId ? (
              <button
                type="button"
                disabled={isDeleting}
                onClick={handleDeleteThread}
                className="cursor-pointer border-0 bg-transparent px-1 text-meta font-semibold text-danger hover:underline disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting ? 'Deleting…' : 'Delete'}
              </button>
            ) : null}
          </div>
          <p className="m-0 break-words text-ui leading-normal text-body-strong">
            {thread.tag ? <span className="font-semibold text-primary">{`${thread.tag} `}</span> : null}
            <span>{thread.text}</span>
          </p>
          {signedIn && thread.commentId ? (
            <button
              type="button"
              aria-expanded={replyOpen}
              aria-controls={replyOpen ? replyFieldId : undefined}
              onClick={() => setReplyOpen((open) => !open)}
              className="h-9 cursor-pointer self-start border-0 bg-transparent px-0.5 text-sm font-semibold text-primary hover:text-primary-dark"
            >
              {replyOpen ? 'Cancel' : 'Reply'}
            </button>
          ) : null}
        </div>
      </div>
      {thread.replies.length > 0 ? (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {thread.replies.map((reply) => (
            <CommentReplyItem key={reply.id} reply={reply} onDelete={onDelete} />
          ))}
        </ul>
      ) : null}
      {replyOpen ? (
        <form className="ml-6 flex flex-col gap-1.5 sm:ml-13" onSubmit={handleSubmitReply} noValidate>
          <div className="flex gap-2.5">
            <label htmlFor={replyFieldId} className="sr-only">
              Reply
            </label>
            <Input
              id={replyFieldId}
              placeholder="Write a reply…"
              value={draft}
              invalid={Boolean(replyError)}
              onChange={(event) => {
                setDraft(event.target.value);
                if (replyError) setReplyError(null);
              }}
              className="flex-1"
            />
            <Button type="submit" disabled={isReplying}>
              {isReplying ? 'Sending…' : 'Reply'}
            </Button>
          </div>
          {replyError ? <span className="text-meta text-danger">{replyError}</span> : null}
        </form>
      ) : null}
    </li>
  );
}
