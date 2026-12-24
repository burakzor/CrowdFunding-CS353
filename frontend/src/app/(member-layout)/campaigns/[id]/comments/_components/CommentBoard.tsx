'use client';

import Card from '@/components/ui/Card';

import type { CommentAuthor, CommentThread } from '../_lib/types';
import CommentComposer from './CommentComposer';
import CommentThreadCard from './CommentThreadCard';

interface CommentBoardProps {
  campaignId: number;
  threads: CommentThread[];
  team: CommentAuthor[];
  signedIn: boolean;
  commentsClosedReason?: string | null;
  isPosting?: boolean;
  errorMessage?: string | null;
  onPost: (comment: { content: string; taggedMemberId: number | null }) => void;
  onReply: (parentCommentId: number, content: string) => void;
  onDelete: (commentId: number) => void;
}

/** Live comment composer and threaded discussion list. */
export default function CommentBoard({
  campaignId,
  threads,
  team,
  signedIn,
  commentsClosedReason,
  isPosting,
  errorMessage,
  onPost,
  onReply,
  onDelete,
}: CommentBoardProps) {
  const canReply = signedIn && !commentsClosedReason;

  return (
    <div className="flex min-w-0 shrink grow-999 basis-150 flex-col gap-4.5">
      <CommentComposer
        campaignId={campaignId}
        team={team}
        signedIn={signedIn}
        closedReason={commentsClosedReason}
        isSubmitting={isPosting}
        errorMessage={errorMessage}
        onPost={onPost}
      />
      {threads.length === 0 ? (
        <Card className="py-10 text-center text-sm text-slate">
          {commentsClosedReason
            ? 'No comments were posted on this campaign.'
            : 'No comments yet. Be the first to ask the campaign team a question.'}
        </Card>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
          {threads.map((thread) => (
            <CommentThreadCard
              key={thread.id}
              thread={thread}
              signedIn={canReply}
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
