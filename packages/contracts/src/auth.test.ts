import { describe, expect, it } from 'vitest';
import {
  authErrorCodeSchema,
  authErrorSchema,
  currentUserResponseSchema,
  emailSchema,
  listSessionsResponseSchema,
  OAuthProviderSchema,
  publicUserSchema,
  sendOtpRequestSchema,
  sendOtpResponseSchema,
  signOutResponseSchema,
  socialAuthRequestSchema,
  verifyOtpRequestSchema,
} from './auth';

describe('auth contracts', () => {
  it('normalizes email addresses', () => {
    expect(emailSchema.parse('  User@Example.COM ')).toBe('user@example.com');
    expect(emailSchema.safeParse('not-an-email').success).toBe(false);
  });

  it('accepts only sign-in OTP requests', () => {
    expect(sendOtpRequestSchema.parse({ email: 'user@example.com', type: 'sign-in' })).toEqual({
      email: 'user@example.com',
      type: 'sign-in',
    });
    expect(sendOtpRequestSchema.safeParse({ email: 'user@example.com', type: 'forget-password' }).success).toBe(false);
  });

  it('requires a 6-digit OTP', () => {
    expect(verifyOtpRequestSchema.safeParse({ email: 'user@example.com', otp: '123456' }).success).toBe(true);
    expect(verifyOtpRequestSchema.safeParse({ email: 'user@example.com', otp: '12345' }).success).toBe(false);
    expect(verifyOtpRequestSchema.safeParse({ email: 'user@example.com', otp: '12345a' }).success).toBe(false);
  });

  it('validates standard auth error codes', () => {
    expect(authErrorCodeSchema.safeParse('RATE_LIMITED').success).toBe(true);
    expect(authErrorSchema.parse({ error: { code: 'UNAUTHENTICATED', message: 'Authentication required' } })).toEqual({
      error: { code: 'UNAUTHENTICATED', message: 'Authentication required' },
    });
    expect(authErrorCodeSchema.safeParse('UNKNOWN_CODE').success).toBe(false);
  });

  it('validates public user and session response shapes', () => {
    const user = {
      id: 'usr_1',
      email: 'user@example.com',
      emailVerified: true,
      displayName: 'Example User',
      avatarUrl: null,
    };
    expect(publicUserSchema.safeParse(user).success).toBe(true);
    expect(currentUserResponseSchema.safeParse({ user }).success).toBe(true);
    expect(publicUserSchema.safeParse({ ...user, emailVerified: 'true' }).success).toBe(false);

    expect(
      listSessionsResponseSchema.safeParse({
        sessions: [
          {
            id: 'sess_1',
            expiresAt: '2027-01-29T00:00:00.000Z',
            createdAt: '2026-12-30T00:00:00.000Z',
            current: true,
          },
        ],
      }).success,
    ).toBe(true);
  });

  it('validates OTP, social and sign-out response schemas', () => {
    expect(sendOtpResponseSchema.parse({ success: true })).toEqual({ success: true });
    expect(signOutResponseSchema.safeParse({ success: false }).success).toBe(false);
    expect(OAuthProviderSchema.safeParse('google').success).toBe(true);
    expect(OAuthProviderSchema.safeParse('apple').success).toBe(false);
    expect(socialAuthRequestSchema.safeParse({ provider: 'facebook', callbackURL: '/dashboard' }).success).toBe(true);
    expect(socialAuthRequestSchema.safeParse({ provider: 'twitter' }).success).toBe(false);
  });
});
