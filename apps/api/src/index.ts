import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { swaggerUI } from '@hono/swagger-ui';
import { z } from 'zod';
import { emailSchema, OAuthProviderSchema, verifyOtpRequestSchema } from '@aivo/contracts';
import { createAuthConfig } from './auth/config.ts';
import { createAuth } from './auth/index.ts';
import { authErrorResponse, mapBetterAuthError, resolveSession, toPublicUser, toSessionInfo } from './auth/session.ts';
import type { ApiEnv } from './env.ts';

const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'AIVO API',
    version: '1.0.0',
    description: 'Nutrition and fitness API for AIVO.',
  },
  paths: {
    '/': {
      get: {
        summary: 'Root greeting',
        operationId: 'getRoot',
        tags: ['General'],
        responses: {
          '200': {
            description: 'Plain-text greeting',
            content: { 'text/plain': { schema: { type: 'string', example: 'AIVO API' } } },
          },
        },
      },
    },
    '/api/v1/auth/me': {
      get: {
        summary: 'Current user',
        operationId: 'getMe',
        tags: ['Auth'],
        responses: {
          '200': { description: 'Authenticated user' },
          '401': { description: 'Authentication required' },
        },
      },
    },
  },
} as const;

type Variables = { auth: ReturnType<typeof createAuth> };

export function createApp(env: ApiEnv, defaultBaseURL?: string) {
  const config = createAuthConfig(env, defaultBaseURL);
  const auth = createAuth(config);
  const app = new Hono<{ Bindings: ApiEnv; Variables: Variables }>();

  app.use('*', async (c, next) => {
    c.set('auth', auth);
    await next();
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
      allowMethods: ['GET', 'POST', 'DELETE', 'OPTIONS'],
      exposeHeaders: ['set-auth-token'],
    }),
  );

  // Always take the client IP from Cloudflare's trusted connection metadata.
  app.use('*', async (c, next) => {
    const headers = new Headers(c.req.raw.headers);
    headers.delete('cf-connecting-ip');
    const connectingIp = c.req.raw.cf?.connectingIp;
    if (typeof connectingIp === 'string' && connectingIp) {
      headers.set('cf-connecting-ip', connectingIp);
    }
    c.req.raw = new Request(c.req.raw, { headers });
    await next();
  });

  app.all('/api/auth/*', (c) => c.get('auth').handler(c.req.raw));

  app.get('/api/v1/auth/me', async (c) => {
    const session = await resolveSession(c.get('auth'), c.req.raw.headers);
    if (!session) return authErrorResponse('UNAUTHENTICATED', 'Authentication required', 401);
    return c.json({ user: session.user });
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
      await c.get('auth').api.revokeSession({
        headers: c.req.raw.headers,
        body: { token: target.token },
      });
      return c.body(null, 204);
    } catch {
      return authErrorResponse('INTERNAL_ERROR', 'Unable to revoke session.', 500);
    }
  });

  app.post('/api/v1/auth/logout', async (c) => {
    const session = await resolveSession(c.get('auth'), c.req.raw.headers);
    if (!session) return authErrorResponse('UNAUTHENTICATED', 'Authentication required', 401);
    try {
      const result = await c.get('auth').api.signOut({ headers: c.req.raw.headers });
      return c.json({ success: true });
    } catch {
      return authErrorResponse('INTERNAL_ERROR', 'Unable to sign out.', 500);
    }
  });

  app.post('/api/v1/auth/otp/send', async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = emailSchema.safeParse(
      body && typeof body === 'object' && 'email' in body ? body.email : undefined,
    );
    if (!parsed.success) {
      return authErrorResponse('VALIDATION_ERROR', 'Please enter a valid email address.', 400);
    }
    try {
      const result = await c.get('auth').api.sendVerificationOTP({
        body: { email: parsed.data, type: 'sign-in' },
        headers: c.req.raw.headers,
        asResponse: true,
      });
      if (!result.ok) {
        const payload = (await result.json().catch(() => null)) as { code?: string; message?: string } | null;
        if (result.status === 429 || payload?.message === 'Too many requests. Please try again later.') {
          return authErrorResponse('RATE_LIMITED', 'Too many attempts. Please try again later.', 429);
        }
        return mapBetterAuthError(payload?.code ?? result.status);
      }
      return c.json({ success: true });
    } catch (error) {
      return mapBetterAuthError(error);
    }
  });

  app.post('/api/v1/auth/otp/verify', async (c) => {
    const parsed = verifyOtpRequestSchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) {
      return authErrorResponse('VALIDATION_ERROR', 'Invalid verification code.', 400);
    }
    try {
      const result = await c.get('auth').api.signInEmailOTP({
        body: { email: parsed.data.email, otp: parsed.data.otp },
        headers: c.req.raw.headers,
        asResponse: true,
      });
      if (!result.ok) {
        const payload = (await result.json().catch(() => null)) as { code?: string; message?: string } | null;
        if (result.status === 429 || payload?.message === 'Too many requests. Please try again later.') {
          return authErrorResponse('RATE_LIMITED', 'Too many attempts. Please try again later.', 429);
        }
        return mapBetterAuthError(payload?.code ?? payload?.message ?? result.status);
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
    } catch (error) {
      return mapBetterAuthError(error);
    }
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
