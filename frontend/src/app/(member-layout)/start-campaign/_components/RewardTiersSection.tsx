'use client';

import { useState, type FormEvent } from 'react';

import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { useRegions } from '@/hooks/useCatalog';
import { collectFieldErrors } from '@/lib/auth/schemas';
import type { TierApiResponse } from '@/lib/campaigns/detail-api';
import { formatCurrency } from '@/lib/format';
import { AppError } from '@/lib/http/app-error';

import {
  useAddCampaignItem,
  useAddCampaignTier,
  useDeleteCampaignItem,
  useDeleteCampaignTier,
} from '../_lib/hooks/useCampaignDraft';
import {
  isDeliveryAfterDeadline,
  rewardItemFormSchema,
  rewardTierFormSchema,
  type DraftItemApiResponse,
} from '../_lib/schemas';
import { isValidIsoDate } from '../_lib/utils';
import FormField from './FormField';
import SectionHeading from './SectionHeading';

interface RewardTiersSectionProps {
  campaignId: number | null;
  campaignDeadline: string;
  items: DraftItemApiResponse[];
  tiers: TierApiResponse[];
  disabled?: boolean;
}

interface ShippingRowDraft {
  id: number;
  regionId: string;
  cost: string;
  estimatedDeliveryDate: string;
}

interface TierItemRowDraft {
  id: number;
  itemId: string;
  quantity: string;
}

function parseNumericInput(value: string): number {
  const trimmed = value.trim();
  return trimmed === '' ? Number.NaN : Number(trimmed);
}

function extractMutationError(error: unknown, fallback: string): string {
  if (!AppError.is(error)) return fallback;
  return error.fieldErrors[0]?.message ?? error.userMessage ?? fallback;
}

