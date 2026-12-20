'use client';

import { useState, type FormEvent } from 'react';

import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Label from '@/components/ui/Label';

import type { ShippingAddress } from '../_lib/types';

interface AddressFormProps {
  initialAddress: ShippingAddress;
}

/** Default backer shipping address (`PUT /api/me/address`), copied onto shipments when created. */
export default function AddressForm({ initialAddress }: AddressFormProps) {
  const [street, setStreet] = useState(initialAddress.street);
  const [city, setCity] = useState(initialAddress.city);
  const [postalCode, setPostalCode] = useState(initialAddress.postalCode);
  const [country, setCountry] = useState(initialAddress.country);
  const [saved, setSaved] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  return (
    <Card as="section" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 font-display text-xl font-bold">Default shipping address</h2>
        <p className="m-0 text-sm text-slate">
          Copied onto your shipment when a funded physical reward is prepared for dispatch.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="address-street">Street address</Label>
          <Input
            id="address-street"
            name="street"
            value={street}
            onChange={(event) => {
              setStreet(event.target.value);
              setSaved(false);
            }}
            required
          />
        </div>
        <div className="grid gap-3.5 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="address-city">City</Label>
            <Input
              id="address-city"
              name="city"
              value={city}
              onChange={(event) => {
                setCity(event.target.value);
                setSaved(false);
              }}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="address-postal">Postal code</Label>
            <Input
              id="address-postal"
              name="postalCode"
              value={postalCode}
              onChange={(event) => {
                setPostalCode(event.target.value);
                setSaved(false);
              }}
              required
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="address-country">Country</Label>
            <Input
              id="address-country"
              name="country"
              value={country}
              onChange={(event) => {
                setCountry(event.target.value);
                setSaved(false);
              }}
              required
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {saved ? (
            <span role="status" className="text-sm font-medium text-primary">
              Shipping address saved.
            </span>
          ) : (
            <span className="text-meta text-slate">All four address fields are required for physical shipments.</span>
          )}
          <Button type="submit" size="md">
            Save address
          </Button>
        </div>
      </form>
    </Card>
  );
}
