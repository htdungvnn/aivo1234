import { betterAuth } from 'better-auth';
import { bearer, emailOTP } from 'better-auth/plugins';
import { createD1RateLimitStorage, createOtpEmailSender, OTP_ALLOWED_ATTEMPTS, OTP_EXPIRY_SECONDS, OTP_RATE_LIMIT_MAX, OTP_RATE_LIMIT_WINDOW_SECONDS, SESSION_EXPIRY_SECONDS } from './config.ts';
import type { AuthRuntimeConfig } from './config.ts';
import type { Auth } from 'better-auth';

export function createAuth(config: AuthRuntimeConfig, onOtpDeliveryError?: (error: unknown) => void) {
  const socialProviders: Record<string, { clientId: string; clientSecret: string }> = {};
  if (config.google) socialProviders.google = config.google;
  if (config.facebook) socialProviders.facebook = config.facebook;

  const auth: AuthInstance = betterAuth({
    database: config.database,
    secret: config.secret,
    baseURL: config.baseURL,
    trustedOrigins: config.allowedOrigins,
    advanced: {
      ipAddress: {
        ipAddressHeaders: ['x-forwarded-for'],
      },
    },
    rateLimit: {
      enabled: true,
      storage: 'memory',
      customStorage: createD1RateLimitStorage(config.database),
      window: OTP_RATE_LIMIT_WINDOW_SECONDS,
      max: OTP_RATE_LIMIT_MAX,
      customRules: {
        '/email-otp/send-verification-otp': {
          window: OTP_RATE_LIMIT_WINDOW_SECONDS,
          max: OTP_RATE_LIMIT_MAX,
        },
      },
    },
    session: {
      expiresIn: SESSION_EXPIRY_SECONDS,
      updateAge: 0,
      cookieCache: { enabled: false },
    },
    socialProviders,
    plugins: [
      bearer(),
      emailOTP({
        otpLength: 6,
        expiresIn: OTP_EXPIRY_SECONDS,
        allowedAttempts: OTP_ALLOWED_ATTEMPTS,
        storeOTP: 'hashed',
        rateLimit: {
          window: OTP_RATE_LIMIT_WINDOW_SECONDS,
          max: OTP_RATE_LIMIT_MAX,
        },
        sendVerificationOTP: createOtpEmailSender(config.email, config.emailFrom, onOtpDeliveryError),
      }),
    ],
  });
  return auth;
}

export type AuthInstance = Auth<{ database: D1Database; secret: string; baseURL: string | undefined; trustedOrigins: string[]; advanced: { ipAddress: { ipAddressHeaders: string[] } }; rateLimit: { enabled: true; storage: 'memory'; customStorage: ReturnType<typeof createD1RateLimitStorage>; window: number; max: number; customRules: { '/email-otp/send-verification-otp': { window: number; max: number } } }; session: { expiresIn: number; updateAge: number; cookieCache: { enabled: false } }; socialProviders: Record<string, { clientId: string; clientSecret: string }>; plugins: [ReturnType<typeof bearer>, ReturnType<typeof emailOTP>] }>;

