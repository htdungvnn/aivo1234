import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

async function requestedAuthUrl(): Promise<string> {
  const fetchMock = vi.fn().mockResolvedValue(new Response('{}', { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);
  const auth = await import('./auth.ts');
  await auth.authClient.getSession();
  return String(fetchMock.mock.calls[0]?.[0]);
}

describe('authClient baseURL', () => {
  it('routes web origin to API Worker origin', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_URL', 'https://aivo.website');
    expect(await requestedAuthUrl()).toContain('https://api.aivo.website/api/auth/get-session');
  });

  it('preserves an explicit API origin', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_URL', 'https://api.aivo.website');
    expect(await requestedAuthUrl()).toContain('https://api.aivo.website/api/auth/get-session');
  });

  it('uses relative auth path when VITE_API_URL is unset for local dev', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_API_URL', '');
    expect(await requestedAuthUrl()).toContain('/api/auth/get-session');
  });
});
