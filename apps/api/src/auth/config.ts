import type { ApiEnv, EmailSendBinding } from '../env.ts';

export const OTP_EXPIRY_SECONDS = 300;
export const OTP_ALLOWED_ATTEMPTS = 5;
export const OTP_RATE_LIMIT_WINDOW_SECONDS = 60;
export const OTP_RATE_LIMIT_MAX = 1;
export const SESSION_EXPIRY_SECONDS = 60 * 60 * 24 * 30;

export interface AuthRuntimeConfig {
  database: D1Database;
  email: EmailSendBinding;
  secret: string;
  baseURL?: string;
  allowedOrigins: string[];
  emailFrom: string;
  google?: { clientId: string; clientSecret: string };
  facebook?: { clientId: string; clientSecret: string };
  now?: () => Date;
}

export const MOBILE_APP_SCHEME = 'aivo';
export const DEV_EXPO_ORIGIN = 'exp://localhost:8081';
export const MOBILE_ORIGIN = `${MOBILE_APP_SCHEME}://`;

export function createAuthConfig(env: ApiEnv, defaultBaseURL?: string): AuthRuntimeConfig {
  const origins = (env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  // Vite's dev server binds 127.0.0.1 while ALLOWED_ORIGINS commonly lists localhost.
  // Trust both spellings of local dev origins so OAuth callbackURL validation succeeds.
  const localLoopbackOrigins = origins
    .filter((origin) => /^https?:\/\/localhost(:\d+)?$/i.test(origin))
    .map((origin) => origin.replace(/localhost/i, '127.0.0.1'));
  // The native app uses a custom deep-link scheme and Expo Go uses exp://localhost:8081.
  // Both must be trusted by Better Auth for OAuth callbackURL validation and CORS.
  const mobileOrigins = [MOBILE_ORIGIN, DEV_EXPO_ORIGIN];
  const allowedOrigins = [...new Set([...origins, ...localLoopbackOrigins, ...mobileOrigins])];

  return {
    database: env.DB,
    email: env.EMAIL,
    secret: env.BETTER_AUTH_SECRET,
    baseURL: env.BETTER_AUTH_URL ?? defaultBaseURL,
    allowedOrigins,
    emailFrom: env.EMAIL_FROM ?? 'noreply@aivo.website',
    google:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? { clientId: env.GOOGLE_CLIENT_ID, clientSecret: env.GOOGLE_CLIENT_SECRET }
        : undefined,
    facebook:
      env.FACEBOOK_CLIENT_ID && env.FACEBOOK_CLIENT_SECRET
        ? { clientId: env.FACEBOOK_CLIENT_ID, clientSecret: env.FACEBOOK_CLIENT_SECRET }
        : undefined,
  };
}

export function createOtpEmailSender(
  email: EmailSendBinding,
  from: string,
  onError?: (error: unknown) => void,
): (data: { email: string; otp: string; type: string }) => Promise<void> {
  return async ({ email: to, otp, type }) => {
    try {
      await email.send({
        to,
        from,
        subject: type === 'sign-in' ? 'Your AIVO sign-in code' : 'Your AIVO verification code',
        text: `Your AIVO code is ${otp}. It expires in 5 minutes. Do not share it.`,
      });
    } catch (error) {
      onError?.(error);
      throw error;
    }
  };
}

export function createD1RateLimitStorage(db: D1Database) {
  return {
    async consume(
      key: string,
      rule: { window: number; max: number },
    ): Promise<{ allowed: boolean; retryAfter: number | null }> {
      const now = Date.now();
      const row = await db
        .prepare('SELECT count, lastRequest FROM "rateLimit" WHERE "key" = ?')
        .bind(key)
        .first<{ count: number; lastRequest: number }>();

      if (!row || now - row.lastRequest >= rule.window * 1000) {
        await db
          .prepare(
            'INSERT INTO "rateLimit" ("key", "count", "lastRequest") VALUES (?, 1, ?) ON CONFLICT("key") DO UPDATE SET "count" = 1, "lastRequest" = excluded."lastRequest"',
          )
          .bind(key, now)
          .run();
        return { allowed: true, retryAfter: null };
      }

      if (row.count >= rule.max) {
        const retryAfter = Math.max(
          1,
          Math.ceil((row.lastRequest + rule.window * 1000 - now) / 1000),
        );
        return { allowed: false, retryAfter };
      }

      await db
        .prepare('UPDATE "rateLimit" SET "count" = "count" + 1, "lastRequest" = ? WHERE "key" = ?')
        .bind(now, key)
        .run();
      return { allowed: true, retryAfter: null };
    },
  };
}
