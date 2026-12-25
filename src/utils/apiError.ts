import type { ApiErrorShape } from '../types/auth.types';

// The API answers { message } or, for validation, { message, errors: [{ field, message }] }.
export function apiError(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  const data = (error as { data?: ApiErrorShape } | undefined)?.data;
  return data?.errors?.[0]?.message ?? data?.message ?? fallback;
}

export const homeFor = (role: string) =>
  role === 'ADMIN' ? '/admin' : role === 'HOST' ? '/host' : '/explore';
