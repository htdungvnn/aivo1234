import { mealErrorCodeSchema } from '@aivo/contracts';
import { getStoredSessionToken } from '@/lib/auth';

const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'https://api.aivo.website').replace(/\/+$/, '');

export interface ApiErrorPayload {
  code: string;
  message: string;
}

export class ApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
  }
}

export function parseApiError(payload: unknown, status = 0): ApiError {
  if (payload && typeof payload === 'object' && 'error' in payload) {
    const error = (payload as { error?: unknown }).error;
    if (error && typeof error === 'object') {
      const code = (error as { code?: unknown }).code;
      const message = (error as { message?: unknown }).message;
      const parsed = mealErrorCodeSchema.safeParse(code);
      return new ApiError(
        parsed.success ? parsed.data : 'INTERNAL_ERROR',
        typeof message === 'string' && message ? message : 'Unable to complete the request.',
        status,
      );
    }
  }
  return new ApiError('INTERNAL_ERROR', 'Unable to complete the request.', status);
}

export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = await getStoredSessionToken();
  const headers = new Headers(init.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (init.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');

  const response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers, cache: 'no-store' });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw parseApiError(payload, response.status);
  }
  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
