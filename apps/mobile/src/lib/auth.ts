import { createAuthClient } from 'better-auth/react';
import { emailOTPClient } from 'better-auth/client/plugins';
import { expoClient } from '@better-auth/expo/client';
import * as SecureStore from 'expo-secure-store';
import { currentUserResponseSchema, emailSchema, verifyOtpRequestSchema } from '@aivo/contracts';

const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'https://api.aivo.website').replace(/\/+$/, '');
const AUTH_BASE_URL = `${API_BASE_URL}/api/auth`;
const SESSION_TOKEN_KEY = 'aivo_session_token';

export const authClient = createAuthClient({
  baseURL: AUTH_BASE_URL,
  plugins: [
    expoClient({
      scheme: 'aivo',
      storagePrefix: 'aivo',
      storage: SecureStore,
    }),
    emailOTPClient(),
  ],
});

export type MobileAuthUser = ReturnType<typeof currentUserResponseSchema.parse>['user'];

async function authFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const cookie = await authClient.getCookie();
  const headers = new Headers(init.headers);
  if (cookie) headers.set('Cookie', cookie);
  return fetch(`${API_BASE_URL}${path}`, { ...init, headers, cache: 'no-store' });
}

export async function getStoredSessionToken(): Promise<string | null> {
  return SecureStore.getItemAsync(SESSION_TOKEN_KEY);
}

export async function storeSessionToken(token: string): Promise<void> {
  await SecureStore.setItemAsync(SESSION_TOKEN_KEY, token);
}

export async function clearSessionToken(): Promise<void> {
  await SecureStore.deleteItemAsync(SESSION_TOKEN_KEY);
}

export async function fetchCurrentUser(): Promise<MobileAuthUser | null> {
  const headers: Record<string, string> = {};
  const token = await getStoredSessionToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const cookie = await authClient.getCookie();
  if (cookie) headers.Cookie = cookie;
  if (!token && !cookie) return null;

  const response = await fetch(`${API_BASE_URL}/api/v1/auth/me`, { headers, cache: 'no-store' });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('Unable to check session');

  const data = currentUserResponseSchema.parse(await response.json());
  // Social sign-in stores a Better Auth cookie in SecureStore; also persist the
  // bearer token returned by /me so all API calls work consistently.
  if (data.token) await storeSessionToken(data.token);

  return data.user;
}

export async function sendSignInOtp(email: string): Promise<void> {
  const response = await authFetch('/api/v1/auth/otp/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: emailSchema.parse(email) }),
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(data?.error?.message ?? 'Unable to send verification code');
  }
}

export async function verifySignInOtp(email: string, otp: string): Promise<MobileAuthUser> {
  const body = verifyOtpRequestSchema.parse({ email, otp });
  const response = await authFetch('/api/v1/auth/otp/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const data = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(data?.error?.message ?? 'Invalid or expired code');
  }
  const token = response.headers.get('set-auth-token');
  if (!token) throw new Error('Session token missing from verification response');
  await storeSessionToken(token);
  const data = (await response.json()) as { user: unknown };
  return currentUserResponseSchema.shape.user.parse(data.user);
}

export async function signInWithSocial(provider: 'google' | 'facebook'): Promise<void> {
  const result = await authClient.signIn.social({ provider, callbackURL: '/' });
  if (result.error) throw new Error(result.error.message ?? 'Unable to start social sign-in');
}

export async function signOut(): Promise<void> {
  const token = await getStoredSessionToken();
  try {
    await authFetch('/api/v1/auth/logout', {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } finally {
    await clearSessionToken();
    await authClient.signOut();
  }
}
