'use client';

import { useState } from 'react';

import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';

import type { CommentAuthor, CommentReply, CommentThread } from '../_lib/types';
import CommentMeta from './CommentMeta';
import CommentReplyItem from './CommentReplyItem';

interface CommentThreadCardProps {
  thread: CommentThread;
  viewer: CommentAuthor;
}

/** A question or comment with its replies and a Reply toggle that opens an inline reply field. */
export default function CommentThreadCard({ thread, viewer }: CommentThreadCardProps) {
  const [replies, setReplies] = useState<CommentReply[]>(thread.replies);
  const [replying, setReplying] = useState(false);
  const [draft, setDraft] = useState('');
  const replyFieldId = `reply-${thread.id}`;

  function submitReply() {
    const text = draft.trim();
    if (text) {
      setReplies((current) => [
        ...current,
        { id: `${thread.id}-local-${current.length}`, author: viewer, time: 'Just now', text },
      ]);
    }
    setDraft('');
    setReplying(false);
  }

  return (
    <li className="flex flex-col gap-3 rounded-card border border-line bg-surface p-5">
      <div className="flex gap-3">
        <Avatar initials={thread.author.initials} tone={thread.author.tone} size="md" />
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <CommentMeta author={thread.author} time={thread.time} />
          <p className="m-0 text-ui leading-normal text-body-strong">
            {thread.tag ? <span className="font-semibold text-primary">{`@${thread.tag} `}</span> : null}
            <span>{thread.text}</span>
          </p>
          <button
            type="button"
            aria-expanded={replying}
            aria-controls={replying ? replyFieldId : undefined}
            onClick={() => setReplying((open) => !open)}
            className="h-9 cursor-pointer self-start border-0 bg-transparent px-0.5 text-sm font-semibold text-primary hover:text-primary-dark"
          >
            {replying ? 'Cancel' : 'Reply'}
          </button>
        </div>
      </div>
      {replies.length > 0 ? (
        <ul className="m-0 flex list-none flex-col gap-3 p-0">
          {replies.map((reply) => (
            <CommentReplyItem key={reply.id} reply={reply} />
          ))}
        </ul>
      ) : null}
      {replying ? (
        <form
          className="ml-6 flex gap-2.5 sm:ml-13"
          onSubmit={(event) => {
            event.preventDefault();
            submitReply();
          }}
        >
          <label htmlFor={replyFieldId} className="sr-only">
            Reply
          </label>
          <Input
            id={replyFieldId}
            placeholder="Write a reply…"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="flex-1"
          />
          <Button type="submit">Reply</Button>
        </form>
      ) : null}
    </li>
  );
}
