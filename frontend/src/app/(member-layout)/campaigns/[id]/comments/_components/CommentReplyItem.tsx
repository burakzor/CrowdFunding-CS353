'use client';

import { useState } from 'react';

import Avatar from '@/components/ui/Avatar';

import type { CommentReply } from '../_lib/types';
import CommentMeta from './CommentMeta';

interface CommentReplyItemProps {
  reply: CommentReply;
  onDelete?: (commentId: number) => void | Promise<void>;
}

/** An indented reply inside a thread. */
export default function CommentReplyItem({ reply, onDelete }: CommentReplyItemProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleDelete() {
    if (!reply.commentId || !onDelete || isDeleting) return;
    setIsDeleting(true);
    try {
      await onDelete(reply.commentId);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <li className="ml-6 flex gap-3 rounded-xl bg-mist p-3.5 sm:ml-13">
      <Avatar initials={reply.author.initials} tone={reply.author.tone} size="xs" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <CommentMeta author={reply.author} time={reply.time} size="reply" />
          {reply.canDelete && reply.commentId && onDelete ? (
            <button
              type="button"
              disabled={isDeleting}
              onClick={handleDelete}
              className="cursor-pointer border-0 bg-transparent px-1 text-meta font-semibold text-danger hover:underline disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDeleting ? 'Deleting…' : 'Delete'}
            </button>
          ) : null}
        </div>
        <p className="m-0 break-words text-sm leading-normal text-body-strong">{reply.text}</p>
      </div>
    </li>
  );
}