function defaultDeliveryDate(): string {
  const date = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

function createInitialShippingRow(id = 1, regionId = ''): ShippingRowDraft {
  return { id, regionId, cost: '10', estimatedDeliveryDate: defaultDeliveryDate() };
}

function createInitialTierItemRow(id = 1, itemId = ''): TierItemRowDraft {
  return { id, itemId, quantity: '1' };
}

/** Step 2: create/delete reward items (physical or digital) and compose reward tiers. */
export default function RewardTiersSection({
  campaignId,
  campaignDeadline,
  items,
  tiers,
  disabled,
}: RewardTiersSectionProps) {
  const { data: regions } = useRegions();
  const regionList = regions ?? [];

  const addItem = useAddCampaignItem(campaignId ?? 0);
  const deleteItem = useDeleteCampaignItem(campaignId ?? 0);
  const addTier = useAddCampaignTier(campaignId ?? 0);
  const deleteTier = useDeleteCampaignTier(campaignId ?? 0);

  // List action error (e.g. 409 when removing an item still referenced by a tier)
  const [actionError, setActionError] = useState<string | null>(null);

  // Item form state
  const [itemOpen, setItemOpen] = useState(false);
  const [itemKind, setItemKind] = useState<'DIGITAL' | 'PHYSICAL'>('DIGITAL');
  const [itemName, setItemName] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemLink, setItemLink] = useState('');
  const [itemWeight, setItemWeight] = useState('0.5');
  const [shippingRows, setShippingRows] = useState<ShippingRowDraft[]>(() => [createInitialShippingRow()]);
  const [nextShippingRowId, setNextShippingRowId] = useState(2);
  const [itemError, setItemError] = useState<string | null>(null);

  // Tier form state
  const [tierOpen, setTierOpen] = useState(false);
  const [tierTitle, setTierTitle] = useState('');
  const [tierDesc, setTierDesc] = useState('');
  const [tierMinAmount, setTierMinAmount] = useState('25');
  const [tierLimit, setTierLimit] = useState('');
  const [tierItemRows, setTierItemRows] = useState<TierItemRowDraft[]>(() => [createInitialTierItemRow()]);
  const [nextTierItemRowId, setNextTierItemRowId] = useState(2);
  const [tierError, setTierError] = useState<string | null>(null);

  if (!campaignId) {
    return (
      <Card as="section" className="flex flex-col gap-3">
        <SectionHeading step={2} title="Reward items & tiers" />
        <p className="m-0 rounded-field bg-mist px-4 py-3 text-sm text-slate">
          Save your campaign draft in Step 1 first to add reward items and reward tiers.
        </p>
      </Card>
    );
  }

  function resolveShippingRegionId(row: ShippingRowDraft): number {
    return Number(row.regionId || regionList[0]?.regionId || 0);
  }

  function resolveTierItemId(row: TierItemRowDraft): number {
    const selected = Number(row.itemId);
    if (row.itemId && items.some((item) => item.itemId === selected)) {
      return selected;
    }
    return items[0]?.itemId ?? 0;
  }

  function handleAddShippingRow() {
    const usedIds = new Set(shippingRows.map(resolveShippingRegionId));
    const nextRegion = regionList.find((region) => !usedIds.has(region.regionId));
    setShippingRows((prev) => [
      ...prev,
      createInitialShippingRow(nextShippingRowId, nextRegion ? String(nextRegion.regionId) : ''),
    ]);
    setNextShippingRowId((id) => id + 1);
    setItemError(null);
  }

  function handleUpdateShippingRow(id: number, patch: Partial<Omit<ShippingRowDraft, 'id'>>) {
    setShippingRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
    setItemError(null);
  }

  function handleRemoveShippingRow(id: number) {
    setShippingRows((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== id) : prev));
    setItemError(null);
  }

  function handleAddTierItemRow() {
    const usedIds = new Set(tierItemRows.map(resolveTierItemId));
    const nextItem = items.find((item) => !usedIds.has(item.itemId));
    setTierItemRows((prev) => [
      ...prev,
      createInitialTierItemRow(nextTierItemRowId, nextItem ? String(nextItem.itemId) : ''),
    ]);
    setNextTierItemRowId((id) => id + 1);
    setTierError(null);
  }

  function handleUpdateTierItemRow(id: number, patch: Partial<Omit<TierItemRowDraft, 'id'>>) {
    setTierItemRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
    setTierError(null);
  }

  function handleRemoveTierItemRow(id: number) {
    setTierItemRows((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== id) : prev));
    setTierError(null);
  }

  function handleDeleteItem(itemId: number) {
    setActionError(null);
    deleteItem.mutate(itemId, {
      onSuccess: () => {
        const deletedId = String(itemId);
        setTierItemRows((prev) => {
          const remaining = prev.filter((row) => row.itemId !== deletedId);
          if (remaining.length > 0) return remaining;
          return [createInitialTierItemRow(nextTierItemRowId)];
        });
        setNextTierItemRowId((id) => id + 1);
        if (items.length <= 1) {
          setTierOpen(false);
        }
      },
      onError: (error) => {
        setActionError(
          AppError.is(error)
            ? error.userMessage ?? 'Could not remove reward item.'
            : 'Could not remove reward item.',
        );
      },
    });
  }

  function handleDeleteTier(tierNo: number) {
    setActionError(null);
    deleteTier.mutate(tierNo, {
      onError: (error) => {
        setActionError(
          AppError.is(error)
            ? error.userMessage ?? 'Could not delete reward tier.'
            : 'Could not delete reward tier.',
        );
      },
    });
  }

  function handleCreateItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setItemError(null);
    setActionError(null);

    if (itemKind === 'PHYSICAL') {
      const resolvedShipping = shippingRows.map((row) => ({
        regionId: resolveShippingRegionId(row),
        cost: parseNumericInput(row.cost),
        estimatedDeliveryDate: row.estimatedDeliveryDate,
      }));
      const uniqueRegions = new Set(resolvedShipping.map((entry) => entry.regionId));
      if (uniqueRegions.size !== resolvedShipping.length) {
        setItemError('Choose a different shipping region for each row.');
        return;
      }

      const parsed = rewardItemFormSchema.safeParse({
        kind: 'PHYSICAL',
        name: itemName,
        description: itemDesc,
        weight: parseNumericInput(itemWeight),
        shipping: resolvedShipping.filter((entry) => entry.regionId > 0),
      });

      if (!parsed.success) {
        const errs = collectFieldErrors(parsed.error.issues);
        setItemError(Object.values(errs)[0] ?? 'Check item fields');
        return;
      }

      if (
        isValidIsoDate(campaignDeadline) &&
        parsed.data.kind === 'PHYSICAL' &&
        parsed.data.shipping.some((entry) => !isDeliveryAfterDeadline(entry.estimatedDeliveryDate, campaignDeadline))
      ) {
        setItemError('Estimated delivery date must be after the campaign deadline');
        return;
      }

      addItem.mutate(parsed.data, {
        onSuccess: () => {
          setItemName('');
          setItemDesc('');
          setItemLink('');
          setShippingRows([createInitialShippingRow(nextShippingRowId)]);
          setNextShippingRowId((id) => id + 1);
          setItemOpen(false);
        },
        onError: (error) => {
          setItemError(extractMutationError(error, 'Could not add item.'));
        },
      });
      return;
    }

    const parsed = rewardItemFormSchema.safeParse({
      kind: 'DIGITAL',
      name: itemName,
      description: itemDesc,
      link: itemLink,
    });

    if (!parsed.success) {
      const errs = collectFieldErrors(parsed.error.issues);
      setItemError(Object.values(errs)[0] ?? 'Check item fields');
      return;
    }

    addItem.mutate(parsed.data, {
      onSuccess: () => {
        setItemName('');
        setItemDesc('');
        setItemLink('');
        setItemOpen(false);
      },
      onError: (error) => {
        setItemError(extractMutationError(error, 'Could not add item.'));
      },
    });
  }

  function handleCreateTier(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTierError(null);
    setActionError(null);

    const resolvedItems = tierItemRows
      .map((row) => ({
        itemId: resolveTierItemId(row),
        quantity: parseNumericInput(row.quantity),
      }))
      .filter((entry) => entry.itemId > 0);

    const uniqueItems = new Set(resolvedItems.map((entry) => entry.itemId));
    if (uniqueItems.size !== resolvedItems.length) {
      setTierError('Select each reward item only once per tier (increase quantity instead).');
      return;
    }

    const parsed = rewardTierFormSchema.safeParse({
      title: tierTitle,
      description: tierDesc,
      minAmount: parseNumericInput(tierMinAmount),
      quantityLimit: tierLimit.trim() === '' ? null : parseNumericInput(tierLimit),
      items: resolvedItems,
    });

    if (!parsed.success) {
      const errs = collectFieldErrors(parsed.error.issues);
      setTierError(Object.values(errs)[0] ?? 'Check reward tier fields');
      return;
    }

    addTier.mutate(parsed.data, {
      onSuccess: () => {
        setTierTitle('');
        setTierDesc('');
        setTierLimit('');
        setTierItemRows([createInitialTierItemRow(nextTierItemRowId)]);
        setNextTierItemRowId((id) => id + 1);
        setTierOpen(false);
      },
      onError: (error) => {
        setTierError(extractMutationError(error, 'Could not add reward tier.'));
      },
    });
  }

  const canAddMoreRegions = regionList.length > shippingRows.length;
  const canAddMoreTierItems = items.length > tierItemRows.length;

  return (
    <Card as="section" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionHeading step={2} title="Reward items & tiers" />
        {!disabled ? (
          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setActionError(null);
                setItemOpen((open) => !open);
              }}
            >
              {itemOpen ? 'Cancel item' : 'Add reward item'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={items.length === 0}
              onClick={() => {
                setActionError(null);
                setTierOpen((open) => !open);
              }}
            >
              {tierOpen ? 'Cancel tier' : 'Add reward tier'}
            </Button>
          </div>
        ) : null}
      </div>

      {!disabled && actionError ? (
        <p role="alert" className="m-0 rounded-field bg-danger-tint px-3.5 py-2 text-sm font-medium text-danger">
          {actionError}
        </p>
      ) : null}

      {/* Reward items list */}
      <div className="flex flex-col gap-2.5">
        <span className="text-sm font-semibold text-ink">Reward items ({items.length})</span>
        {items.length === 0 ? (
          <p className="m-0 rounded-field bg-mist px-3.5 py-2.5 text-sm text-slate">
            Add at least one physical or digital item before creating a reward tier.
          </p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {items.map((item) => {
              const physical = item.weight !== null;
              return (
                <li
                  key={item.itemId}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-mist/60 px-3.5 py-2.5 text-sm"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <strong>{item.name}</strong>
                    <Badge tone={physical ? 'amber' : 'success'}>{physical ? 'Physical' : 'Digital'}</Badge>
                    <span className="text-meta text-slate">
                      {physical ? `${item.weight} kg · ${item.shipping.length} shipping region(s)` : item.link}
                    </span>
                  </div>
                  {!disabled ? (
                    <button
                      type="button"
                      disabled={deleteItem.isPending}
                      onClick={() => handleDeleteItem(item.itemId)}
                      className="cursor-pointer border-0 bg-transparent text-meta font-semibold text-danger hover:underline disabled:opacity-50"
                    >
                      Remove
                    </button>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {itemOpen && !disabled ? (
        <form onSubmit={handleCreateItem} noValidate className="flex flex-col gap-3 rounded-xl border border-line bg-mist p-4">
          <strong className="text-ui">New reward item</strong>
          {itemError ? <p role="alert" className="m-0 text-sm font-medium text-danger">{itemError}</p> : null}
          <div className="grid gap-3 sm:grid-cols-2">
            <FormField id="item-name" label="Item name">
              <Input id="item-name" value={itemName} onChange={(e) => setItemName(e.target.value)} placeholder="e.g. Digital Wallpaper Pack" />
            </FormField>
            <FormField id="item-kind" label="Type">
              <Select
                id="item-kind"
                value={itemKind}
                onChange={(e) => setItemKind(e.target.value as 'DIGITAL' | 'PHYSICAL')}
                className="w-full"
              >
                <option value="DIGITAL">Digital (download link)</option>
                <option value="PHYSICAL">Physical (shipped)</option>
              </Select>
            </FormField>
          </div>
          {itemKind === 'DIGITAL' ? (
            <FormField id="item-link" label="Download URL">
              <Input
                id="item-link"
                type="url"
                value={itemLink}
                onChange={(e) => setItemLink(e.target.value)}
                placeholder="https://example.com/downloads/pack"
              />
            </FormField>
          ) : (
            <div className="flex flex-col gap-3">
              <FormField id="item-weight" label="Weight (kg)" className="sm:max-w-45">
                <Input id="item-weight" type="number" step="0.01" min="0.01" value={itemWeight} onChange={(e) => setItemWeight(e.target.value)} />
              </FormField>
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-ink">Shipping regions</span>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    disabled={!canAddMoreRegions}
                    onClick={handleAddShippingRow}
                  >
                    + Add shipping region
                  </Button>
                </div>
                {shippingRows.map((row, index) => (
                  <div
                    key={row.id}
                    className="grid items-end gap-2.5 rounded-field border border-line bg-surface p-3 sm:grid-cols-12"
                  >
                    <FormField
                      id={`item-region-${row.id}`}
                      label={index === 0 ? 'Shipping region' : 'Region'}
                      className="sm:col-span-4"
                    >
                      <Select
                        id={`item-region-${row.id}`}
                        value={row.regionId || String(regionList[0]?.regionId ?? '')}
                        onChange={(e) => handleUpdateShippingRow(row.id, { regionId: e.target.value })}
                        className="w-full"
                      >
                        {regionList.map((region) => (
                          <option key={region.regionId} value={region.regionId}>
                            {region.name}
                          </option>
                        ))}
                      </Select>
                    </FormField>
                    <FormField id={`item-cost-${row.id}`} label="Shipping cost ($)" className="sm:col-span-3">
                      <Input
                        id={`item-cost-${row.id}`}
                        type="number"
                        step="0.01"
                        min="0"
                        value={row.cost}
                        onChange={(e) => handleUpdateShippingRow(row.id, { cost: e.target.value })}
                      />
                    </FormField>
                    <FormField id={`item-eta-${row.id}`} label="Est. delivery" className="sm:col-span-4">
                      <Input
                        id={`item-eta-${row.id}`}
                        type="date"
                        value={row.estimatedDeliveryDate}
                        onChange={(e) => handleUpdateShippingRow(row.id, { estimatedDeliveryDate: e.target.value })}
                      />
                    </FormField>
                    {shippingRows.length > 1 ? (
                      <button
                        type="button"
                        onClick={() => handleRemoveShippingRow(row.id)}
                        className="h-11 cursor-pointer border-0 bg-transparent px-1 text-meta font-semibold text-danger hover:underline sm:col-span-1"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          )}
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={addItem.isPending}>
              {addItem.isPending ? 'Saving item…' : 'Save item'}
            </Button>
          </div>
        </form>
      ) : null}

      {tierOpen && !disabled ? (
        <form onSubmit={handleCreateTier} noValidate className="flex flex-col gap-3 rounded-xl border border-line bg-mist p-4">
          <strong className="text-ui">New reward tier</strong>
          {tierError ? <p role="alert" className="m-0 text-sm font-medium text-danger">{tierError}</p> : null}
          <div className="grid gap-3 sm:grid-cols-3">
            <FormField id="tier-title" label="Tier title">
              <Input id="tier-title" value={tierTitle} onChange={(e) => setTierTitle(e.target.value)} placeholder="e.g. Early Bird" />
            </FormField>
            <FormField id="tier-min" label="Minimum pledge ($)">
              <Input id="tier-min" type="number" step="0.01" min="1" value={tierMinAmount} onChange={(e) => setTierMinAmount(e.target.value)} />
            </FormField>
            <FormField id="tier-limit" label="Quantity limit" hint="Blank = unlimited">
              <Input id="tier-limit" type="number" min="1" value={tierLimit} onChange={(e) => setTierLimit(e.target.value)} placeholder="Unlimited" />
            </FormField>
          </div>
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-semibold text-ink">Included items</span>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={!canAddMoreTierItems}
                onClick={handleAddTierItemRow}
              >
                + Add another item
              </Button>
            </div>
            {tierItemRows.map((row, index) => (
              <div
                key={row.id}
                className="grid items-end gap-2.5 rounded-field border border-line bg-surface p-3 sm:grid-cols-12"
              >
                <FormField
                  id={`tier-item-${row.id}`}
                  label={index === 0 ? 'Included item' : 'Item'}
                  className="sm:col-span-8"
                >
                  <Select
                    id={`tier-item-${row.id}`}
                    value={String(resolveTierItemId(row) || '')}
                    onChange={(e) => handleUpdateTierItemRow(row.id, { itemId: e.target.value })}
                    className="w-full"
                  >
                    {items.map((item) => (
                      <option key={item.itemId} value={item.itemId}>
                        {item.name}
                      </option>
                    ))}
                  </Select>
                </FormField>
                <FormField id={`tier-qty-${row.id}`} label="Quantity" className="sm:col-span-3">
                  <Input
                    id={`tier-qty-${row.id}`}
                    type="number"
                    min="1"
                    value={row.quantity}
                    onChange={(e) => handleUpdateTierItemRow(row.id, { quantity: e.target.value })}
                  />
                </FormField>
                {tierItemRows.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => handleRemoveTierItemRow(row.id)}
                    className="h-11 cursor-pointer border-0 bg-transparent px-1 text-meta font-semibold text-danger hover:underline sm:col-span-1"
                  >
                    Remove
                  </button>
                ) : null}
              </div>
            ))}
          </div>
          <FormField id="tier-desc" label="Description (optional)">
            <Input id="tier-desc" value={tierDesc} onChange={(e) => setTierDesc(e.target.value)} placeholder="Short summary of this reward" />
          </FormField>
          <div className="flex justify-end">
            <Button type="submit" size="sm" disabled={addTier.isPending}>
              {addTier.isPending ? 'Saving tier…' : 'Save tier'}
            </Button>
          </div>
        </form>
      ) : null}

      {/* Saved reward tiers */}
      <div className="flex flex-col gap-2.5">
        <span className="text-sm font-semibold text-ink">Reward tiers ({tiers.length})</span>
        {tiers.length === 0 ? (
          <p className="m-0 rounded-field bg-mist px-3.5 py-2.5 text-sm text-slate">
            No reward tiers added yet. At least one deliverable reward tier is required before submitting.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {tiers.map((tier) => (
              <article key={tier.tierNo} className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="font-display text-base">{`Tier ${tier.tierNo} · ${tier.title}`}</strong>
                    <Badge tone="success">{`Min ${formatCurrency(tier.minAmount)}`}</Badge>
                    <Badge tone="neutral">
                      {tier.quantityLimit === null ? 'Unlimited' : `Limit ${tier.quantityLimit}`}
                    </Badge>
                  </div>
                  {!disabled ? (
                    <button
                      type="button"
                      disabled={deleteTier.isPending}
                      onClick={() => handleDeleteTier(tier.tierNo)}
                      className="cursor-pointer border-0 bg-transparent text-meta font-semibold text-danger hover:underline disabled:opacity-50"
                    >
                      Delete tier
                    </button>
                  ) : null}
                </div>
                {tier.description ? <p className="m-0 text-sm text-body">{tier.description}</p> : null}
                <ul className="m-0 flex list-none flex-wrap gap-2 p-0 text-meta text-slate">
                  {tier.items.map((item) => (
                    <li key={item.itemId} className="rounded-md bg-mist px-2 py-1">
                      {`${item.quantity}× ${item.name} (${item.itemType.toLowerCase()})`}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        )}
      </div>
    </Card>
  );
}
