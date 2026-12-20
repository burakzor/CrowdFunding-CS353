import { basicFetch } from '@/lib/http/basic-fetch';

import { categoryTreeSchema, regionListSchema, type CategoryNode, type ShippingRegion } from './schemas';

export function getCategories(): Promise<CategoryNode[]> {
  return basicFetch<CategoryNode[]>('/api/categories', { schema: categoryTreeSchema });
}

export function getRegions(): Promise<ShippingRegion[]> {
  return basicFetch<ShippingRegion[]>('/api/regions', { schema: regionListSchema });
}
