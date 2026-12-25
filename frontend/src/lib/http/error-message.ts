import { AppError } from '@/lib/http/app-error';

/** The message to show for a failed request: the backend's own message when it sent one. */
export function errorMessage(error: unknown, fallback = 'Something went wrong. Please try again.') {
  if (AppError.is(error) && error.userMessage) return error.userMessage;
  return fallback;
}

/** True when the request failed because nobody is signed in. */
export function isUnauthorized(error: unknown) {
  return AppError.is(error) && error.status === 401;
}

/** True when the signed-in account isn't allowed to do this (e.g. an administrator on a member endpoint). */
export function isForbidden(error: unknown) {
  return AppError.is(error) && error.status === 403;
}

/** True when the backend answered 404 Not Found. */
export function isNotFound(error: unknown) {
  return AppError.is(error) && error.status === 404;
}
