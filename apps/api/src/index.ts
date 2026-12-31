import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { swaggerUI } from '@hono/swagger-ui';
import { z } from 'zod';
import { emailSchema, OAuthProviderSchema, recordTermsAcceptanceRequestSchema, termsAcceptanceSchema, verifyOtpRequestSchema } from '@aivo/contracts';
import { createAuthConfig } from './auth/config.ts';
import { createAuth } from './auth/index.ts';
import { authErrorResponse, mapBetterAuthError, resolveSession, toPublicUser, toSessionInfo } from './auth/session.ts';
import type { ApiEnv } from './env.ts';
import { mealRoutes } from './meal/routes.ts';
import { openApiSpec } from './openapi.ts';

type AuthInstance = ReturnType<typeof createAuth>;
type Variables = { auth: AuthInstance };
function dispatchAuth(c: { get(key: 'auth'): AuthInstance }, request: Request): Promise<Response> {
  return c.get('auth').handler(request);
}

export function createApp(env: ApiEnv, defaultBaseURL?: string) {
  const config = createAuthConfig(env, defaultBaseURL);
  let otpDeliveryFailed = false;
  const auth = createAuth(config, () => {
    otpDeliveryFailed = true;
  });
  const app = new Hono<{ Bindings: ApiEnv; Variables: Variables }>();

  app.use('*', async (c, next) => {
    c.set('auth', auth);
    await next();
  });

  // Always take the client IP from Cloudflare's trusted connection metadata.
  app.use('*', async (c, next) => {
    const headers = new Headers(c.req.raw.headers);
    headers.delete('cf-connecting-ip');
    headers.delete('x-forwarded-for');
    const connectingIp = c.req.raw.cf?.connectingIp;
    if (typeof connectingIp === 'string' && connectingIp) {
      headers.set('cf-connecting-ip', connectingIp);
      headers.set('x-forwarded-for', connectingIp);
    } else {
      // Local dev (Miniflare) may omit cf.connectingIp; use loopback so Better Auth
      // rate limiting can resolve a client IP without falling back to a shared bucket.
      const hostname = new URL(c.req.raw.url).hostname;
      if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '[::1]') {
        headers.set('x-forwarded-for', '127.0.0.1');
      }
    }
    c.req.raw = new Request(c.req.raw, { headers });
    await next();
  });

  app.onError((error, _c) => {
    if (error && typeof error === 'object' && 'name' in error && error.name === 'APIError') {
      const payload = (error as { status?: unknown; body?: { message?: unknown; code?: unknown } }).body;
      const status = (error as { status?: unknown }).status;
      const code = payload?.code;
      if (status === 'TOO_MANY_REQUESTS' || status === 429 || code === 'TOO_MANY_REQUESTS') {
        return authErrorResponse('RATE_LIMITED', 'Too many attempts. Please try again later.', 429);
      }
      if (status === 'BAD_REQUEST' || status === 400 || status === 'FORBIDDEN' || status === 403) {
        return authErrorResponse('INVALID_CREDENTIALS', 'The code is invalid or expired.', 400);
      }
      return authErrorResponse('INTERNAL_ERROR', 'Unable to complete the request.', 500);
    }
    return authErrorResponse('INTERNAL_ERROR', 'Unable to complete the request.', 500);
  });

  app.use(
    '/api/*',
    cors({
      origin: (origin) => {
        if (!origin) return config.allowedOrigins[0] ?? '';
        return config.allowedOrigins.includes(origin) ? origin : '';
      },
      credentials: true,
      allowHeaders: ['Content-Type', 'Authorization'],
      allowMethods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
      exposeHeaders: ['set-auth-token'],
    }),
  );

  app.all('/api/auth/*', (c) => dispatchAuth(c, c.req.raw));

  app.get('/api/v1/auth/me', async (c) => {
    const session = await resolveSession(c.get('auth'), c.req.raw.headers);
    if (!session) return authErrorResponse('UNAUTHENTICATED', 'Authentication required', 401);
    return c.json({ user: session.user, token: session.session.token });
  });

  app.get('/api/v1/auth/sessions', async (c) => {
    const session = await resolveSession(c.get('auth'), c.req.raw.headers);
    if (!session) return authErrorResponse('UNAUTHENTICATED', 'Authentication required', 401);
    try {
      const sessions = await c.get('auth').api.listSessions({ headers: c.req.raw.headers });
      if (!sessions) return authErrorResponse('UNAUTHENTICATED', 'Authentication required', 401);
      return c.json({ sessions: sessions.map((s) => toSessionInfo(s, session.session.id)) });
    } catch {
      return authErrorResponse('INTERNAL_ERROR', 'Unable to list sessions.', 500);
    }
  });

  app.delete('/api/v1/auth/sessions/:id', async (c) => {
    const session = await resolveSession(c.get('auth'), c.req.raw.headers);
    if (!session) return authErrorResponse('UNAUTHENTICATED', 'Authentication required', 401);
    const targetId = c.req.param('id');
    if (!targetId || targetId.length > 128) {
      return authErrorResponse('VALIDATION_ERROR', 'Invalid session id.', 400);
    }
    try {
      const sessions = await c.get('auth').api.listSessions({ headers: c.req.raw.headers });
      const target = sessions?.find((s) => s.id === targetId);
      if (!target) {
        return authErrorResponse('FORBIDDEN', 'Session not accessible.', 403);
      }
      if (targetId === session.session.id) {
        await c.get('auth').api.revokeSession({
          headers: c.req.raw.headers,
          body: { token: target.token },
        });
        return c.body(null, 204);
      }
      return authErrorResponse('FORBIDDEN', 'Session not accessible.', 403);
    } catch {
      return authErrorResponse('INTERNAL_ERROR', 'Unable to revoke session.', 500);
    }
  });

  app.post('/api/v1/auth/terms-acceptance', async (c) => {
    const session = await resolveSession(c.get('auth'), c.req.raw.headers);
    if (!session) return authErrorResponse('UNAUTHENTICATED', 'Authentication required', 401);
    const parsed = recordTermsAcceptanceRequestSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) {
      return authErrorResponse('VALIDATION_ERROR', 'Invalid terms acceptance request.', 400);
    }
    const acceptedAt = new Date().toISOString();
    try {
      await c.env.DB.prepare(
        'INSERT INTO "termsAcceptance" ("userId", "termsVersion", "acceptedAt", "evidence") VALUES (?, ?, ?, ?) ON CONFLICT("userId", "termsVersion") DO NOTHING',
      )
        .bind(session.user.id, parsed.data.termsVersion, acceptedAt, parsed.data.evidence)
        .run();
      const row = await c.env.DB.prepare(
        'SELECT "userId", "termsVersion", "acceptedAt", "evidence" FROM "termsAcceptance" WHERE "userId" = ? AND "termsVersion" = ?',
      )
        .bind(session.user.id, parsed.data.termsVersion)
        .first();
      return c.json({ acceptance: termsAcceptanceSchema.parse(row) });
    } catch {
      return authErrorResponse('INTERNAL_ERROR', 'Unable to record terms acceptance.', 500);
    }
  });

  app.post('/api/v1/auth/logout', async (c) => {
    const session = await resolveSession(c.get('auth'), c.req.raw.headers);
    if (!session) return authErrorResponse('UNAUTHENTICATED', 'Authentication required', 401);
    try {
      await c.get('auth').api.signOut({ headers: c.req.raw.headers });
      return c.json({ success: true });
    } catch {
      return authErrorResponse('INTERNAL_ERROR', 'Unable to sign out.', 500);
    }
  });

  function forwardAuthHeaders(c: { req: { raw: Request } }, path: string, method: string, body: unknown): Request {
    const headers = new Headers({ 'content-type': 'application/json' });
    const trustedIp = c.req.raw.headers.get('x-forwarded-for');
    if (trustedIp) headers.set('x-forwarded-for', trustedIp);
    return new Request(new URL(path, c.req.raw.url), {
      method,
      headers,
      body: JSON.stringify(body),
    });
  }

  app.post('/api/v1/auth/otp/send', async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = emailSchema.safeParse(
      body && typeof body === 'object' && 'email' in body ? body.email : undefined,
    );
    if (!parsed.success) {
      return authErrorResponse('VALIDATION_ERROR', 'Please enter a valid email address.', 400);
    }
    const result = await dispatchAuth(
      c,
      forwardAuthHeaders(c, '/api/auth/email-otp/send-verification-otp', 'POST', {
        email: parsed.data,
        type: 'sign-in',
      }),
    );
    if (!result.ok) {
      if (result.status === 429) {
        return authErrorResponse('RATE_LIMITED', 'Too many attempts. Please try again later.', 429);
      }
      return mapBetterAuthError(result.status);
    }
    if (otpDeliveryFailed) {
      otpDeliveryFailed = false;
      return authErrorResponse('OTP_DELIVERY_FAILED', 'Unable to deliver the verification code.', 502);
    }
    return c.json({ success: true });
  });

  app.post('/api/v1/auth/otp/verify', async (c) => {
    const parsed = verifyOtpRequestSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) {
      return authErrorResponse('VALIDATION_ERROR', 'Invalid verification code.', 400);
    }
    const result = await dispatchAuth(
      c,
      forwardAuthHeaders(c, '/api/auth/sign-in/email-otp', 'POST', parsed.data),
    );
    if (!result.ok) {
      if (result.status === 429) {
        return authErrorResponse('RATE_LIMITED', 'Too many attempts. Please try again later.', 429);
      }
      return mapBetterAuthError(result.status);
    }
    const payload = (await result.json()) as { user?: unknown };
    const authToken = result.headers.get('set-auth-token');
    const responseHeaders = new Headers({ 'cache-control': 'no-store' });
    if (authToken) responseHeaders.set('set-auth-token', authToken);
    const setCookie = result.headers.get('set-cookie');
    if (setCookie) responseHeaders.set('set-cookie', setCookie);
    return new Response(
      JSON.stringify({ user: toPublicUser(payload.user), ...(authToken ? { token: authToken } : {}) }),
      { status: 200, headers: responseHeaders },
    );
  });

  app.post('/api/v1/auth/social', async (c) => {
    const parsed = z
      .object({
        provider: OAuthProviderSchema,
        callbackURL: z.string().optional(),
        idToken: z.string().optional(),
      })
      .safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) {
      return authErrorResponse('VALIDATION_ERROR', 'Invalid social login request.', 400);
    }
    const { provider, callbackURL, idToken } = parsed.data;
    if (provider === 'google' && !config.google) {
      return authErrorResponse('PROVIDER_UNAVAILABLE', 'Google sign-in is not configured.', 503);
    }
    if (provider === 'facebook' && !config.facebook) {
      return authErrorResponse('PROVIDER_UNAVAILABLE', 'Facebook sign-in is not configured.', 503);
    }
    try {
      const socialBody: {
        provider: 'google' | 'facebook';
        callbackURL?: string;
        idToken?: { token: string };
      } = {
        provider,
        ...(callbackURL ? { callbackURL } : {}),
        ...(idToken ? { idToken: { token: idToken } } : {}),
      };
      const result = await c.get('auth').api.signInSocial({
        body: socialBody,
        headers: c.req.raw.headers,
        asResponse: true,
      });
      const location = result.headers.get('location');
      if (location && result.status >= 300 && result.status < 400) {
        const responseHeaders = new Headers({ location, 'cache-control': 'no-store' });
        const setCookie = result.headers.get('set-cookie');
        if (setCookie) responseHeaders.set('set-cookie', setCookie);
        return new Response(null, { status: result.status, headers: responseHeaders });
      }
      if (!result.ok) return mapBetterAuthError(result.status);
      const payload = (await result.json()) as { user?: unknown };
      const authToken = result.headers.get('set-auth-token');
      const responseHeaders = new Headers({ 'cache-control': 'no-store' });
      if (authToken) responseHeaders.set('set-auth-token', authToken);
      const setCookie = result.headers.get('set-cookie');
      if (setCookie) responseHeaders.set('set-cookie', setCookie);
      return new Response(
        JSON.stringify({ user: payload.user ? toPublicUser(payload.user) : undefined, ...(authToken ? { token: authToken } : {}) }),
        { status: 200, headers: responseHeaders },
      );
    } catch (error) {
      return mapBetterAuthError(error);
    }
  });

  app.route('/api/v1', mealRoutes);

  app.get('/', (c) => c.text('AIVO API'));
  app.get('/openapi.json', (c) => c.json(openApiSpec));
  app.get('/docs', swaggerUI({ url: '/openapi.json', title: 'AIVO API Docs' }));

  return app;
}

export default {
  fetch(request: Request, env: ApiEnv, ctx: ExecutionContext) {
    const app = createApp(env, new URL(request.url).origin);
    return app.fetch(request, env, ctx);
  },
};
