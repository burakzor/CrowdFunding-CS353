Frontend Errors And How Are We Handling

To start, our backend responses always follow the same structure, defined as follows:
TypeScript

// interfaces/request.d.ts
export interface BackendResponse<T> {
  timestamp: string;
  status_code: number;
  success: boolean;
  data: T | null;
  error: string | null;
  message: string | null; // primary human-readable detail
}

1. Next.js Error Boundaries (App Router)
How

    Add a global app/error.tsx and route-level error.tsx files for feature groups.

    Add app/not-found.tsx; call notFound() for intentional 404s.

    In error.tsx, show a user-friendly message and a reset() action to retry.

    Capture once with Sentry inside the boundary (on mount) to avoid duplicates.

TypeScript

// app/(feature)/error.tsx - capture once on mount
'use client'
import React from 'react'
import * as Sentry from '@sentry/nextjs'

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  React.useEffect(() => {
    Sentry.captureException(error, { tags: { boundary: 'feature' } })
    // capturing on mount avoids duplicates; boundary remounts on new errors
  }, [])

  return (
    <div>
      <p>Bir hata oluştu.</p>
      <button onClick={reset}>Tekrar Dene</button>
    </div>
  );
}

Why

    Localizes failures to the nearest segment, protects the rest of the app, and gives a clean retry path.

Anti-patterns

    Throwing non-Error values, heavy network logic inside error.tsx, or double-reporting to Sentry.

File Structure

    app/error.tsx, app/(group)/feature/error.tsx, app/not-found.tsx.

2. Next.js Specific Errors & SSG Policy
How

    Use notFound() for true 404s. Use redirect() only when server-side state is reliable.

    We will prevent the builds during SSR/SSG build time errors.

    Many of our SSG/SSR pages depend on critical API data. For these, we prefer failing the SSG build when required data is missing/invalid.

    While catching errors on requests we must stick with one method which is our custom class named: AppError.

    The basicFetch function will do everything for us with no extra config for error handling; you will only be providing the endpoint and request init if needed.

TypeScript

// lib/mutators/basicFetch.ts
import { AppError } from '@/lib/utils';
import type { BackendResponse } from '@/interfaces/request.d.ts';

export async function basicFetch<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(url, { ...(options || {}) });

  // HTTP error (body may or may not be JSON)
  if (!res.ok) {
    let parsed: BackendResponse<unknown> | null = null;
    try {
      parsed = (await res.json()) as BackendResponse<unknown>;
    } catch {
      /* non-JSON body, ignore */
    }
    throw AppError.http(res.status, url, parsed);
  }

  let body: BackendResponse<T>;
  try {
    body = (await res.json()) as BackendResponse<T>;
  } catch {
    throw AppError.backend(url, {
      timestamp: new Date().toISOString(),
      status_code: res.status,
      success: false,
      data: null,
      error: 'INVALID_JSON',
      message: 'Geçersiz JSON yanıtı',
    });
  }

  // Validate envelope minimally
  if (!body || !body.success) {
    throw AppError.backend(url, body);
  }

  // Critical data missing
  if (body.data == null) {
    throw AppError.critical(body, url);
  }

  return body.data as T;
}

TypeScript

// lib/app-error.ts
export type ErrorKind = 'HTTP' | 'BACKEND' | 'CRITICAL_DATA';

const PREFIX: Record<ErrorKind, string> = {
  HTTP: 'Bir HTTP hatası oluştu',
  BACKEND: 'Bir backend hatası oluştu',
  CRITICAL_DATA: 'Kritik bir veri hatası oluştu',
};

export class AppError<T = unknown> extends Error {
  readonly name = 'AppError';

  constructor(
    public readonly kind: ErrorKind,
    public readonly response?: BackendResponse<T> | null,
    public readonly endpoint?: string,
    public readonly status?: number // HTTP status or backend status_code
  ) {
    const detail =
      response?.message ??
      (typeof response?.error !== 'undefined' ? response.error : undefined) ??
      'Bilinmeyen hata';

    const parts: string[] = [`${PREFIX[kind]}: ${detail}`];
    if (typeof status === 'number') parts.push(`durum=${status}`);
    if (endpoint) parts.push(`url=${endpoint}`);

    super(parts.join(' | '));
  }

