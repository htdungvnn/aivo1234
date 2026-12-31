import { createAuthClient } from 'better-auth/react';
import { emailOTPClient } from 'better-auth/client/plugins';
import { z } from 'zod';
import {
  currentUserResponseSchema,
  emailSchema,
  listSessionsResponseSchema,
  recordTermsAcceptanceResponseSchema,
  TERMS_ACCEPTANCE_EVIDENCE,
  TERMS_VERSION,
  verifyOtpRequestSchema,
} from '@aivo/contracts';

// Production web assets are served from `aivo.website` (no Worker route for /api),
// so auth calls go directly to the dedicated API Worker. In development, keep the
// same-origin `/api/auth` endpoint (proxied to local API by Vite).
const API_BASE_URL = import.meta.env.VITE_API_URL ?? '';
const apiUrl = (path: string) => `${API_BASE_URL}${path}`;

// Web static assets Worker does not handle /api/* (returns 404/405). If VITE_API_URL
// points at the web origin, route auth/API calls to the corresponding API origin.
function normalizeApiBaseURL(raw: string): string {
  const trimmed = raw.replace(/\/+$/, '');
  if (trimmed === 'https://aivo.website' || trimmed === 'http://aivo.website') {
    return trimmed.replace('://aivo.website', '://api.aivo.website');
  }
  return trimmed;
}

const normalizedApiBaseURL = normalizeApiBaseURL(API_BASE_URL);

export const authClient = createAuthClient({
  baseURL: normalizedApiBaseURL ? `${normalizedApiBaseURL}/api/auth` : undefined,
  plugins: [emailOTPClient()],
});

export type WebAuthUser = z.infer<typeof currentUserResponseSchema>['user'];

export async function fetchCurrentUser(): Promise<WebAuthUser | null> {
  const response = await fetch(apiUrl('/api/v1/auth/me'), { credentials: 'include', cache: 'no-store' });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Unable to check session');
  const data = await response.json();
  return currentUserResponseSchema.parse(data).user;
}

export async function sendSignInOtp(email: string): Promise<void> {
  const response = await fetch(apiUrl('/api/v1/auth/otp/send'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: emailSchema.parse(email) }),
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(data?.error?.message ?? 'Unable to send verification code');
  }
}

export async function recordTermsAcceptance(termsVersion = TERMS_VERSION): Promise<void> {
  const response = await fetch(apiUrl('/api/v1/auth/terms-acceptance'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ termsVersion, evidence: TERMS_ACCEPTANCE_EVIDENCE }),
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(data?.error?.message ?? 'Unable to record Terms acceptance');
  }
  recordTermsAcceptanceResponseSchema.parse(await response.json());
}

export async function verifySignInOtp(email: string, otp: string, termsAccepted = false): Promise<WebAuthUser> {
  if (!termsAccepted) {
    throw new Error('Please accept the Terms of Service before signing in');
  }
  const body = verifyOtpRequestSchema.parse({ email, otp });
  const response = await fetch(apiUrl('/api/v1/auth/otp/verify'), {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(data?.error?.message ?? 'Invalid or expired code');
  }
  const data = (await response.json()) as { user: unknown };
  const user = currentUserResponseSchema.shape.user.parse(data.user);
  await recordTermsAcceptance();
  return user;
}

export async function signOut(): Promise<void> {
  const response = await fetch(apiUrl('/api/v1/auth/logout'), {
    method: 'POST',
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Unable to sign out');
}

export async function listWebSessions() {
  const response = await fetch(apiUrl('/api/v1/auth/sessions'), { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error('Unable to load sessions');
  return listSessionsResponseSchema.parse(await response.json()).sessions;
}
