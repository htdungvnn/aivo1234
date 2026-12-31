import fs from 'node:fs/promises';
import { TERMS_ACCEPTANCE_EVIDENCE, TERMS_VERSION } from '@aivo/contracts';
import { Miniflare } from 'miniflare';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

const testSecret = 'aivo-test-secret-0123456789abcdef';
const emailRegex = /Your AIVO code is (\d{6})\./;

interface SentEmail {
  messageId: string;
  to: string[];
  from: string;
  subject: string;
  text?: string;
  html?: string;
  raw?: string;
}

declare global {
  interface Request {
    cf?: { connectingIp?: string };
  }
}

let mf: Miniflare;
let db: D1Database;

async function workerOptions() {
  const bundleDir = '.cloudflare/output/v1/workers/default/bundle';
  const bundle = await fs.readFile(`${bundleDir}/index.js`, 'utf8');
  const modules: Record<string, { type: 'esm'; contents: string }> = {};
  for (const file of await fs.readdir(`${bundleDir}/assets`)) {
    modules[`assets/${file}`] = {
      type: 'esm',
      contents: await fs.readFile(`${bundleDir}/assets/${file}`, 'utf8'),
    };
  }
  modules['index.js'] = {
    type: 'esm',
    contents: bundle,
  };
  return {
    workers: [
      {
        config: {
          name: 'api',
          compatibilityDate: '2026-12-17',
          compatibilityFlags: ['nodejs_compat'],
          manifest: {
            mainModule: 'index.js',
            modules,
          },
          env: {
            NODE_ENV: { type: 'json' as const, value: 'production' },
            BETTER_AUTH_SECRET: { type: 'json' as const, value: testSecret },
            BETTER_AUTH_URL: { type: 'json' as const, value: 'https://api.aivo.test' },
            ALLOWED_ORIGINS: { type: 'json' as const, value: 'https://aivo.app,exp://localhost:8081' },
            EMAIL_FROM: { type: 'json' as const, value: 'noreply@aivo.website' },
            DB: { type: 'd1' as const, name: 'aivo-auth-test' },
            EMAIL: { type: 'send-email' as const, allowedSenderAddresses: ['noreply@aivo.website'] },
            GOOGLE_CLIENT_ID: { type: 'json' as const, value: 'test-google-client-id' },
            GOOGLE_CLIENT_SECRET: { type: 'json' as const, value: 'test-google-client-secret' },
          },
        },
      },
    ],
  };
}

async function startMiniflare() {
  const options = await workerOptions();
  const instance = new Miniflare(options);
  await instance.ready;
  return instance;
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  const response = await mf.dispatchFetch(`https://api.aivo.test${path}`, {
    ...init,
    headers: {
      host: 'api.aivo.test',
      ...init?.headers,
    },
    cf: { connectingIp: `203.0.113.${20 + (connectingIpCounter % 200)}` },
  } as RequestInit & { cf: { connectingIp: string } });
  return new Response(response.body, { status: response.status, headers: response.headers });
}

async function emailStore(): Promise<{
  listSent(cursor?: string, limit?: number, worker?: string): Promise<{ items: SentEmail[] }>;
  findSent(id: string, worker?: string): Promise<SentEmail | undefined>;
  clear(): Promise<void>;
}> {
  const proxy = (await mf._getProxyClient()) as unknown as {
    env: {
      MINIFLARE_EMAIL_STORE: {
        listSent: (...args: unknown[]) => Promise<{ items: SentEmail[] }>;
        findSent: (...args: unknown[]) => Promise<SentEmail | undefined>;
        clear: () => Promise<void>;
      };
    };
  };
  return proxy.env.MINIFLARE_EMAIL_STORE;
}

async function sentEmails(): Promise<SentEmail[]> {
  const result = await (await emailStore()).listSent(undefined, 100, 'api');
  return result.items;
}

async function sentEmailBody(message: SentEmail): Promise<string> {
  const full = await (await emailStore()).findSent(message.messageId.replace(/^<|>$/g, ''), 'api');
  return full?.raw ?? full?.text ?? '';
}

let connectingIpCounter = 0;

async function sendOtp(email: string): Promise<Response> {
  connectingIpCounter += 1;
  return request('/api/v1/auth/otp/send', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': `203.0.113.${20 + (connectingIpCounter % 200)}` },
    body: JSON.stringify({ email, type: 'sign-in' }),
  });
}

