import Badge from '@/components/ui/Badge';
import { cn } from '@/lib/cn';

import type { CommentAuthor } from '../_lib/types';

interface CommentMetaProps {
  author: CommentAuthor;
  time: string;
  /** `thread` = 15px name, `reply` = 14px name. */
  size?: 'thread' | 'reply';
}

/** Author name, team role badge and relative time above a comment or reply. */
export default function CommentMeta({ author, time, size = 'thread' }: CommentMetaProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <strong className={cn(size === 'thread' ? 'text-ui' : 'text-sm')}>{author.name}</strong>
      {author.role ? (
        <Badge tone="success" shape="tag">
          {author.role}
        </Badge>
      ) : null}
      <span className="text-meta text-slate">{time}</span>
    </div>
  );
}
