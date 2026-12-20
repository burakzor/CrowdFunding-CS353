import { AppError } from '@/lib/http/app-error';

export type Result<T> =
  | { data: T; error: null }
  | { data: null; error: { code: number; message: string } };

/** Converts expected 4xx AppErrors into inline-renderable results while rethrowing 5xx errors. */
export async function toResult<T>(promise: Promise<T>): Promise<Result<T>> {
  try {
    return { data: await promise, error: null };
  } catch (error) {
    if (AppError.is(error) && error.status < 500) {
      return {
        data: null,
        error: { code: error.status, message: error.userMessage ?? 'Something went wrong' },
      };
    }
    throw error;
  }
}
