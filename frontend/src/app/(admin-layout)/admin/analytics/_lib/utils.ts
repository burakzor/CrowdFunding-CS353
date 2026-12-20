import { formatCurrencyCents } from '@/lib/format';

export function formatNullablePercent(value: number | null): string {
  return value === null ? '—' : `${value.toFixed(1)}%`;
}

export function formatNullableCurrency(value: number | null): string {
  return value === null ? '—' : formatCurrencyCents(value);
}
