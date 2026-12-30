import { createAuthClient } from 'better-auth/react';
import { emailOTPClient } from 'better-auth/client/plugins';
import { z } from 'zod';
import { currentUserResponseSchema, emailSchema, listSessionsResponseSchema, verifyOtpRequestSchema } from '@aivo/contracts';

export const authClient = createAuthClient({
  baseURL: '/api',
  plugins: [emailOTPClient()],
});

export type WebAuthUser = z.infer<typeof currentUserResponseSchema>['user'];

export async function fetchCurrentUser(): Promise<WebAuthUser | null> {
  const response = await fetch('/api/v1/auth/me', { credentials: 'include', cache: 'no-store' });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Unable to check session');
  const data = await response.json();
  return currentUserResponseSchema.parse(data).user;
}

export async function sendSignInOtp(email: string): Promise<void> {
  const response = await fetch('/api/v1/auth/otp/send', {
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

export async function verifySignInOtp(email: string, otp: string): Promise<WebAuthUser> {
  const body = verifyOtpRequestSchema.parse({ email, otp });
  const response = await fetch('/api/v1/auth/otp/verify', {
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
  return currentUserResponseSchema.shape.user.parse(data.user);
}

export async function signOut(): Promise<void> {
  const response = await fetch('/api/v1/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
  if (!response.ok) throw new Error('Unable to sign out');
}

export async function listWebSessions() {
  const response = await fetch('/api/v1/auth/sessions', { credentials: 'include', cache: 'no-store' });
  if (!response.ok) throw new Error('Unable to load sessions');
  return listSessionsResponseSchema.parse(await response.json()).sessions;
}
