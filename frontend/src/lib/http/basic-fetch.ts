import type { z } from 'zod';

import { AppError } from '@/lib/http/app-error';
import { readErrorPayload, unwrap } from '@/lib/http/parse-response';

const MAX_RETRY_AFTER_MS = 5_000;
const RETRY_JITTER_MS = 250;

export interface BasicFetchOptions<T> extends Omit<RequestInit, 'body'> {
  /** Plain JSON payload; automatically serialized and sets Content-Type: application/json. */
  json?: unknown;
  /** Raw body when not sending JSON. */
  body?: BodyInit | null;
  /** Optional Zod schema used to validate and parse the 2xx response payload. */
  schema?: z.ZodType<T>;
}

function resolveUrl(url: string): string {
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  if (typeof window === 'undefined') {
    const base = process.env.API_BACKEND_URL ?? 'http://localhost:8080';
    return `${base.replace(/\/$/, '')}${url.startsWith('/') ? url : `/${url}`}`;
  }
  return url;
}

function parseRetryAfterMs(header: string | null): number | null {
  if (!header) return null;
  const seconds = Number(header);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return seconds * 1_000;
  }
  const timestamp = Date.parse(header);
  if (!Number.isNaN(timestamp)) {
    return Math.max(0, timestamp - Date.now());
  }
  return null;
}

async function executeFetch<T>(url: string, options: BasicFetchOptions<T> | undefined, attemptNo: number): Promise<T> {
  const { json, schema, headers: rawHeaders, body: rawBody, ...rest } = options ?? {};
  const headers = new Headers(rawHeaders);

  let body: BodyInit | null | undefined = rawBody;
  if (json !== undefined) {
    if (!headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    body = JSON.stringify(json);
  }
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }

  const method = (rest.method ?? 'GET').toLowerCase();
  const resolvedUrl = resolveUrl(url);
  const res = await fetch(resolvedUrl, {
    credentials: 'include',
    ...rest,
    headers,
    body,
  });

  if (res.status === 429) {
    const waitMs = parseRetryAfterMs(res.headers.get('Retry-After'));
    const retryable =
      (method === 'get' || method === 'head') &&
      waitMs !== null &&
      waitMs <= MAX_RETRY_AFTER_MS &&
      attemptNo < 1;

    if (retryable) {
      await new Promise((resolve) => setTimeout(resolve, waitMs + Math.random() * RETRY_JITTER_MS));
      return executeFetch<T>(url, options, attemptNo + 1);
    }
  }

  if (res.status === 204) {
    return undefined as T;
  }

  let parsedBody: unknown = null;
  try {
    parsedBody = await res.json();
  } catch {
    if (res.ok) {
      throw AppError.backend(url, res.status, null, 'Invalid JSON response');
    }
  }

  if (!res.ok) {
    const { code, message, fieldErrors } = readErrorPayload(parsedBody);
    throw AppError.http(url, res.status, parsedBody, message, code, fieldErrors);
  }

  return unwrap<T>(url, res.status, parsedBody, schema);
}

/** Single entry point for all backend API calls (session cookies + AppError + optional Zod validation). */
export function basicFetch<T = void>(url: string, options?: BasicFetchOptions<T>): Promise<T> {
  return executeFetch<T>(url, options, 0);
}
