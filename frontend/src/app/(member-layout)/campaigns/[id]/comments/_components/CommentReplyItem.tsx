import Avatar from '@/components/ui/Avatar';

import type { CommentReply } from '../_lib/types';
import CommentMeta from './CommentMeta';

interface CommentReplyItemProps {
  reply: CommentReply;
  onDelete?: (commentId: number) => void;
}

/** An indented reply inside a thread. */
export default function CommentReplyItem({ reply, onDelete }: CommentReplyItemProps) {
  return (
    <li className="ml-6 flex gap-3 rounded-xl bg-mist p-3.5 sm:ml-13">
      <Avatar initials={reply.author.initials} tone={reply.author.tone} size="xs" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <CommentMeta author={reply.author} time={reply.time} size="reply" />
          {reply.canDelete && reply.commentId && onDelete ? (
            <button
              type="button"
              onClick={() => onDelete(reply.commentId!)}
              className="cursor-pointer border-0 bg-transparent px-1 text-meta font-semibold text-danger hover:underline"
            >
              Delete
            </button>
          ) : null}
        </div>
        <p className="m-0 text-sm leading-normal text-body-strong">{reply.text}</p>
      </div>
    </li>
  );
}
