import { categoryNodeSchema, type CategoryNode } from '@/lib/catalog/schemas';
import { basicFetch } from '@/lib/http/basic-fetch';

import {
  userPageSchema,
  userSummarySchema,
  type AdminAccountStatus,
  type CategoryPayload,
  type CreateAdminPayload,
  type UserPageApiResponse,
  type UserSummaryApiResponse,
} from './schemas';

export interface ListAdminUsersParams {
  q?: string;
  status?: AdminAccountStatus | null;
  page?: number;
  size?: number;
}

export function getAdminUsers(params: ListAdminUsersParams = {}): Promise<UserPageApiResponse> {
  const search = new URLSearchParams();
  if (params.q && params.q.trim()) search.set('q', params.q.trim());
  if (params.status) search.set('status', params.status);
  if (params.page !== undefined) search.set('page', String(params.page));
  if (params.size !== undefined) search.set('size', String(params.size));
  const query = search.toString();

  return basicFetch<UserPageApiResponse>(`/api/admin/users${query ? `?${query}` : ''}`, {
    schema: userPageSchema,
  });
}

export function createAdminUser(payload: CreateAdminPayload): Promise<UserSummaryApiResponse> {
  return basicFetch<UserSummaryApiResponse>('/api/admin/users', {
    method: 'POST',
    json: payload,
    schema: userSummarySchema,
  });
}

export function updateAdminUserStatus(
  userId: number,
  status: AdminAccountStatus,
): Promise<UserSummaryApiResponse> {
  return basicFetch<UserSummaryApiResponse>(`/api/admin/users/${userId}/status`, {
    method: 'PATCH',
    json: { status },
    schema: userSummarySchema,
  });
}

export function createCategory(payload: CategoryPayload): Promise<CategoryNode> {
  return basicFetch<CategoryNode>('/api/admin/categories', {
    method: 'POST',
    json: payload,
    schema: categoryNodeSchema,
  });
}

export function updateCategory(categoryId: number, payload: CategoryPayload): Promise<CategoryNode> {
  return basicFetch<CategoryNode>(`/api/admin/categories/${categoryId}`, {
    method: 'PUT',
    json: payload,
    schema: categoryNodeSchema,
  });
}

export function deleteCategory(categoryId: number): Promise<void> {
  return basicFetch<void>(`/api/admin/categories/${categoryId}`, {
    method: 'DELETE',
  });
}
