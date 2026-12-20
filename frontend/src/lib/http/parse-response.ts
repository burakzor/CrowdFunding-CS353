import { z } from 'zod';

import { AppError, type FieldError } from '@/lib/http/app-error';

/**
 * The ONLY file in the frontend that knows the Spring Boot backend's response
 * and error envelopes:
 * - Success: plain JSON DTO (or PageResponse<T>: { items, page, size, total })
 * - Error:   ErrorResponse: { status, code, message, fieldErrors }
 */
const fieldErrorSchema = z.object({
  field: z.string(),
  message: z.string(),
});

const errorResponseSchema = z.object({
  status: z.number().optional(),
  code: z.string().optional(),
  message: z.string().optional(),
  fieldErrors: z.array(fieldErrorSchema).optional(),
});

export interface ParsedErrorPayload {
  code?: string;
  message?: string;
  fieldErrors: FieldError[];
}

export function readErrorPayload(body: unknown): ParsedErrorPayload {
  const parsed = errorResponseSchema.safeParse(body);
  if (!parsed.success) {
    return { fieldErrors: [] };
  }
  return {
    code: parsed.data.code,
    message: parsed.data.message,
    fieldErrors: parsed.data.fieldErrors ?? [],
  };
}

export function readErrorMessage(body: unknown): string | undefined {
  return readErrorPayload(body).message;
}

export function unwrap<T>(endpoint: string, status: number, body: unknown, schema?: z.ZodType<T>): T {
  if (body === null || body === undefined) {
    throw AppError.critical(endpoint, status, body, 'Response body is empty');
  }

  if (schema) {
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      const detail = parsed.error.issues
        .map((issue) => `${issue.path.join('.') || 'root'}: ${issue.message}`)
        .join('; ');
      throw AppError.backend(endpoint, status, body, `Response validation failed: ${detail}`);
    }
    return parsed.data;
  }

  return body as T;
}

/** Shared Zod schema factory for Spring's `PageResponse<T>`. */
export function pageResponseSchema<T extends z.ZodType>(itemSchema: T) {
  return z.object({
    items: z.array(itemSchema),
    page: z.number().int().nonnegative(),
    size: z.number().int().positive(),
    total: z.number().int().nonnegative(),
  });
}

export type PageResponse<T> = {
  items: T[];
  page: number;
  size: number;
  total: number;
};
