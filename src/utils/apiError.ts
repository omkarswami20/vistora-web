import axios from 'axios';

type ErrorPayload = {
  message?: unknown;
};

function getResponseMessage(error: unknown): string | null {
  if (!axios.isAxiosError(error)) {
    return null;
  }

  const payload = error.response?.data as ErrorPayload | null | undefined;
  return typeof payload?.message === 'string' && payload.message.trim()
    ? payload.message
    : null;
}

export function getApiErrorMessage(error: unknown, fallback: string): string {
  return getResponseMessage(error) ?? fallback;
}

export function isServerRejected(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response != null;
}
