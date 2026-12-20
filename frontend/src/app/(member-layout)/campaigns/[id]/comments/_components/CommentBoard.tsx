'use client';

import { useState } from 'react';

import type { CommentAuthor, CommentThread } from '../_lib/types';
import CommentComposer from './CommentComposer';
import CommentThreadCard from './CommentThreadCard';

interface CommentBoardProps {
  initialThreads: CommentThread[];
  team: CommentAuthor[];
  viewer: CommentAuthor;
}

/** Compose box plus thread list; new comments are prepended locally until the comment API exists. */
export default function CommentBoard({ initialThreads, team, viewer }: CommentBoardProps) {
  const [threads, setThreads] = useState(initialThreads);

  function post({ text, tag }: { text: string; tag: string }) {
    setThreads((current) => [
      { id: `local-${current.length}`, author: viewer, time: 'Just now', tag, text, replies: [] },
      ...current,
    ]);
  }

  return (
    <div className="flex min-w-0 shrink grow-999 basis-150 flex-col gap-4.5">
      <CommentComposer team={team} onPost={post} />
      <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
        {threads.map((thread) => (
          <CommentThreadCard key={thread.id} thread={thread} viewer={viewer} />
        ))}
      </ul>
    </div>
  );
}
