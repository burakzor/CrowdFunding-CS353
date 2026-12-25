'use client';

import { useState, type FormEvent } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';
import { useUpdateAddress } from '@/hooks/useAuth';
import { collectFieldErrors, updateAddressSchema } from '@/lib/auth/schemas';
import { AppError } from '@/lib/http/app-error';

import type { ShippingAddress } from '../_lib/types';

interface AddressFormProps {
  initialAddress: ShippingAddress;
}

/** Default backer shipping address (`PUT /api/me/address`), copied onto shipments when created. */
export default function AddressForm({ initialAddress }: AddressFormProps) {
  const updateAddress = useUpdateAddress();
  const [street, setStreet] = useState(initialAddress.street);
  const [city, setCity] = useState(initialAddress.city);
  const [postalCode, setPostalCode] = useState(initialAddress.postalCode);
  const [country, setCountry] = useState(initialAddress.country);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSaved(false);

    const parsed = updateAddressSchema.safeParse({ street, city, postalCode, country });
    if (!parsed.success) {
      setFieldErrors(collectFieldErrors(parsed.error.issues));
      return;
    }

    setFieldErrors({});
    updateAddress.mutate(parsed.data, {
      onSuccess: () => setSaved(true),
      onError: (error) => {
        if (AppError.is(error)) {
          const nextFields: Record<string, string> = {};
          for (const item of error.fieldErrors) {
            nextFields[item.field] = item.message;
          }
          if (Object.keys(nextFields).length > 0) {
            setFieldErrors(nextFields);
          }
          setFormError(error.userMessage ?? 'Could not save shipping address.');
          return;
        }
        setFormError('Could not reach the server. Please try again.');
      },
    });
  }

  return (
    <Card as="section" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 font-display text-xl font-bold">Default shipping address</h2>
        <p className="m-0 text-sm text-slate">
          Copied onto your shipment when a funded physical reward is prepared for dispatch.
        </p>
      </div>
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5">
        {formError ? (
          <p role="alert" className="m-0 rounded-field bg-danger-tint px-3.5 py-2 text-sm font-medium text-danger">
            {formError}
          </p>
        ) : null}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="address-street">Street address</Label>
          <Input
            id="address-street"
            name="street"
            value={street}
            invalid={Boolean(fieldErrors.street)}
            placeholder="Street and building number"
            onChange={(event) => {
              setStreet(event.target.value);
              setSaved(false);
              if (fieldErrors.street) setFieldErrors((prev) => ({ ...prev, street: '' }));
            }}
          />
          {fieldErrors.street ? <span className="text-meta text-danger">{fieldErrors.street}</span> : null}
        </div>
        <div className="grid gap-3.5 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="address-city">City</Label>
            <Input
              id="address-city"
              name="city"
              value={city}
              invalid={Boolean(fieldErrors.city)}
              placeholder="Ankara"
              onChange={(event) => {
                setCity(event.target.value);
                setSaved(false);
                if (fieldErrors.street || fieldErrors.city) {
                  setFieldErrors((prev) => ({ ...prev, street: '', city: '' }));
                }
              }}
            />
            {fieldErrors.city ? <span className="text-meta text-danger">{fieldErrors.city}</span> : null}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="address-postal">Postal code</Label>
            <Input
              id="address-postal"
              name="postalCode"
              value={postalCode}
              invalid={Boolean(fieldErrors.postalCode)}
              placeholder="06800"
              onChange={(event) => {
                setPostalCode(event.target.value);
                setSaved(false);
                if (fieldErrors.street || fieldErrors.postalCode) {
                  setFieldErrors((prev) => ({ ...prev, street: '', postalCode: '' }));
                }
              }}
            />
            {fieldErrors.postalCode ? <span className="text-meta text-danger">{fieldErrors.postalCode}</span> : null}
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="address-country">Country</Label>
            <Input
              id="address-country"
              name="country"
              value={country}
              invalid={Boolean(fieldErrors.country)}
              placeholder="Turkey"
              onChange={(event) => {
                setCountry(event.target.value);
                setSaved(false);
                if (fieldErrors.street || fieldErrors.country) {
                  setFieldErrors((prev) => ({ ...prev, street: '', country: '' }));
                }
              }}
            />
            {fieldErrors.country ? <span className="text-meta text-danger">{fieldErrors.country}</span> : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {saved ? (
            <span key="saved" role="status" className="text-sm font-medium text-primary">
              Shipping address saved.
            </span>
          ) : (
            <span key="hint" className="text-meta text-slate">
              Provide all four fields, or leave all blank to clear.
            </span>
          )}
          <Button type="submit" size="md" disabled={updateAddress.isPending}>
            {updateAddress.isPending ? 'Saving…' : 'Save address'}
          </Button>
        </div>
      </form>
    </Card>
  );
}
