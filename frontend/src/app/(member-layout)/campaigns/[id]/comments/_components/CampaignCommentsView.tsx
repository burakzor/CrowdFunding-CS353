'use client';

import Link from 'next/link';
import { useState } from 'react';

import ButtonLink from '@/components/ui/ButtonLink';
import Card from '@/components/ui/Card';
import { routes } from '@/constants/routes';
import { useMe } from '@/hooks/useAuth';
import { initialsFromName } from '@/lib/auth/schemas';
import { avatarToneForId, formatShortDate } from '@/lib/campaigns/mappers';
import { AppError } from '@/lib/http/app-error';

import { useCampaignDetail, useCampaignTeam } from '@/hooks/useCampaignResources';
import CampaignSectionTabs from '../../_components/CampaignSectionTabs';
import { useAddComment, useComments, useDeleteComment } from '../_lib/hooks/useComments';
import type { CommentApiResponse } from '../_lib/schemas';
import type { CommentAuthor, CommentReply, CommentThread } from '../_lib/types';
import CommentBoard from './CommentBoard';
import QaTeamAside from './QaTeamAside';

interface CampaignCommentsViewProps {
  campaignId: number;
}

function shortName(title: string) {
  return title.split(' — ')[0] ?? title;
}

function formatRoleLabel(role: string) {
  return role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
}

function buildThreads(
  comments: CommentApiResponse[],
  teamByUserId: Map<number, CommentAuthor>,
  viewerUserId: number | null,
  viewerIsAdmin: boolean,
  campaignOwnerId: number,
): CommentThread[] {
  const byParent = new Map<number, CommentApiResponse[]>();
  const roots: CommentApiResponse[] = [];

  for (const comment of comments) {
    if (comment.parentCommentId === null) {
      roots.push(comment);
    } else {
      const bucket = byParent.get(comment.parentCommentId) ?? [];
      bucket.push(comment);
      byParent.set(comment.parentCommentId, bucket);
    }
  }

  function toAuthor(comment: CommentApiResponse): CommentAuthor {
    const teamMatch = teamByUserId.get(comment.userId);
    if (teamMatch) return teamMatch;
    return {
      id: String(comment.userId),
      userId: comment.userId,
      name: comment.userName,
      initials: initialsFromName(comment.userName),
      tone: avatarToneForId(comment.userId),
    };
  }

  function canDelete(comment: CommentApiResponse) {
    if (viewerUserId === null) return false;
    return viewerIsAdmin || comment.userId === viewerUserId || viewerUserId === campaignOwnerId;
  }

  return roots.map((root) => {
    const replies: CommentReply[] = (byParent.get(root.commentId) ?? []).map((reply) => ({
      id: String(reply.commentId),
      commentId: reply.commentId,
      author: toAuthor(reply),
      time: formatShortDate(reply.postedAt),
      text: reply.content,
      canDelete: canDelete(reply),
    }));

    const taggedLabels = root.tags
      .map((memberId) => {
        const member = teamByUserId.get(memberId);
        return member ? `@${member.name}` : `@user-${memberId}`;
      })
      .join(' ');

    return {
      id: String(root.commentId),
      commentId: root.commentId,
      author: toAuthor(root),
      time: formatShortDate(root.postedAt),
      tag: taggedLabels || undefined,
      text: root.content,
      replies,
      canDelete: canDelete(root),
    };
  });
}

