import type { Category, PlatformUser } from './types';

/** Case-insensitive match on name, user name or email. */
export function filterUsers(users: PlatformUser[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return users;
  return users.filter((u) => `${u.name} ${u.handle} ${u.email}`.toLowerCase().includes(q));
}

/** Top-level categories, each followed by its subcategories. */
export function orderCategoryTree(categories: Category[]) {
  return categories
    .filter((c) => c.parent === null)
    .flatMap((top) => [top, ...categories.filter((c) => c.parent === top.name)]);
}

export function isDuplicateCategory(categories: Category[], name: string) {
  const n = name.trim().toLowerCase();
  return n !== '' && categories.some((c) => c.name.toLowerCase() === n);
}

export function campaignCountLabel(count: number) {
  return count === 1 ? '1 campaign' : `${count} campaigns`;
}