  static http<T = unknown>(
    status: number,
    endpoint: string,
    response?: BackendResponse<T> | null
  ) {
    return new AppError<T>('HTTP', response, endpoint, status);
  }

  static backend<T = unknown>(endpoint: string, response: BackendResponse<T>) {
    return new AppError<T>('BACKEND', response, endpoint, response.status_code);
  }

  static critical<T = unknown>(response: BackendResponse<T>, endpoint: string) {
    return new AppError<T>('CRITICAL_DATA', response, endpoint, response.status_code);
  }
}

Why

    We do not want to publish incomplete or incorrect pages when the page content is sourced from essential backend data.

Anti-patterns

    Silent fallbacks on critical pages, or redirect() decisions.

3. Client-Side Error Handling (Axios) - Examples

Backend status codes: 200, 201, 400, 401, 403, 404, 405, 409, 415, 429, 500, 502. Client uses component-based UI for most failures and global toast only where data message is specified.
1. 200/201 - Success with optional message
TypeScript

apiClient.interceptors.response.use((response: BackendResponse) => {
  const res = response.data
  if (res?.success && res?.message) {
    notification.success({ message: 'Başarılı', description: res.message })
  }
  return response
})

2. 400/415 - Validation or unsupported media component UI
TypeScript

if (status === 400 || status === 415) {
  return Promise.reject(error) // component shows inline errors from normalized payload
}

3. 401 - Logout user
TypeScript

if (status === 401) {
  localStorage.removeItem('token')
  localStorage.removeItem('infoConsentAllowed')
}

4. 404 - Not found component UI
TypeScript

if (status === 404) {
  return Promise.reject(error)
}

5. 409 - Conflict - component UI
TypeScript

if (status === 409) {
  return Promise.reject(error)
}

6. 429 - Throttled - honour Retry-After, reads only, one attempt
TypeScript

if (status === 429) {
  const method = (config.method ?? 'get').toLowerCase()
  const waitMs = parseRetryAfterMs(error.response.headers)
  const attemptNo = config._attemptNo ?? 0

  const retryable =
    (method === 'get' || method === 'head') &&
    waitMs !== null &&
    waitMs <= 5_000 &&
    attemptNo < 1

  if (retryable) {
    config._attemptNo = attemptNo + 1
    await new Promise(r => setTimeout(r, waitMs + Math.random() * 250))
    return apiClient(config)
  }
}

Bu dört kapının her biri ayrı bir iş yapıyor:

- **Sadece okuma.** Deny-list değil allow-list, çünkü e-posta gönderen her uç
  nokta bir POST ve tekrarlanırsa backend doğrulama e-postasını yeniden
  yolluyor.
- **`Retry-After` zorunlu.** Pencereyi sunucu biliyor. Eskiden tahmin edilen
  Fibonacci programı (toplam 12-18 sn) aştığı limitlerin pencerelerinden
  (60 sn / 10 dk / 1 saat) hep kısaydı, yani döngü hiçbir zaman başarılı
  olamıyordu — sadece gecikme üretiyordu. Header'ın yokluğu ayrıca uygulama
  seviyesindeki kilitlenmeleri (çok fazla yanlış OTP gibi) otomatik dışarıda
  bırakıyor; onlar limiter'dan geçmediği için o header'ı taşımıyorlar.
- **Kısa beklemeler.** Uzun bir `Retry-After` "sonra gel" demektir, "bekle"
  değil.
- **Tek deneme.** Limiter reddettiği her isteği de sayıyor, yani yeniden
  denemek zaten tükenmiş bütçeyi harcıyor.

`lib/providers.tsx` de 4xx'i tekrar denemiyor; aksi halde sorgu ve interceptor
çarpılıp tek bir kısıtlanmış istek 12 HTTP isteğine dönüşüyordu.

