import { describe, expect, it } from 'vitest';
import { createAuthConfig, MOBILE_APP_SCHEME } from './config.ts';
import type { ApiEnv } from '../env.ts';

function env(allowedOrigins: string): ApiEnv {
  return {
    DB: {} as D1Database,
    EMAIL: { send: async () => {} },
    BETTER_AUTH_SECRET: 'test-secret',
    ALLOWED_ORIGINS: allowedOrigins,
  };
}

describe('createAuthConfig', () => {
  it('trusts 127.0.0.1 dev origins alongside configured localhost origins', () => {
    const config = createAuthConfig(env('http://localhost:5173,http://localhost:5174,exp://localhost:8081'));
    expect(config.allowedOrigins).toContain('http://127.0.0.1:5173');
    expect(config.allowedOrigins).toContain('http://127.0.0.1:5174');
    expect(config.allowedOrigins).toContain('http://localhost:5173');
    expect(config.allowedOrigins).toContain('exp://localhost:8081');
  });

  it('does not derive loopback origins for production URLs', () => {
    const config = createAuthConfig(env('https://aivo.website,https://api.aivo.website'));
    expect(config.allowedOrigins).toEqual([
      'https://aivo.website',
      'https://api.aivo.website',
      `${MOBILE_APP_SCHEME}://`,
      'exp://localhost:8081',
    ]);
  });

  it('always trusts the mobile deep-link scheme for OAuth callbacks', () => {
    const config = createAuthConfig(env('https://aivo.website'));
    expect(config.allowedOrigins).toContain(`${MOBILE_APP_SCHEME}://`);
    expect(config.allowedOrigins).toContain('exp://localhost:8081');
  });
});
