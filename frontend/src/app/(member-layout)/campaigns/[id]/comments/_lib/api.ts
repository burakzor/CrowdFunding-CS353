import { basicFetch } from '@/lib/http/basic-fetch';

import {
  commentCreatedSchema,
  commentListSchema,
  type CommentApiResponse,
  type CommentCreatedResponse,
  type CreateCommentPayload,
} from './schemas';

export function getComments(campaignId: number): Promise<CommentApiResponse[]> {
  return basicFetch<CommentApiResponse[]>(`/api/campaigns/${campaignId}/comments`, {
    schema: commentListSchema,
  });
}

export function addComment(campaignId: number, payload: CreateCommentPayload): Promise<CommentCreatedResponse> {
  return basicFetch<CommentCreatedResponse>(`/api/campaigns/${campaignId}/comments`, {
    method: 'POST',
    json: {
      content: payload.content,
      parentCommentId: payload.parentCommentId ?? null,
      tags: payload.tags && payload.tags.length > 0 ? payload.tags : [],
    },
    schema: commentCreatedSchema,
  });
}

export function deleteComment(campaignId: number, commentId: number): Promise<void> {
  return basicFetch<void>(`/api/campaigns/${campaignId}/comments/${commentId}`, {
    method: 'DELETE',
  });
}