7. 500 - Server error component UI
TypeScript

if (status === 500) {
  return Promise.reject(error)
}

8. 502 - Bad gateway - popup for functional pages; no-op for static pages
TypeScript

const pageType = (config?.pageType as 'functional' | 'static' | undefined)
if (status === 502) {
  if (pageType === 'functional') {
    notification.error({ message: 'Sunucu Hatası (502)', description: 'Lütfen daha sonra tekrar deneyin.' })
  }
}

Always reject in error path
TypeScript

return Promise.reject(error) // never resolve non-2xx; let UI or boundary handle

4. Server-Side Handling (SSR fetch to Backend)
How

    SSR pages fetch backend directly (no client bearer in SSR).

    Map status codes according to our policy:

        200/201 → render normally; if message exists, surface inline on the page.

        400/415/403/405/404/409/429 → component-based handling: return props carrying { error: { code, message } } and render an inline block; do not throw.

        401 → prepare logout semantics on the client (pass a flag in props or render a sign-out CTA). Do not set 401 on the SSR page response.

        500/502 → throw to trigger error.tsx. Prefer a custom HttpStatusError so the boundary can show a GitHub-like page; we tag 502 in the error to customize the copy.

TypeScript

// app/(feature)/page.tsx
// Example: SSR data loader (We will be generating our ssr/ssg functions using openapi and error handlings will be pre-handled there)
import getCreditCard from '@/generatedApi/creditCard'

export default async function Page() {
  const result = await getCreditCard()
  return <OffersList data={result.data} note={result.message} />
}

Why

    SSR follows our matrix: component handles most statuses; only 500/502 surface as full error pages.

Anti-patterns

    Using notFound() for SSR 404s when we want component-based handling.

    Returning partial shapes; always include { error: { code, message } } to UI for non-throwing statuses.

5. Hook-level Error Handlers (To be generated later)
Plan

    When we choose the data library, centralize client-side handling via a single onError:

        React Query: provide QueryClient default onError and allow per-hook override.

        SWR: provide SWRConfig onError and allow per-hook override.

Shape
TypeScript

// error-handlers/onError.ts
import { AppApiError } from '@/lib/http/types'

export function onError() {
  return ({ status_code, message }) => {
    switch (status_code) {
      case 401:
        localStorage.removeItem('token')
        localStorage.removeItem('infoConsentAllowed')
        if (message) notification.error({ message })
        break
      default:
        if (message) notification.error({ message })
        break
    }
  }
}

Usage (later)
TypeScript

// React Query (if chosen)
const qc = new QueryClient({ defaultOptions: { queries: { onError } } })

// SWR (if chosen)
<SWRConfig value={{ onError }}>{children}</SWRConfig>

Why

    Keeps the interceptor minimal and pushes UX differences into a single hook-level handler we can generate from OpenAPI metadata per operation if needed.

6. Route Handlers (app/api/*)
How

    Return the unified BackendResponse using helpers (ok(data), fail(message, status, details)). Those helpers will be created according to our BackendResponse.

    Capture exceptions with Sentry and respond with fail(...) using the appropriate HTTP status.

7. Sentry (App Router ON, Pages Router OFF)
How

    Enable Sentry for App Router; disable for legacy Pages Router during refactor to avoid noise.

    In the Sentry client filter, drop events whose stack traces originate from /pages/*; also can drop known noise (e.g., canceled requests). Keep PII off; attach minimal user context only when available and allowed.

    Use tags like platform:web, boundary:, api:* for triage.

Why

    Focus on code we maintain now; avoid alert fatigue.

8. Quick Checklist

    [ ] App Router boundaries in place (app/error.tsx, route-level error.tsx, app/not-found.tsx).

    [ ] TanStack Query + SWR both using onError; minimal global config; small, retryable-aware retries.

    [ ] OpenAPI codegen wired to a custom fetcher for React Query or SWR.

    [ ] Route Handlers use ok/fail; Server Actions capture + throw.

    [ ] Sentry ON (App Router), OFF (Pages Router) with drop filters and no PII.
