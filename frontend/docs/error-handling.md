# Frontend Error Handling

> **Scope:** How the frontend talks to the backend, and how failures become UI.
> Read this before writing any data fetching, error boundary, route handler, or
> server action.
>
> **Status:** none of the HTTP layer exists yet. The files below are the agreed
> design. When you need one, **create it exactly at the given path** following this
> doc instead of inventing an alternative. Sentry, Axios, and React Query/SWR are
> **not installed** — don't add them without asking.
>
> | File | Contents |
> | --- | --- |
> | `src/lib/http/parse-response.ts` | `unwrap()`, `readErrorMessage()` — the **only** code that knows the backend's response shape |
> | `src/lib/http/app-error.ts` | `AppError` class |
> | `src/lib/http/basic-fetch.ts` | `basicFetch<T>()` — the only way to call the backend |
> | `src/lib/http/to-result.ts` | `toResult()` — turns non-fatal errors into inline-renderable data |

## 1. Backend response shape

The response format is owned by the backend and is **not fixed yet** (it may be a
wrapper object, a plain payload, or differ between success and error). So:

- **Do not assume or hardcode a response shape** anywhere in components, domain
  fetchers, or this doc's helpers.
- All knowledge of the shape lives in `src/lib/http/parse-response.ts`. Write it from
  the real backend contract (Spring DTOs / OpenAPI spec) and change only this file
  if the contract changes:
  - `unwrap<T>(endpoint, status, body): T` — returns the payload from a 2xx body;
    throws `AppError.backend(…)` if the body reports a failure and
    `AppError.critical(…)` if required data is missing.
  - `readErrorMessage(body): string | undefined` — extracts the user-facing message
    from an error body, if the backend sends one.

## 2. Server-side data fetching: `basicFetch` + `AppError`

- All backend calls go through `basicFetch`. Callers pass only the URL and an
  optional `RequestInit`; error handling is built in.
- `basicFetch` throws an `AppError` for every failure. **Never throw raw strings or
  plain objects**, and never create a second error class for HTTP failures.
- Critical page data that is missing or invalid **throws**. During prerendering this
  fails the build, which is intended: we never publish an incomplete page.

```ts
// src/lib/http/basic-fetch.ts
import { AppError } from '@/lib/http/app-error';
import { readErrorMessage, unwrap } from '@/lib/http/parse-response';

export async function basicFetch<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, options);
  if (res.status === 204) return undefined as T;

  let body: unknown = null;
  try {
    body = await res.json();
  } catch {
    if (res.ok) throw AppError.backend(url, res.status, null, 'Invalid JSON response');
    // non-JSON error body: keep body = null
  }

  if (!res.ok) throw AppError.http(url, res.status, body, readErrorMessage(body));

  return unwrap<T>(url, res.status, body);
}
```

```ts
// src/lib/http/app-error.ts

// HTTP:          non-2xx response
// BACKEND:       2xx, but the body reports a failure or can't be read
// CRITICAL_DATA: success, but data the caller requires is missing
export type ErrorKind = 'HTTP' | 'BACKEND' | 'CRITICAL_DATA';

const PREFIX: Record<ErrorKind, string> = {
  HTTP: 'HTTP error',
  BACKEND: 'Backend error',
  CRITICAL_DATA: 'Critical data error',
};

export class AppError extends Error {
  override readonly name = 'AppError';

  constructor(
    public readonly kind: ErrorKind,
    public readonly endpoint: string,
    public readonly status: number,
    public readonly body: unknown = null, // raw response body, shape unknown here
    public readonly userMessage?: string, // from readErrorMessage(), if any
  ) {
    super(`${PREFIX[kind]}: ${userMessage ?? 'Unknown error'} | status=${status} | url=${endpoint}`);
  }

  static is(e: unknown): e is AppError {
    return e instanceof AppError;
  }

  static http(endpoint: string, status: number, body?: unknown, userMessage?: string) {
    return new AppError('HTTP', endpoint, status, body, userMessage);
  }

  static backend(endpoint: string, status: number, body?: unknown, userMessage?: string) {
    return new AppError('BACKEND', endpoint, status, body, userMessage);
  }

  static critical(endpoint: string, status: number, body?: unknown, userMessage?: string) {
    return new AppError('CRITICAL_DATA', endpoint, status, body, userMessage);
  }
}
```

