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
  if (typeof error === 'number') {
    if (error === 429) return authErrorResponse('RATE_LIMITED', 'Too many attempts. Please try again later.', 429);
    if (error >= 400 && error < 500) {
      return authErrorResponse('INVALID_CREDENTIALS', 'The code is invalid or expired.', 400);
    }
    return authErrorResponse('INTERNAL_ERROR', 'Unable to complete the request.', 500);
  }
  return authErrorResponse('INTERNAL_ERROR', 'Unable to complete the request.', 500);
}