/** Live campaign Q&A comments view (`GET/POST/DELETE /api/campaigns/{id}/comments`). */
export default function CampaignCommentsView({ campaignId }: CampaignCommentsViewProps) {
  const { data: me } = useMe();
  const { data: campaign, isLoading: loadingCampaign, error: campaignError } = useCampaignDetail(campaignId);
  const { data: teamData } = useCampaignTeam(campaignId);
  const { data: comments, isLoading: loadingComments } = useComments(campaignId);
  const addMutation = useAddComment(campaignId);
  const deleteMutation = useDeleteComment(campaignId);
  const [mutationError, setMutationError] = useState<string | null>(null);

  if (loadingCampaign) {
    return (
      <main className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 pt-8 pb-24 md:px-6">
        <Card className="py-12 text-center text-sm text-slate">Loading campaign comments…</Card>
      </main>
    );
  }

  if (campaignError || !campaign) {
    const isNotFound = AppError.is(campaignError) && campaignError.status === 404;
    return (
      <main className="mx-auto flex w-full max-w-reading flex-col items-start gap-4 px-6 py-16">
        <h1 className="m-0 font-display text-3xl font-bold">
          {isNotFound ? 'Campaign not found' : 'Could not load comments'}
        </h1>
        <ButtonLink href={routes.explore}>Back to Explore</ButtonLink>
      </main>
    );
  }

  const teamAuthors: CommentAuthor[] = (teamData ?? []).map((member) => ({
    id: String(member.userId),
    userId: member.userId,
    name: member.fullName,
    initials: initialsFromName(member.fullName),
    tone: avatarToneForId(member.userId),
    role: formatRoleLabel(member.role),
  }));

  const teamByUserId = new Map<number, CommentAuthor>(teamAuthors.map((m) => [m.userId!, m]));
  const commentList = comments ?? [];
  const threads = buildThreads(
    commentList,
    teamByUserId,
    me?.userId ?? null,
    me?.accountType === 'ADMIN',
    campaign.creatorId,
  );

  let commentsClosedReason: string | null = null;
  if (campaign.status === 'SUSPENDED') {
    commentsClosedReason = 'Comments are closed because this campaign was suspended.';
  } else if (campaign.status === 'DRAFT' || campaign.status === 'PENDING_REVIEW' || campaign.status === 'REJECTED') {
    commentsClosedReason = 'Comments open once this campaign goes live.';
  }

  function handlePost({ content, taggedMemberId }: { content: string; taggedMemberId: number | null }) {
    setMutationError(null);
    addMutation.mutate(
      { content, tags: taggedMemberId ? [taggedMemberId] : [] },
      {
        onError: (error) => {
          setMutationError(AppError.is(error) ? error.userMessage ?? 'Could not post comment.' : 'Could not post comment.');
        },
      },
    );
  }

  function handleReply(parentCommentId: number, content: string) {
    setMutationError(null);
    addMutation.mutate(
      { content, parentCommentId },
      {
        onError: (error) => {
          setMutationError(AppError.is(error) ? error.userMessage ?? 'Could not send reply.' : 'Could not send reply.');
        },
      },
    );
  }

  function handleDelete(commentId: number) {
    setMutationError(null);
    deleteMutation.mutate(commentId, {
      onError: (error) => {
        setMutationError(AppError.is(error) ? error.userMessage ?? 'Could not delete comment.' : 'Could not delete comment.');
      },
    });
  }

  return (
    <main className="mx-auto flex w-full max-w-content flex-col gap-6 px-4 pt-8 pb-24 md:px-6">
      <div className="flex flex-col gap-2.5">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-1 text-sm text-slate">
          <Link href={routes.explore} className="no-underline">
            Explore
          </Link>
          <span aria-hidden="true">/</span>
          <Link href={routes.campaign(campaign.campaignId)} className="no-underline">
            {campaign.title}
          </Link>
          <span aria-hidden="true">/</span>
          <span>Q&amp;A</span>
        </nav>
        <h1 className="m-0 font-display text-title font-bold tracking-tight lg:text-4xl">Questions &amp; comments</h1>
        <p className="m-0 text-base text-slate">
          {`Ask the ${shortName(campaign.title)} team anything. Tag a team member to send them a notification.`}
        </p>
      </div>
      <CampaignSectionTabs campaignId={campaign.campaignId} current="qa" commentCount={commentList.length} />
      {loadingComments ? (
        <Card className="py-10 text-center text-sm text-slate">Loading comments…</Card>
      ) : (
        <div className="flex flex-wrap items-start gap-6">
          <CommentBoard
            campaignId={campaign.campaignId}
            threads={threads}
            team={teamAuthors}
            signedIn={Boolean(me)}
            commentsClosedReason={commentsClosedReason}
            isPosting={addMutation.isPending}
            errorMessage={mutationError}
            onPost={handlePost}
            onReply={handleReply}
            onDelete={handleDelete}
          />
          <QaTeamAside team={teamAuthors} />
        </div>
      )}
    </main>
  );
}
