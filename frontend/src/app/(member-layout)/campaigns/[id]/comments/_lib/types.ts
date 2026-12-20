import type { AvatarTone } from '@/components/ui/Avatar';

export interface CommentAuthor {
  id: string;
  userId?: number;
  name: string;
  initials: string;
  tone: AvatarTone;
  /** Team role (`Owner`, `Designer`, …); omitted or null for backers. */
  role?: string | null;
}

export interface CommentReply {
  id: string;
  commentId?: number;
  author: CommentAuthor;
  time: string;
  text: string;
  canDelete?: boolean;
}

export interface CommentThread {
  id: string;
  commentId?: number;
  author: CommentAuthor;
  time: string;
  /** Tagged team-member name(s), rendered as `@Name`. */
  tag?: string | null;
  text: string;
  replies: CommentReply[];
  canDelete?: boolean;
}
