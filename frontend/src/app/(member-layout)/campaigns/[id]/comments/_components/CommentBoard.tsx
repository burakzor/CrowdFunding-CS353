'use client';

import Card from '@/components/ui/Card';

import type { CommentAuthor, CommentThread } from '../_lib/types';
import CommentComposer from './CommentComposer';
import CommentThreadCard from './CommentThreadCard';

interface CommentBoardProps {
  threads: CommentThread[];
  team: CommentAuthor[];
  signedIn: boolean;
  isPosting?: boolean;
  errorMessage?: string | null;
  onPost: (comment: { content: string; taggedMemberId: number | null }) => void;
  onReply: (parentCommentId: number, content: string) => void;
  onDelete: (commentId: number) => void;
}

/** Live comment composer and threaded discussion list. */
export default function CommentBoard({
  threads,
  team,
  signedIn,
  isPosting,
  errorMessage,
  onPost,
  onReply,
  onDelete,
}: CommentBoardProps) {
  return (
    <div className="flex min-w-0 shrink grow-999 basis-150 flex-col gap-4.5">
      <CommentComposer
        team={team}
        signedIn={signedIn}
        isSubmitting={isPosting}
        errorMessage={errorMessage}
        onPost={onPost}
      />
      {threads.length === 0 ? (
        <Card className="py-10 text-center text-sm text-slate">
          No comments yet. Be the first to ask the campaign team a question.
        </Card>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
          {threads.map((thread) => (
            <CommentThreadCard
              key={thread.id}
              thread={thread}
              signedIn={signedIn}
              isReplying={isPosting}
              onReply={onReply}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
