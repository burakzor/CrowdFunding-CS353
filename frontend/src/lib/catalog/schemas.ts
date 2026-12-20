import { z } from 'zod';

export interface CategoryNode {
  categoryId: number;
  name: string;
  parentCategoryId: number | null;
  children: CategoryNode[];
}

export const categoryNodeSchema: z.ZodType<CategoryNode> = z.object({
  categoryId: z.number().int(),
  name: z.string(),
  parentCategoryId: z.number().int().nullable(),
  children: z.lazy(() => z.array(categoryNodeSchema)),
});

export const categoryTreeSchema = z.array(categoryNodeSchema);

export const regionSchema = z.object({
  regionId: z.number().int(),
  name: z.string(),
});
export type ShippingRegion = z.infer<typeof regionSchema>;

export const regionListSchema = z.array(regionSchema);

export interface FlatCategory {
  categoryId: number;
  name: string;
  parentCategoryId: number | null;
  parentName: string | null;
  depth: number;
}

/** Flatten the recursive category tree in parent-followed-by-children display order. */
export function flattenCategoryTree(nodes: CategoryNode[], depth = 0, parentName: string | null = null): FlatCategory[] {
  const result: FlatCategory[] = [];
  for (const node of nodes) {
    result.push({
      categoryId: node.categoryId,
      name: node.name,
      parentCategoryId: node.parentCategoryId,
      parentName,
      depth,
    });
    if (node.children.length > 0) {
      result.push(...flattenCategoryTree(node.children, depth + 1, node.name));
    }
  }
  return result;
}
