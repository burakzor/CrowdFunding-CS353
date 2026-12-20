/**
 * Normalized error for all backend HTTP calls.
 *
 * - HTTP:          non-2xx response
 * - BACKEND:       2xx, but the body failed JSON/Zod parsing or reported failure
 * - CRITICAL_DATA: success, but required data is missing
 */
export type ErrorKind = 'HTTP' | 'BACKEND' | 'CRITICAL_DATA';

export interface FieldError {
  field: string;
  message: string;
}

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
    public readonly body: unknown = null,
    public readonly userMessage?: string,
    public readonly code?: string,
    public readonly fieldErrors: FieldError[] = [],
  ) {
    super(`${PREFIX[kind]}: ${userMessage ?? 'Unknown error'} | status=${status} | url=${endpoint}`);
  }

  static is(error: unknown): error is AppError {
    return error instanceof AppError;
  }

  static http(
    endpoint: string,
    status: number,
    body?: unknown,
    userMessage?: string,
    code?: string,
    fieldErrors?: FieldError[],
  ) {
    return new AppError('HTTP', endpoint, status, body, userMessage, code, fieldErrors);
  }

  static backend(endpoint: string, status: number, body?: unknown, userMessage?: string) {
    return new AppError('BACKEND', endpoint, status, body, userMessage);
  }

  static critical(endpoint: string, status: number, body?: unknown, userMessage?: string) {
    return new AppError('CRITICAL_DATA', endpoint, status, body, userMessage);
  }
}
