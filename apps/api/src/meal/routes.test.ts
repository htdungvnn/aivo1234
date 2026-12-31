import http from 'node:http';
import fs from 'node:fs/promises';
import { Miniflare } from 'miniflare';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

const testSecret = 'aivo-test-secret-0123456789abcdef';
const emailRegex = /Your AIVO code is (\d{6})\./;
const validImage = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAA==';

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
let aiProxy: http.Server;
let connectingIpCounter = 0;
let aiMode: 'valid' | 'invalid' = 'valid';

const mockAnalysis = {
  title: 'Grilled Salmon & Quinoa',
  foods: [{ name: 'Salmon', estimatedGrams: 180 }, { name: 'Quinoa', estimatedGrams: 150 }],
  nutrition: { calories: 540, proteinGrams: 42, carbsGrams: 38, fatGrams: 24 },
};

async function startAiProxy(): Promise<{ server: http.Server; port: number }> {
  const server = http.createServer((req, res) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: Buffer) => chunks.push(chunk));
    req.on('end', () => {
      const payload = Buffer.concat(chunks).toString('utf8');
      const model = req.headers['mf-header-cf-consn-model-id'];
      if (req.method !== 'POST' || model !== '@cf/meta/llama-3.2-11b-vision-instruct' || !payload.includes('image')) {
        res.writeHead(400, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ error: 'Invalid Workers AI request' }));
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({
        response: aiMode === 'invalid' ? 'not-json' : JSON.stringify(mockAnalysis),
      }));
    });
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Unable to start AI proxy');
  return { server, port: address.port };
}

async function workerOptions(aiProxyPort: number) {
  const bundleDir = '.cloudflare/output/v1/workers/default/bundle';
  const bundle = await fs.readFile(`${bundleDir}/index.js`, 'utf8');
  const modules: Record<string, { type: 'esm'; contents: string }> = {};
  for (const file of await fs.readdir(`${bundleDir}/assets`)) {
    modules[`assets/${file}`] = {
      type: 'esm',
      contents: await fs.readFile(`${bundleDir}/assets/${file}`, 'utf8'),
    };
  }
  modules['index.js'] = { type: 'esm', contents: bundle };
  return {
    workers: [
      {
        config: {
          name: 'api',
          compatibilityDate: '2026-12-17',
          compatibilityFlags: ['nodejs_compat'],
          manifest: { mainModule: 'index.js', modules },
          env: {
            NODE_ENV: { type: 'json' as const, value: 'production' },
            BETTER_AUTH_SECRET: { type: 'json' as const, value: testSecret },
            BETTER_AUTH_URL: { type: 'json' as const, value: 'https://api.aivo.test' },
            ALLOWED_ORIGINS: { type: 'json' as const, value: 'https://aivo.app,exp://localhost:8081' },
            EMAIL_FROM: { type: 'json' as const, value: 'noreply@aivo.website' },
            DB: { type: 'd1' as const, name: 'aivo-meal-test' },
            EMAIL: { type: 'send-email' as const, allowedSenderAddresses: ['noreply@aivo.website'] },
            AI: { type: 'ai' as const, dev: { remote: true } },
          },
        },
        // Miniflare's AI binding requires a URL object to enable its remote proxy.
        dev: { remoteProxyConnectionString: new URL(`http://127.0.0.1:${aiProxyPort}/ai-proxy`) },
      },
    ],
  };
}

async function startMiniflare(): Promise<Miniflare> {
  const proxy = await startAiProxy();
  aiProxy = proxy.server;
  return new Miniflare(await workerOptions(proxy.port));
}