Domain fetchers wrap `basicFetch` and live in the domain's `_lib/api.ts`
(later replaced by generated clients, see coding-rules R-9.1):

```ts
// src/app/(browse-layout)/campaigns/_lib/api.ts
import { basicFetch } from '@/lib/http/basic-fetch';
import type { Campaign } from './types';

// Base-URL env var name is TBD; keep it in one place (src/constants) once decided.
const API_URL = process.env.API_URL;

export function getCampaign(id: string) {
  return basicFetch<Campaign>(`${API_URL}/campaigns/${id}`);
}
```

## 3. Status-code policy

Backend status codes: 200, 201, 400, 401, 403, 404, 405, 409, 415, 429, 500, 502.
Most failures are shown **inside the component** that needed the data; only
500/502 become full error pages.

| Status | Server Component | Client |
| --- | --- | --- |
| 200 / 201 | Render. If the response carries a user-facing message, show it inline. | Show a success toast **only** if the response carries a user-facing message. |
| 400 / 415 | Inline error block. | Reject; the form shows inline validation errors. |
| 401 | Don't throw. Render a sign-in CTA / pass a "signed out" flag to the client. | Clear the client session (auth mechanism TBD), then reject. |
| 403 / 405 / 409 | Inline error block. | Reject; component shows it. |
| 404 | Missing **route resource** (e.g. `/campaigns/[id]` with unknown id) → `notFound()`. Missing **section data** → inline block. | Reject; component shows it. |
| 429 | Inline error block. | Retry per §3.1, otherwise reject. |
| 500 | Throw → nearest `error.tsx`. | Reject; component shows it. |
| 502 | Throw → nearest `error.tsx` (tagged `502` for custom copy). | Functional pages: error toast. Static pages: nothing. |

Always **reject/throw** on non-2xx. Never resolve a failed request as if it
succeeded, and never silently fall back to placeholder data on critical pages.

### 3.1 Client 429 retry rule

Retry **only** when all of these hold, and only once:

```ts
const retryable =
  (method === 'get' || method === 'head') && // reads only
  waitMs !== null &&                          // Retry-After header present
  waitMs <= 5_000 &&                          // short waits only
  attemptNo < 1;                              // single attempt

if (retryable) {
  await new Promise((r) => setTimeout(r, waitMs + Math.random() * 250));
  return retry(request, { attemptNo: attemptNo + 1 });
}
```

Why each gate exists:

- **Reads only (allow-list).** Non-idempotent requests such as a POST that sends an
  email would run twice.
- **`Retry-After` required.** Only the server knows the limit window. Guessed backoff
  schedules are shorter than real limiter windows, so they just add latency.
  Requiring the header also skips app-level lockouts (e.g. too many wrong codes),
  which don't send it.
- **Short waits only.** A long `Retry-After` means "come back later", not "wait".
- **One attempt.** The limiter also counts rejected requests, so extra retries burn
  the remaining budget.

The client data library must **not** retry 4xx responses on top of this, or one
throttled request turns into many.

### 3.2 Inline handling in Server Components

Use `toResult` for data a section can live without. It returns inline-renderable
errors for 4xx and rethrows 5xx so the boundary still catches them.

```ts
// src/lib/http/to-result.ts
import { AppError } from '@/lib/http/app-error';
export type Result<T> =
  | { data: T; error: null }
  | { data: null; error: { code: number; message: string } };

export async function toResult<T>(promise: Promise<T>): Promise<Result<T>> {
  try {
    return { data: await promise, error: null };
  } catch (e) {
    if (AppError.is(e) && e.status < 500) {
      return {
        data: null,
        error: { code: e.status, message: e.userMessage ?? 'Something went wrong' },
      };
    }
    throw e;
  }
}
```

