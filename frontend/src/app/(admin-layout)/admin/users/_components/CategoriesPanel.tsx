'use client';

import { type FormEvent, useState } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import Select from '@/components/ui/Select';
import { cn } from '@/lib/cn';

import { CATEGORY_HINT, DUPLICATE_CATEGORY_ERROR } from '../_lib/constants';
import type { Category } from '../_lib/types';
import { isDuplicateCategory } from '../_lib/utils';
import CategoryTree from './CategoryTree';

interface CategoriesPanelProps {
  categories: Category[];
}

/** Category tree plus the add-category form (names must be unique). */
export default function CategoriesPanel({ categories }: CategoriesPanelProps) {
  const [added, setAdded] = useState<Category[]>([]);
  const [name, setName] = useState('');
  const [parent, setParent] = useState('');

  const all = [...categories, ...added];
  const duplicate = isDuplicateCategory(all, name);
  const topLevel = all.filter((c) => c.parent === null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!name.trim() || duplicate) return;
    setAdded((prev) => [...prev, { name: name.trim(), parent: parent || null, campaigns: 0 }]);
    setName('');
  }

  return (
    <Card as="section" className="flex min-w-0 grow basis-130 flex-col gap-3.5">
      <div className="flex items-baseline justify-between gap-2.5">
        <h2 className="m-0 font-display text-xl font-bold">Categories</h2>
        <span className="text-meta text-slate">{`${all.length} categories`}</span>
      </div>
      <CategoryTree categories={all} />
      <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-2.5">
        <div className="flex min-w-0 grow basis-40 flex-col gap-1.5">
          <Label htmlFor="category-name">New category</Label>
          <Input
            id="category-name"
            value={name}
            invalid={duplicate}
            aria-describedby="category-hint"
            placeholder="e.g. Board games"
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="flex min-w-0 grow basis-40 flex-col gap-1.5">
          <Label htmlFor="category-parent">Parent</Label>
          <Select id="category-parent" value={parent} className="w-full" onChange={(event) => setParent(event.target.value)}>
            <option value="">None (top level)</option>
            {topLevel.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </Select>
        </div>
        <Button type="submit" variant="secondary" className="flex-none">
          Add
        </Button>
      </form>
      <span id="category-hint" aria-live="polite" className={cn('text-meta', duplicate ? 'text-danger' : 'text-slate')}>
        {duplicate ? DUPLICATE_CATEGORY_ERROR : CATEGORY_HINT}
      </span>
    </Card>
  );
}