async function request(path: string, init?: RequestInit): Promise<Response> {
  const response = await mf.dispatchFetch(`https://api.aivo.test${path}`, {
    ...init,
    headers: { host: 'api.aivo.test', ...init?.headers },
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

async function latestOtp(email: string): Promise<string> {
  const { items } = await (await emailStore()).listSent(undefined, 100, 'api');
  const message = items.find((item) => item.to.includes(email));
  if (!message) throw new Error(`No OTP email delivered to ${email}`);
  const full = await (await emailStore()).findSent(message.messageId.replace(/^<|>$/g, ''), 'api');
  const text = full?.raw ?? full?.text ?? '';
  const match = emailRegex.exec(text);
  if (!match) throw new Error(`OTP email missing code: ${text.slice(0, 500)}`);
  return match[1]!;
}

function jsonHeaders(token: string): HeadersInit {
  return { 'content-type': 'application/json', authorization: `Bearer ${token}` };
}

async function signIn(email: string): Promise<string> {
  connectingIpCounter += 1;
  const send = await request('/api/v1/auth/otp/send', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, type: 'sign-in' }),
  });
  expect(send.status).toBe(200);
  const verify = await request('/api/v1/auth/otp/verify', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, otp: await latestOtp(email) }),
  });
  expect(verify.status).toBe(200);
  return ((await verify.json()) as { token: string }).token;
}

