'use client';

import { useState } from 'react';

import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import type { FlatCategory } from '@/lib/catalog/schemas';
import { cn } from '@/lib/cn';

interface CategoryTreeProps {
  categories: FlatCategory[];
  isBusy?: boolean;
  onRename: (categoryId: number, name: string, parentCategoryId: number | null) => Promise<boolean>;
  onDelete: (categoryId: number) => void;
}

const MAX_CATEGORY_NAME_LENGTH = 50;

/** Two-level live category list with inline rename and delete actions. */
export default function CategoryTree({ categories, isBusy, onRename, onDelete }: CategoryTreeProps) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftName, setDraftName] = useState('');

  if (categories.length === 0) {
    return <p className="m-0 rounded-xl bg-mist px-4 py-3 text-sm text-slate">No categories yet.</p>;
  }

  return (
    <ul className="m-0 flex list-none flex-col overflow-hidden rounded-xl border border-line p-0">
      {categories.map((category) => {
        const child = category.depth > 0;
        const editing = editingId === category.categoryId;

        return (
          <li
            key={category.categoryId}
            className={cn(
              'flex flex-wrap items-center gap-2.5 border-b border-line py-2.5 pr-3.5 last:border-b-0',
              child ? 'bg-surface pl-9' : 'bg-mist pl-3.5',
            )}
          >
            {editing ? (
              <form
                className="flex flex-1 items-center gap-2"
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (isBusy) return;
                  const saved = await onRename(category.categoryId, draftName, category.parentCategoryId);
                  if (saved) {
                    setEditingId((current) => (current === category.categoryId ? null : current));
                  }
                }}
              >
                <Input
                  value={draftName}
                  maxLength={MAX_CATEGORY_NAME_LENGTH}
                  aria-label="Edit category name"
                  onChange={(event) => setDraftName(event.target.value)}
                  className="h-9 flex-1"
                />
                <Button type="submit" size="sm" disabled={isBusy}>
                  Save
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => setEditingId(null)}
                >
                  Cancel
                </Button>
              </form>
            ) : (
              <>
                <span className={cn('flex-1 text-sm', child ? 'font-medium' : 'font-bold')}>{category.name}</span>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      setEditingId(category.categoryId);
                      setDraftName(category.name);
                    }}
                    className="cursor-pointer border-0 bg-transparent text-meta font-semibold text-primary hover:underline"
                  >
                    Rename
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onDelete(category.categoryId)}
                    className="cursor-pointer border-0 bg-transparent text-meta font-semibold text-danger hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </>
            )}
          </li>
        );
      })}
    </ul>
  );
}