async function latestOtp(email: string): Promise<string> {
  const messages = await sentEmails();
  const message = messages.find((item) => item.to.includes(email));
  if (!message) throw new Error(`No OTP email delivered to ${email}`);
  const text = await sentEmailBody(message);
  const match = emailRegex.exec(text);
  if (!match) throw new Error(`OTP email text did not contain a 6-digit code: ${JSON.stringify(text).slice(0, 800)}`);
  return match[1]!;
}

async function verifyOtp(email: string, otp: string, headers?: HeadersInit): Promise<Response> {
  return request('/api/v1/auth/otp/verify', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': `203.0.113.${20 + (connectingIpCounter % 200)}`, ...headers },
    body: JSON.stringify({ email, otp }),
  });
}

async function signInWithOtp(email: string, headers?: HeadersInit): Promise<Response> {
  const send = await sendOtp(email);
  expect(send.status).toBe(200);
  return verifyOtp(email, await latestOtp(email), headers);
}

function bearerHeaders(token: string): HeadersInit {
  return { authorization: `Bearer ${token}` };
}

describe('auth API integration (Cloudflare workerd + D1)', () => {
  beforeAll(async () => {
    mf = await startMiniflare();
    db = await mf.getD1Database('DB', 'api');
    for (const file of [
      'migrations/0001_better_auth.sql',
      'migrations/0002_terms_acceptance.sql',
      'migrations/0003_meal.sql',
    ]) {
      const schema = await fs.readFile(file, 'utf8');
      const statements = schema
        .replace(/--[^\n]*/g, '')
        .split(';')
        .map((statement) => statement.trim())
        .filter(Boolean);
      for (const statement of statements) {
        await db.prepare(statement).run();
      }
    }
  }, 60000);

  afterAll(async () => {
    await mf?.dispose();
  });

  beforeEach(async () => {
    await (await emailStore()).clear();
    await db.prepare('DELETE FROM "rateLimit"').run();
    await db.prepare('DELETE FROM "verification"').run();
    await db.prepare('DELETE FROM "session"').run();
    await db.prepare('DELETE FROM "termsAcceptance"').run();
    await db.prepare('DELETE FROM "account"').run();
    await db.prepare('DELETE FROM "user"').run();
  });

  it('delivers exactly one OTP email per accepted send request', async () => {
    const response = await sendOtp('new-user@example.com');

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ success: true });
    const emails = await sentEmails();
    expect(emails).toHaveLength(1);
    expect(emails[0]).toMatchObject({
      from: 'noreply@aivo.website',
      to: ['new-user@example.com'],
    });
    expect(await latestOtp('new-user@example.com')).toMatch(/^\d{6}$/);
  });

  it('rejects invalid email and OTP format before hitting the auth service', async () => {
    const invalidEmail = await sendOtp('not-an-email');
    expect(invalidEmail.status).toBe(400);
    expect((await invalidEmail.json()).error.code).toBe('VALIDATION_ERROR');

    const invalidOtp = await verifyOtp('new-user@example.com', '12ab56');
    expect(invalidOtp.status).toBe(400);
    expect((await invalidOtp.json()).error.code).toBe('VALIDATION_ERROR');
    expect(await sentEmails()).toHaveLength(0);
  });

  it('creates a verified user and revocable session only after valid OTP verification', async () => {
    const wrong = await verifyOtp('new-user@example.com', '000000');
    expect(wrong.status).toBe(400);
    expect((await wrong.json()).error.code).toBe('INVALID_CREDENTIALS');

    const signIn = await signInWithOtp('new-user@example.com', {
      'x-forwarded-for': '198.51.100.1',
    });
    expect(signIn.status).toBe(200);
    const body = (await signIn.json()) as {
      user: { email: string; emailVerified: boolean; displayName: string };
      token: string;
    };
    expect(body.user.email).toBe('new-user@example.com');
    expect(body.user.emailVerified).toBe(true);
    expect(body.token).toBeTruthy();

    const cookie = signIn.headers.get('set-cookie');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');

    const me = await request('/api/v1/auth/me', { headers: bearerHeaders(body.token) });
    expect(me.status).toBe(200);
    expect((await me.json()).user.email).toBe('new-user@example.com');

    const meWithCookie = await request('/api/v1/auth/me', {
      headers: { cookie: cookie!.split(';')[0]! },
    });
    expect(meWithCookie.status).toBe(200);

    const logout = await request('/api/v1/auth/logout', {
      method: 'POST',
      headers: bearerHeaders(body.token),
    });
    expect(logout.status).toBe(200);

    const afterLogout = await request('/api/v1/auth/me', { headers: bearerHeaders(body.token) });
    expect(afterLogout.status).toBe(401);
    expect((await afterLogout.json()).error.code).toBe('UNAUTHENTICATED');
  });

  it('does not trust client-supplied connecting IP for rate limiting', async () => {
    const first = await sendOtp('rate@example.com');
    expect(first.status).toBe(200);

    const spoof = await request('/api/v1/auth/otp/send', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'cf-connecting-ip': '198.51.100.99',
        'x-forwarded-for': '198.51.100.99',
      },
      body: JSON.stringify({ email: 'other@example.com', type: 'sign-in' }),
    });
    expect(spoof.status).toBe(429);
    expect((await spoof.json()).error.code).toBe('RATE_LIMITED');
    expect(await sentEmails()).toHaveLength(1);
  });

  it('separates sessions and supports current-session-only logout', async () => {
    const firstSignIn = await signInWithOtp('two-sessions@example.com');
    const firstBody = (await firstSignIn.json()) as { token: string };
    const secondSignIn = await signInWithOtp('two-sessions@example.com');
    const secondBody = (await secondSignIn.json()) as { token: string };
    expect(firstBody.token).not.toBe(secondBody.token);

    const list = await request('/api/v1/auth/sessions', {
      headers: bearerHeaders(firstBody.token),
    });
    expect(list.status).toBe(200);
    const listed = (await list.json()).sessions as Array<{ id: string; current: boolean }>;
    expect(listed).toHaveLength(2);
    expect(listed.filter((item) => item.current)).toHaveLength(1);

    const logout = await request('/api/v1/auth/logout', {
      method: 'POST',
      headers: bearerHeaders(firstBody.token),
    });
    expect(logout.status).toBe(200);

    expect((await request('/api/v1/auth/me', { headers: bearerHeaders(firstBody.token) })).status).toBe(401);
    expect((await request('/api/v1/auth/me', { headers: bearerHeaders(secondBody.token) })).status).toBe(200);
  });

  it('prevents one session from revoking another session', async () => {
    const firstSignIn = await signInWithOtp('revoke@example.com');
    const firstToken = ((await firstSignIn.json()) as { token: string }).token;
    const secondSignIn = await signInWithOtp('revoke@example.com');
    const secondToken = ((await secondSignIn.json()) as { token: string }).token;

    const sessionsResponse = await request('/api/v1/auth/sessions', {
      headers: bearerHeaders(firstToken),
    });
    const sessions = ((await sessionsResponse.json()) as { sessions: Array<{ id: string; current: boolean }> }).sessions;
    const otherSession = sessions.find((item) => !item.current);
    expect(otherSession).toBeDefined();

    const forbidden = await request(`/api/v1/auth/sessions/${otherSession!.id}`, {
      method: 'DELETE',
      headers: bearerHeaders(firstToken),
    });
    expect(forbidden.status).toBe(403);
    expect((await forbidden.json()).error.code).toBe('FORBIDDEN');

    const allowed = await request(`/api/v1/auth/sessions/${otherSession!.id}`, {
      method: 'DELETE',
      headers: bearerHeaders(secondToken),
    });
    expect(allowed.status).toBe(204);
    expect((await request('/api/v1/auth/me', { headers: bearerHeaders(secondToken) })).status).toBe(401);
  });

  it('allows mobile Expo and deep-link origins for OTP requests', async () => {
    for (const origin of ['exp://localhost:8081', 'aivo://']) {
      const preflight = await request('/api/v1/auth/otp/send', {
        method: 'OPTIONS',
        headers: {
          Origin: origin,
          'Access-Control-Request-Method': 'POST',
          'Access-Control-Request-Headers': 'content-type',
        },
      });
      expect(preflight.status).toBe(204);
      expect(preflight.headers.get('access-control-allow-origin')).toBe(origin);
    }
  });

  it('accepts the Expo deep-link callbackURL for mobile social sign-in', async () => {
    const response = await request('/api/auth/sign-in/social', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'exp://localhost:8081',
        'expo-origin': 'aivo://',
      },
      body: JSON.stringify({ provider: 'google', callbackURL: 'aivo:///' }),
    });
    expect(response.status).toBe(200);
    const body = (await response.json()) as { redirect: boolean; url?: string };
    expect(body.redirect).toBe(true);
    expect(body.url).toContain('accounts.google.com');
    expect(response.headers.get('access-control-allow-origin')).toBe('exp://localhost:8081');
  });

  it('returns PROVIDER_UNAVAILABLE when a social provider is not configured', async () => {
    const response = await request('/api/v1/auth/social', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ provider: 'facebook' }),
    });
    expect(response.status).toBe(503);
    expect((await response.json()).error.code).toBe('PROVIDER_UNAVAILABLE');
  });

  it('records terms acceptance evidence for the authenticated user only once per version', async () => {
    const signIn = await signInWithOtp('terms@example.com');
    const signInBody = (await signIn.json()) as { token: string; user: { id: string } };
    const token = signInBody.token;

    const first = await request('/api/v1/auth/terms-acceptance', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...bearerHeaders(token) },
      body: JSON.stringify({ termsVersion: TERMS_VERSION, evidence: TERMS_ACCEPTANCE_EVIDENCE }),
    });
    expect(first.status).toBe(200);
    const firstBody = (await first.json()) as { acceptance: { userId: string; termsVersion: string; acceptedAt: string } };
    expect(firstBody.acceptance.userId).toBe(signInBody.user.id);
    expect(firstBody.acceptance.termsVersion).toBe(TERMS_VERSION);
    expect(Date.parse(firstBody.acceptance.acceptedAt)).not.toBeNaN();

    const second = await request('/api/v1/auth/terms-acceptance', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...bearerHeaders(token) },
      body: JSON.stringify({ termsVersion: TERMS_VERSION, evidence: TERMS_ACCEPTANCE_EVIDENCE }),
    });
    expect(second.status).toBe(200);
    const rows = await db.prepare('SELECT * FROM "termsAcceptance"').all();
    expect(rows.results).toHaveLength(1);
  });

  it('scopes terms acceptance evidence to each authenticated user', async () => {
    const signInA = await signInWithOtp('terms-owner-a@example.com');
    const signInB = await signInWithOtp('terms-owner-b@example.com');
    const [a, b] = (await Promise.all([signInA.json(), signInB.json()])) as Array<{
      token: string;
      user: { id: string };
    }>;

    const recordA = await request('/api/v1/auth/terms-acceptance', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...bearerHeaders(a.token) },
      body: JSON.stringify({ termsVersion: TERMS_VERSION, evidence: TERMS_ACCEPTANCE_EVIDENCE }),
    });
    expect(recordA.status).toBe(200);
    const bodyA = (await recordA.json()) as { acceptance: { userId: string } };
    expect(bodyA.acceptance.userId).toBe(a.user.id);

    const recordB = await request('/api/v1/auth/terms-acceptance', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...bearerHeaders(b.token) },
      body: JSON.stringify({ termsVersion: TERMS_VERSION, evidence: TERMS_ACCEPTANCE_EVIDENCE }),
    });
    expect(recordB.status).toBe(200);
    const bodyB = (await recordB.json()) as { acceptance: { userId: string; evidence: string } };
    expect(bodyB.acceptance.userId).toBe(b.user.id);
    expect(bodyB.acceptance.evidence).toBe(TERMS_ACCEPTANCE_EVIDENCE);

    const rows = (await db.prepare('SELECT * FROM "termsAcceptance"').all()).results as Array<{
      userId: string;
      evidence: string;
    }>;
    expect(rows).toHaveLength(2);
    expect(rows.find((row) => row.userId === a.user.id)?.evidence).toBe(TERMS_ACCEPTANCE_EVIDENCE);
    expect(rows.find((row) => row.userId === b.user.id)?.evidence).toBe(TERMS_ACCEPTANCE_EVIDENCE);
  });

  it('rejects invalid or unauthenticated terms acceptance requests', async () => {
    const noAuth = await request('/api/v1/auth/terms-acceptance', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ termsVersion: TERMS_VERSION, evidence: TERMS_ACCEPTANCE_EVIDENCE }),
    });
    expect(noAuth.status).toBe(401);

    const signIn = await signInWithOtp('terms-invalid@example.com');
    const token = ((await signIn.json()) as { token: string }).token;
    const invalid = await request('/api/v1/auth/terms-acceptance', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...bearerHeaders(token) },
      body: JSON.stringify({ termsVersion: '', evidence: '' }),
    });
    expect(invalid.status).toBe(400);
    expect((await invalid.json()).error.code).toBe('VALIDATION_ERROR');
  });
});
