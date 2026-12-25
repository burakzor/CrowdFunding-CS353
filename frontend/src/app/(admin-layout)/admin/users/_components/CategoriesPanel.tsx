'use client';

import { type FormEvent, useState } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import Select from '@/components/ui/Select';
import { useCategories } from '@/hooks/useCatalog';
import { flattenCategoryTree } from '@/lib/catalog/schemas';
import { cn } from '@/lib/cn';
import { AppError } from '@/lib/http/app-error';

import { CATEGORY_HINT, DUPLICATE_CATEGORY_ERROR } from '../_lib/constants';
import { useCreateCategory, useDeleteCategory, useUpdateCategory } from '../_lib/hooks/useAdminCategories';
import { categoryPayloadSchema } from '../_lib/schemas';
import CategoryTree from './CategoryTree';

const MAX_CATEGORY_NAME_LENGTH = 50;

/** Live category tree + CRUD wired to `GET /api/categories` and `/api/admin/categories`. */
export default function CategoriesPanel() {
  const { data: tree, isLoading } = useCategories();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const [name, setName] = useState('');
  const [parentId, setParentId] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const flat = flattenCategoryTree(tree ?? []);
  const topLevel = flat.filter((c) => c.depth === 0);
  const duplicate = Boolean(
    name.trim() && flat.some((c) => c.name.toLowerCase() === name.trim().toLowerCase()),
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);
    if (duplicate) return;

    const parsed = categoryPayloadSchema.safeParse({
      name,
      parentCategoryId: parentId ? Number(parentId) : null,
    });

    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Enter a valid category name.');
      return;
    }

    createMutation.mutate(parsed.data, {
      onSuccess: () => {
        setName('');
        setParentId('');
      },
      onError: (error) => {
        setErrorMsg(AppError.is(error) ? error.userMessage ?? 'Could not create category.' : 'Could not create category.');
      },
    });
  }

  async function handleRename(
    categoryId: number,
    nextName: string,
    parentCategoryId: number | null,
  ): Promise<boolean> {
    setErrorMsg(null);
    const parsed = categoryPayloadSchema.safeParse({ name: nextName, parentCategoryId });
    if (!parsed.success) {
      setErrorMsg(parsed.error.issues[0]?.message ?? 'Invalid category name.');
      return false;
    }
    try {
      await updateMutation.mutateAsync({ categoryId, payload: parsed.data });
      return true;
    } catch (error) {
      setErrorMsg(
        AppError.is(error) ? error.userMessage ?? 'Could not rename category.' : 'Could not rename category.',
      );
      return false;
    }
  }

  function handleDelete(categoryId: number) {
    setErrorMsg(null);
    deleteMutation.mutate(categoryId, {
      onError: (error) => {
        setErrorMsg(
          AppError.is(error)
            ? error.userMessage ?? 'Category cannot be deleted while it has subcategories or campaigns.'
            : 'Could not delete category.',
        );
      },
    });
  }

  const isBusy = createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;

  return (
    <Card as="section" className="flex min-w-0 grow basis-130 flex-col gap-3.5">
      <div className="flex items-baseline justify-between gap-2.5">
        <h2 className="m-0 font-display text-xl font-bold">Categories</h2>
        <span className="text-meta text-slate">{`${flat.length} categories`}</span>
      </div>
      {isLoading ? (
        <p className="m-0 py-4 text-sm text-slate">Loading categories…</p>
      ) : (
        <CategoryTree categories={flat} isBusy={isBusy} onRename={handleRename} onDelete={handleDelete} />
      )}
      <form onSubmit={handleSubmit} noValidate className="flex flex-wrap items-end gap-2.5">
        <div className="flex min-w-0 grow basis-40 flex-col gap-1.5">
          <Label htmlFor="category-name">New category</Label>
          <Input
            id="category-name"
            value={name}
            maxLength={MAX_CATEGORY_NAME_LENGTH}
            invalid={duplicate}
            aria-describedby="category-hint"
            placeholder="e.g. Board games"
            onChange={(event) => {
              setName(event.target.value);
              setErrorMsg(null);
            }}
          />
        </div>
        <div className="flex min-w-0 grow basis-40 flex-col gap-1.5">
          <Label htmlFor="category-parent">Parent</Label>
          <Select id="category-parent" value={parentId} className="w-full" onChange={(event) => setParentId(event.target.value)}>
            <option value="">None (top level)</option>
            {topLevel.map((c) => (
              <option key={c.categoryId} value={c.categoryId}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <Button type="submit" variant="secondary" disabled={isBusy} className="flex-none">
          {createMutation.isPending ? 'Adding…' : 'Add'}
        </Button>
      </form>
      <span
        id="category-hint"
        aria-live="polite"
        className={cn('text-meta', duplicate || errorMsg ? 'text-danger' : 'text-slate')}
      >
        {duplicate ? DUPLICATE_CATEGORY_ERROR : errorMsg ?? CATEGORY_HINT}
      </span>
    </Card>
  );
}
