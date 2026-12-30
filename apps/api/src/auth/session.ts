import type { AuthInstance } from './index.ts';
import type { AuthErrorCode, PublicUser, SessionInfo } from '@aivo/contracts';
import { z } from 'zod';

const publicUserSchema = z.object({
  id: z.string(),
  email: z.string(),
  emailVerified: z.boolean(),
  name: z.string(),
  image: z.string().nullable().optional(),
});

const sessionSchema = z.object({
  id: z.string(),
  token: z.string(),
  expiresAt: z.coerce.date(),
  createdAt: z.coerce.date(),
  userId: z.string(),
});

export interface AuthenticatedSession {
  session: { id: string; token: string; userId: string; expiresAt: Date };
  user: PublicUser;
}

export function toPublicUser(raw: unknown): PublicUser {
  const user = publicUserSchema.parse(raw);
  return {
    id: user.id,
    email: user.email,
    emailVerified: user.emailVerified,
    displayName: user.name,
    avatarUrl: user.image ?? null,
  };
}

export function toSessionInfo(raw: unknown, currentSessionId: string): SessionInfo {
  const session = sessionSchema.parse(raw);
  return {
    id: session.id,
    expiresAt: session.expiresAt.toISOString(),
    createdAt: session.createdAt.toISOString(),
    current: session.id === currentSessionId,
  };
}

export async function resolveSession(
  auth: AuthInstance,
  headers: Headers,
): Promise<AuthenticatedSession | null> {
  const result = await auth.api.getSession({ headers });
  if (!result || !result.session || !result.user) return null;
  const session = sessionSchema.parse(result.session);
  return {
    session: {
      id: session.id,
      token: session.token,
      userId: session.userId,
      expiresAt: session.expiresAt,
    },
    user: toPublicUser(result.user),
  };
}

export function authErrorResponse(code: AuthErrorCode, message: string, status: number): Response {
  return Response.json({ error: { code, message } }, { status });
}

export function isKnownAuthErrorCode(code: string): code is AuthErrorCode {
  return z.enum([
    'UNAUTHENTICATED',
    'FORBIDDEN',
    'INVALID_CREDENTIALS',
    'EMAIL_NOT_VERIFIED',
    'RATE_LIMITED',
    'VALIDATION_ERROR',
    'SESSION_EXPIRED',
    'PROVIDER_UNAVAILABLE',
    'OTP_DELIVERY_FAILED',
    'INTERNAL_ERROR',
  ]).safeParse(code).success;
}

export function mapBetterAuthError(error: unknown): Response {
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? String((error as { code: unknown }).code)
    : '';
  const status = typeof error === 'object' && error !== null && 'status' in error
    ? String((error as { status: unknown }).status)
    : '';
  const message = typeof error === 'object' && error !== null && 'message' in error
    ? String((error as { message: unknown }).message)
    : '';

  if (code === 'TOO_MANY_REQUESTS' || code === 'RATE_LIMITED' || status === '429' || status === 'TOO_MANY_REQUESTS') {
    return authErrorResponse('RATE_LIMITED', 'Too many attempts. Please try again later.', 429);
  }
  if (
    code === 'INVALID_OTP' ||
    code === 'OTP_EXPIRED' ||
    code === 'TOO_MANY_ATTEMPTS' ||
    code === 'INVALID_CREDENTIALS' ||
    status === 'BAD_REQUEST' ||
    status === '400' ||
    status === 'FORBIDDEN' ||
    status === '403'
  ) {
    return authErrorResponse('INVALID_CREDENTIALS', 'The code is invalid or expired.', 400);
  }
  if (code === 'INVALID_EMAIL') {
    return authErrorResponse('VALIDATION_ERROR', 'Please enter a valid email address.', 400);
  }
  if (message.includes('send_email') || message.includes('EMAIL') || message.includes('Failed to send')) {
    return authErrorResponse('OTP_DELIVERY_FAILED', 'Unable to deliver the verification code.', 502);
  }
  return authErrorResponse('INTERNAL_ERROR', 'Unable to complete the request.', 500);
}
