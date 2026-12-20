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
import { rewardItemFormSchema, rewardTierFormSchema, type DraftItemApiResponse } from '../_lib/schemas';
import FormField from './FormField';
import SectionHeading from './SectionHeading';

interface RewardTiersSectionProps {
  campaignId: number | null;
  items: DraftItemApiResponse[];
  tiers: TierApiResponse[];
  disabled?: boolean;
}

function defaultDeliveryDate(): string {
  const date = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000);
  return date.toISOString().slice(0, 10);
}

/** Step 2: create/delete reward items (physical or digital) and compose reward tiers. */
export default function RewardTiersSection({ campaignId, items, tiers, disabled }: RewardTiersSectionProps) {
  const { data: regions } = useRegions();
  const regionList = regions ?? [];

  const addItem = useAddCampaignItem(campaignId ?? 0);
  const deleteItem = useDeleteCampaignItem(campaignId ?? 0);
  const addTier = useAddCampaignTier(campaignId ?? 0);
  const deleteTier = useDeleteCampaignTier(campaignId ?? 0);

  // Item form state
  const [itemOpen, setItemOpen] = useState(false);
  const [itemKind, setItemKind] = useState<'DIGITAL' | 'PHYSICAL'>('DIGITAL');
  const [itemName, setItemName] = useState('');
  const [itemDesc, setItemDesc] = useState('');
  const [itemLink, setItemLink] = useState('');
  const [itemWeight, setItemWeight] = useState('0.5');
  const [shipRegionId, setShipRegionId] = useState('');
  const [shipCost, setShipCost] = useState('10');
  const [shipDate, setShipDate] = useState(defaultDeliveryDate);
  const [itemError, setItemError] = useState<string | null>(null);

  // Tier form state
  const [tierOpen, setTierOpen] = useState(false);
  const [tierTitle, setTierTitle] = useState('');
  const [tierDesc, setTierDesc] = useState('');
  const [tierMinAmount, setTierMinAmount] = useState('25');
  const [tierLimit, setTierLimit] = useState('');
  const [tierItemId, setTierItemId] = useState('');
  const [tierItemQty, setTierItemQty] = useState('1');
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

  function handleCreateItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setItemError(null);

    const activeRegionId = Number(shipRegionId || regionList[0]?.regionId || 0);
    const parsed = rewardItemFormSchema.safeParse(
      itemKind === 'PHYSICAL'
        ? {
            kind: 'PHYSICAL',
            name: itemName,
            description: itemDesc,
            weight: Number(itemWeight),
            shipping: activeRegionId
              ? [{ regionId: activeRegionId, cost: Number(shipCost), estimatedDeliveryDate: shipDate }]
              : [],
          }
        : {
            kind: 'DIGITAL',
            name: itemName,
            description: itemDesc,
            link: itemLink,
          },
    );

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
        setItemError(AppError.is(error) ? error.userMessage ?? 'Could not add item.' : 'Could not add item.');
      },
    });
  }

  function handleCreateTier(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setTierError(null);

    const chosenItemId = Number(tierItemId || items[0]?.itemId || 0);
    const parsed = rewardTierFormSchema.safeParse({
      title: tierTitle,
      description: tierDesc,
      minAmount: Number(tierMinAmount),
      quantityLimit: tierLimit.trim() ? Number(tierLimit) : null,
      items: chosenItemId ? [{ itemId: chosenItemId, quantity: Number(tierItemQty) }] : [],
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
        setTierOpen(false);
      },
      onError: (error) => {
        setTierError(AppError.is(error) ? error.userMessage ?? 'Could not add reward tier.' : 'Could not add reward tier.');
      },
    });
  }

  return (
    <Card as="section" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SectionHeading step={2} title="Reward items & tiers" />
        {!disabled ? (
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => setItemOpen((open) => !open)}>
              {itemOpen ? 'Cancel item' : 'Add reward item'}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={items.length === 0}
              onClick={() => setTierOpen((open) => !open)}
            >
              {tierOpen ? 'Cancel tier' : 'Add reward tier'}
            </Button>
          </div>
        ) : null}
      </div>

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
                      onClick={() => deleteItem.mutate(item.itemId)}
                      className="cursor-pointer border-0 bg-transparent text-meta font-semibold text-danger hover:underline"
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
            <div className="grid gap-3 sm:grid-cols-4">
              <FormField id="item-weight" label="Weight (kg)">
                <Input id="item-weight" type="number" step="0.01" min="0.01" value={itemWeight} onChange={(e) => setItemWeight(e.target.value)} />
              </FormField>
              <FormField id="item-region" label="Shipping region">
                <Select
                  id="item-region"
                  value={shipRegionId || String(regionList[0]?.regionId ?? '')}
                  onChange={(e) => setShipRegionId(e.target.value)}
                  className="w-full"
                >
                  {regionList.map((region) => (
                    <option key={region.regionId} value={region.regionId}>
                      {region.name}
                    </option>
                  ))}
                </Select>
              </FormField>
              <FormField id="item-cost" label="Shipping cost ($)">
                <Input id="item-cost" type="number" step="0.01" min="0" value={shipCost} onChange={(e) => setShipCost(e.target.value)} />
              </FormField>
              <FormField id="item-eta" label="Est. delivery">
                <Input id="item-eta" type="date" value={shipDate} onChange={(e) => setShipDate(e.target.value)} />
              </FormField>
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
          <div className="grid gap-3 sm:grid-cols-3">
            <FormField id="tier-item" label="Included item" className="sm:col-span-2">
              <Select
                id="tier-item"
                value={tierItemId || String(items[0]?.itemId ?? '')}
                onChange={(e) => setTierItemId(e.target.value)}
                className="w-full"
              >
                {items.map((item) => (
                  <option key={item.itemId} value={item.itemId}>
                    {item.name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField id="tier-qty" label="Quantity">
              <Input id="tier-qty" type="number" min="1" value={tierItemQty} onChange={(e) => setTierItemQty(e.target.value)} />
            </FormField>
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
                      onClick={() => deleteTier.mutate(tier.tierNo)}
                      className="cursor-pointer border-0 bg-transparent text-meta font-semibold text-danger hover:underline"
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
