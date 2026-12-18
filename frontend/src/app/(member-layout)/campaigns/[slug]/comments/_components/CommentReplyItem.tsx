import Avatar from '@/components/ui/Avatar';

import type { CommentReply } from '../_lib/types';
import CommentMeta from './CommentMeta';

interface CommentReplyItemProps {
  reply: CommentReply;
}

/** An indented reply inside a thread. */
export default function CommentReplyItem({ reply }: CommentReplyItemProps) {
  return (
    <li className="ml-6 flex gap-3 rounded-xl bg-mist p-3.5 sm:ml-13">
      <Avatar initials={reply.author.initials} tone={reply.author.tone} size="xs" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <CommentMeta author={reply.author} time={reply.time} size="reply" />
        <p className="m-0 text-sm leading-normal text-body-strong">{reply.text}</p>
      </div>
    </li>
  );
}
