import type { AvatarTone } from '@/components/ui/Avatar';

export interface CommentAuthor {
  id: string;
  name: string;
  initials: string;
  tone: AvatarTone;
  /** Team role shown as a badge; `null` for backers. */
  role: string | null;
}

export interface CommentReply {
  id: string;
  author: CommentAuthor;
  time: string;
  text: string;
}

export interface CommentThread {
  id: string;
  author: CommentAuthor;
  time: string;
  /** Name of the tagged team member, or an empty string. */
  tag: string;
  text: string;
  replies: CommentReply[];
}
