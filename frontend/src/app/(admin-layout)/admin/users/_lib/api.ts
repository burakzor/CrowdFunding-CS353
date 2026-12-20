import { categoryNodeSchema, type CategoryNode } from '@/lib/catalog/schemas';
import { basicFetch } from '@/lib/http/basic-fetch';

import type { CategoryPayload } from './schemas';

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
