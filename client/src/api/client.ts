import axios, { AxiosError } from 'axios';

// All API calls go through /api. In development Vite proxies it to the Express server.
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  withCredentials: true,
});

type ApiErrorBody = { message?: string; errors?: { path: string; message: string }[] };

/** Turns any API error into a sentence the admin can act on. */
export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (err instanceof AxiosError) {
    if (!err.response) return 'Cannot reach the server. Check that it is running and try again.';
    const body = err.response.data as ApiErrorBody | undefined;
    if (body?.errors?.length) {
      return body.errors.map((e) => (e.path ? `${e.path}: ${e.message}` : e.message)).join(' · ');
    }
    if (body?.message) return body.message;
  }
  return err instanceof Error ? err.message : fallback;
}

/** Field errors from a 400 response, keyed by path (e.g. "days.0.title"). */
export function fieldErrors(err: unknown): Record<string, string> {
  if (!(err instanceof AxiosError)) return {};
  const body = err.response?.data as ApiErrorBody | undefined;
  return Object.fromEntries((body?.errors ?? []).map((e) => [e.path, e.message]));
}