describe('meal API integration (Cloudflare workerd + D1)', () => {
  beforeAll(async () => {
    mf = await startMiniflare();
    await mf.ready;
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
      for (const statement of statements) await db.prepare(statement).run();
    }
  }, 60000);

  afterAll(async () => {
    await mf?.dispose();
  });

  beforeEach(async () => {
    aiMode = 'valid';
    await (await emailStore()).clear();
    await db.prepare('DELETE FROM "rateLimit"').run();
    await db.prepare('DELETE FROM "verification"').run();
    await db.prepare('DELETE FROM "session"').run();
    await db.prepare('DELETE FROM "mealLog"').run();
    await db.prepare('DELETE FROM "mealPlan"').run();
    await db.prepare('DELETE FROM "aiFoodAnalysis"').run();
    await db.prepare('DELETE FROM "account"').run();
    await db.prepare('DELETE FROM "user"').run();
  });

  it('requires authentication for every meal endpoint', async () => {
    const endpoints = [
      ['GET', '/api/v1/nutrition/day'],
      ['GET', '/api/v1/meals/plans'],
      ['PATCH', '/api/v1/meals/plans/p1'],
      ['POST', '/api/v1/meals/analyze'],
      ['POST', '/api/v1/meals/logs'],
      ['PATCH', '/api/v1/meals/logs/l1'],
      ['DELETE', '/api/v1/meals/logs/l1'],
      ['GET', '/api/v1/meals/search?q=apple'],
    ] as const;
    for (const [method, path] of endpoints) {
      const response = await request(path, {
        method,
        headers: { 'content-type': 'application/json' },
        body: method === 'GET' || method === 'DELETE' ? undefined : '{}',
      });
      expect(response.status).toBe(401);
    }
  });

  it('returns default targets, 4 plans, and empty consumed for a new day', async () => {
    const token = await signIn('meal-day@example.com');
    const response = await request('/api/v1/nutrition/day?date=2026-12-31', {
      headers: { authorization: `Bearer ${token}` },
    });
    expect(response.status).toBe(200);
    const body = await response.json() as {
      targets: Record<string, number>; consumed: Record<string, number>;
      remainingCalories: number; plans: unknown[]; logs: unknown[]; pendingAnalyses: unknown[];
    };
    expect(body.targets).toEqual({ calories: 2100, proteinGrams: 150, carbsGrams: 210, fatGrams: 65 });
    expect(body.consumed).toEqual({ calories: 0, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 });
    expect(body.remainingCalories).toBe(2100);
    expect(body.plans).toHaveLength(4);
  });

  it('counts only meal logs, handles over-target and search', async () => {
    const token = await signIn('meal-log@example.com');
    const create = await request('/api/v1/meals/logs', {
      method: 'POST',
      headers: jsonHeaders(token),
      body: JSON.stringify({
        mealType: 'lunch',
        name: 'Grilled Chicken',
        nutrition: { calories: 2500, proteinGrams: 160, carbsGrams: 220, fatGrams: 80 },
        loggedAt: '2026-12-31T12:00:00.000Z',
      }),
    });
    expect(create.status).toBe(201);
    const { log } = await create.json() as { log: { id: string } };

    const summary = await (await request('/api/v1/nutrition/day?date=2026-12-31', {
      headers: { authorization: `Bearer ${token}` },
    })).json() as { consumed: { calories: number }; remainingCalories: number; calorieProgress: number };
    expect(summary.consumed.calories).toBe(2500);
    expect(summary.remainingCalories).toBe(-400);
    expect(summary.calorieProgress).toBe(1);

    const patch = await request(`/api/v1/meals/logs/${log.id}`, {
      method: 'PATCH',
      headers: jsonHeaders(token),
      body: JSON.stringify({ nutrition: { calories: 420, proteinGrams: 34, carbsGrams: 46, fatGrams: 11 } }),
    });
    expect(patch.status).toBe(200);
    const afterPatch = await (await request('/api/v1/nutrition/day?date=2026-12-31', {
      headers: { authorization: `Bearer ${token}` },
    })).json() as { consumed: { calories: number } };
    expect(afterPatch.consumed.calories).toBe(420);

    const del = await request(`/api/v1/meals/logs/${log.id}`, {
      method: 'DELETE',
      headers: { authorization: `Bearer ${token}` },
    });
    expect(del.status).toBe(204);
    const afterDelete = await (await request('/api/v1/nutrition/day?date=2026-12-31', {
      headers: { authorization: `Bearer ${token}` },
    })).json() as { consumed: { calories: number } };
    expect(afterDelete.consumed.calories).toBe(0);

    const search = await (await request('/api/v1/meals/search?q=SALMON', {
      headers: { authorization: `Bearer ${token}` },
    })).json() as { items: Array<{ name: string }> };
    expect(search.items.length).toBeGreaterThan(0);
    expect(search.items.every((item) => item.name.toLowerCase().includes('salmon'))).toBe(true);
  });

  it('updates plan status and prevents duplicate confirm & log', async () => {
    const token = await signIn('meal-confirm@example.com');
    const plans = ((await (await request('/api/v1/meals/plans?date=2026-12-31', {
      headers: { authorization: `Bearer ${token}` },
    })).json()) as { plans: Array<{ id: string; mealType: string }> }).plans;
    const dinner = plans.find((p) => p.mealType === 'dinner')!;
    const skipped = await request(`/api/v1/meals/plans/${dinner.id}`, {
      method: 'PATCH',
      headers: jsonHeaders(token),
      body: JSON.stringify({ status: 'skipped' }),
    });
    expect(skipped.status).toBe(200);
    expect(((await skipped.json()) as { plan: { status: string } }).plan.status).toBe('skipped');
    const restored = await request(`/api/v1/meals/plans/${dinner.id}`, {
      method: 'PATCH',
      headers: jsonHeaders(token),
      body: JSON.stringify({ status: 'planned' }),
    });
    expect(restored.status).toBe(200);

    aiMode = 'valid';
    const analyze = await request('/api/v1/meals/analyze', {
      method: 'POST',
      headers: jsonHeaders(token),
      body: JSON.stringify({ imageBase64: validImage, mealType: 'dinner' }),
    }, new MockAi() as unknown as Ai);
    expect(analyze.status).toBe(201);
    const { analysis } = await analyze.json() as { analysis: { id: string; status: string } };
    expect(analysis.status).toBe('pending');

    const beforeConfirm = await (await request('/api/v1/nutrition/day?date=2026-12-31', {
      headers: { authorization: `Bearer ${token}` },
    })).json() as { consumed: { calories: number }; pendingAnalyses: unknown[] };
    expect(beforeConfirm.consumed.calories).toBe(0);
    expect(beforeConfirm.pendingAnalyses).toHaveLength(1);

    const logPayload = {
      analysisId: analysis.id,
      mealType: 'dinner',
      name: 'Grilled Salmon & Quinoa',
      nutrition: { calories: 540, proteinGrams: 42, carbsGrams: 38, fatGrams: 24 },
    };
    const first = await request('/api/v1/meals/logs', {
      method: 'POST', headers: jsonHeaders(token), body: JSON.stringify(logPayload),
    });
    expect(first.status).toBe(201);
    const second = await request('/api/v1/meals/logs', {
      method: 'POST', headers: jsonHeaders(token), body: JSON.stringify(logPayload),
    });
    expect(second.status).toBe(409);
    expect(((await second.json()) as { error: { code: string } }).error.code).toBe('CONFLICT');

    const rows = await db.prepare('SELECT * FROM "mealLog" WHERE "analysisId" = ?').bind(analysis.id).all();
    expect(rows.results).toHaveLength(1);
    const afterConfirm = await (await request('/api/v1/nutrition/day?date=2026-12-31', {
      headers: { authorization: `Bearer ${token}` },
    })).json() as { consumed: { calories: number }; pendingAnalyses: unknown[] };
    expect(afterConfirm.consumed.calories).toBe(540);
    expect(afterConfirm.pendingAnalyses).toHaveLength(0);
  });

  it('scopes meal data to its owner', async () => {
    const tokenA = await signIn('owner-a@example.com');
    const tokenB = await signIn('owner-b@example.com');
    const created = await (await request('/api/v1/meals/logs', {
      method: 'POST', headers: jsonHeaders(tokenA),
      body: JSON.stringify({
        mealType: 'breakfast', name: 'Private Meal',
        nutrition: { calories: 300, proteinGrams: 20, carbsGrams: 30, fatGrams: 10 },
      }),
    })).json() as { log: { id: string } };

    const plansA = ((await (await request('/api/v1/meals/plans?date=2026-12-31', {
      headers: { authorization: `Bearer ${tokenA}` },
    })).json()) as { plans: Array<{ id: string }> }).plans;
    const planId = plansA[0]!.id;

    expect((await request(`/api/v1/meals/logs/${created.log.id}`, {
      method: 'PATCH', headers: jsonHeaders(tokenB), body: JSON.stringify({ name: 'Hijacked' }),
    })).status).toBe(404);
    expect((await request(`/api/v1/meals/logs/${created.log.id}`, {
      method: 'DELETE', headers: { authorization: `Bearer ${tokenB}` },
    })).status).toBe(404);
    expect((await request(`/api/v1/meals/plans/${planId}`, {
      method: 'PATCH', headers: jsonHeaders(tokenB), body: JSON.stringify({ status: 'skipped' }),
    })).status).toBe(404);

    const dayB = await (await request('/api/v1/nutrition/day?date=2026-12-31', {
      headers: { authorization: `Bearer ${tokenB}` },
    })).json() as { consumed: { calories: number } };
    expect(dayB.consumed.calories).toBe(0);
  });

  it('handles unavailable or invalid Workers AI without persisting analysis', async () => {
    const token = await signIn('meal-ai@example.com');
    const payload = { imageBase64: validImage, mealType: 'lunch' };

    const unavailable = await request('/api/v1/meals/analyze', {
      method: 'POST', headers: jsonHeaders(token), body: JSON.stringify(payload),
    });
    expect(unavailable.status).toBe(503);
    expect(((await unavailable.json()) as { error: { code: string } }).error.code).toBe('AI_UNAVAILABLE');

    aiMode = 'invalid';
    const invalid = await request('/api/v1/meals/analyze', {
      method: 'POST', headers: jsonHeaders(token), body: JSON.stringify(payload),
    }, new MockAi() as unknown as Ai);
    expect(invalid.status).toBe(502);
    expect(((await invalid.json()) as { error: { code: string } }).error.code).toBe('AI_INVALID_RESPONSE');

    const rows = await db.prepare('SELECT * FROM "aiFoodAnalysis"').all();
    expect(rows.results).toHaveLength(0);
  });

  it('rejects invalid payloads', async () => {
    const token = await signIn('meal-invalid@example.com');
    const badDate = await request('/api/v1/nutrition/day?date=2026-02-30', {
      headers: { authorization: `Bearer ${token}` },
    });
    expect(badDate.status).toBe(400);

    const negative = await request('/api/v1/meals/logs', {
      method: 'POST', headers: jsonHeaders(token),
      body: JSON.stringify({
        mealType: 'lunch', name: 'Bad',
        nutrition: { calories: -10, proteinGrams: 0, carbsGrams: 0, fatGrams: 0 },
      }),
    });
    expect(negative.status).toBe(400);

    const badImage = await request('/api/v1/meals/analyze', {
      method: 'POST', headers: jsonHeaders(token),
      body: JSON.stringify({ imageBase64: 'data:image/gif;base64,R0lGODlh' }),
    });
    expect(badImage.status).toBe(400);
  });
});