```tsx
// Section data: inline
export default async function CampaignUpdates({ id }: { id: string }) {
  const { data, error } = await toResult(getCampaignUpdates(id));
  if (error) return <InlineError code={error.code} message={error.message} />;
  return <UpdateList updates={data} />;
}

// Route resource: notFound() on 404, everything else propagates
import { notFound } from 'next/navigation';

export default async function CampaignPage({ params }: PageProps<'/campaigns/[id]'>) {
  const { id } = await params;
  const campaign = await getCampaign(id).catch((e) => {
    if (AppError.is(e) && e.status === 404) notFound();
    throw e;
  });
  …
}
```

Always pass `{ code, message }` to the UI for non-throwing statuses — never partial shapes.

## 4. Error boundaries (App Router)

- Required files: `src/app/error.tsx` (global), `src/app/not-found.tsx`, and an
  `error.tsx` in each layout layer / feature group that should fail independently.
- `error.tsx` shows a friendly message and a retry button; keep it free of network logic.
- In production, errors thrown in Server Components reach `error.tsx` with a
  generic message and a `digest`. Don't render `error.message` to users.
- Report each error **once** (in the boundary's effect), not also in the component that threw.
- Check `node_modules/next/dist/docs/` for the current `error.tsx` props in Next.js 16.

```tsx
// src/app/(browse-layout)/error.tsx
'use client';

import { useEffect } from 'react';

// Next.js 16 passes `error: unknown` and `retry` (not `reset`); see
// node_modules/next/dist/docs/app/api-reference/file-conventions/error.md
export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    // report once per error (Sentry when installed, see §7)
    console.error(error);
  }, [error]);

  return (
    <div role="alert">
      <p>Something went wrong.</p>
      <button type="button" onClick={() => retry()}>Try again</button>
    </div>
  );
}
```

❌ Throwing non-`Error` values · ❌ network calls inside `error.tsx` · ❌ reporting
the same error twice · ❌ `redirect()` as an error-handling fallback (use it only
when server-side state is reliable).

## 5. Hook-level error handler (planned)

Once the client data library is chosen (coding-rules R-9.2), client-side error UX is
centralized in one `onError` provided at the root and overridable per hook. Keep the
fetch adapter minimal; UX differences live here.

```ts
// src/lib/http/on-error.ts
import type { AppError } from '@/lib/http/app-error';

export function onError(error: AppError) {
  if (error.status === 401) {
    // clear client session (auth mechanism TBD)
  }
  const message = error.userMessage;
  if (message) {
    // show error toast with `message` (toast library TBD)
  }
}
```

## 6. Route handlers (`src/app/**/route.ts`) and server actions

The Spring backend is the API, so route handlers should be rare (e.g. a thin BFF
endpoint). When you write one:

- Respond in the same shape the backend uses, so clients parse both the same way.
  Build responses with helpers `ok(…)` and `fail(…)` in
  `src/lib/http/route-response.ts`, written next to `parse-response.ts`.
- Catch exceptions, report them, and respond with `fail(…)` and the right status.

Server actions report the error and then throw (or return `{ error: { code, message } }`
for expected validation failures) — they never swallow errors.

## 7. Error reporting (Sentry — planned)

When Sentry is added:

- Configure it in `src/services/`.
- Never send PII; attach minimal user context only when available and allowed.
- Tag events: `platform:web`, `boundary:<name>`, `api:<endpoint>`.
- Drop known noise (e.g. aborted requests).

## 8. Checklist

- [ ] Backend calls go through `basicFetch`; failures are `AppError`s
- [ ] Nothing outside `parse-response.ts` assumes the backend response shape
- [ ] Critical page data throws; section data uses `toResult` + inline UI
- [ ] Route-resource 404 → `notFound()`; section 404 → inline
- [ ] `app/error.tsx`, `app/not-found.tsx`, and per-group `error.tsx` exist
- [ ] Each error is reported exactly once; no PII
- [ ] Client retries follow §3.1 only; no 4xx retries in the data library
