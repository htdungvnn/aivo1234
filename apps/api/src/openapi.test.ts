import { describe, expect, it } from 'vitest';
import { openApiSpec } from './openapi.ts';

const HTTP_METHODS = ['get', 'post', 'put', 'patch', 'delete'] as const;
const V1_ROUTES = [
  'POST /api/v1/auth/otp/send',
  'POST /api/v1/auth/otp/verify',
  'POST /api/v1/auth/social',
  'GET /api/v1/auth/me',
  'GET /api/v1/auth/sessions',
  'DELETE /api/v1/auth/sessions/{id}',
  'POST /api/v1/auth/logout',
  'POST /api/v1/auth/terms-acceptance',
  'GET /api/v1/nutrition/day',
  'GET /api/v1/meals/plans',
  'PATCH /api/v1/meals/plans/{id}',
  'GET /api/v1/meals/search',
  'POST /api/v1/meals/analyze',
  'POST /api/v1/meals/logs',
  'PATCH /api/v1/meals/logs/{id}',
  'DELETE /api/v1/meals/logs/{id}',
] as const;
const BETTER_AUTH_ROUTES = [
  'GET /api/auth/ok',
  'GET /api/auth/get-session',
  'GET /api/auth/list-sessions',
  'POST /api/auth/revoke-session',
  'POST /api/auth/sign-out',
  'POST /api/auth/email-otp/send-verification-otp',
  'POST /api/auth/sign-in/email-otp',
  'POST /api/auth/sign-in/social',
] as const;
const GENERAL_ROUTES = ['GET /', 'GET /openapi.json', 'GET /docs'] as const;

const operations = new Set<string>();
for (const [path, item] of Object.entries(openApiSpec.paths)) {
  for (const method of HTTP_METHODS) {
    if (item?.[method]) operations.add(`${method.toUpperCase()} ${path}`);
  }
}

describe('OpenAPI specification', () => {
  it('documents every registered route', () => {
    for (const route of [...GENERAL_ROUTES, ...V1_ROUTES, ...BETTER_AUTH_ROUTES]) {
      expect(operations.has(route), `Missing OpenAPI operation: ${route}`).toBe(true);
    }
    expect(operations.size).toBe(GENERAL_ROUTES.length + V1_ROUTES.length + BETTER_AUTH_ROUTES.length);
    expect(openApiSpec.paths['/api/auth/*']).toBeUndefined();
  });

  it('provides operation metadata and responses for every operation', () => {
    for (const [path, item] of Object.entries(openApiSpec.paths)) {
      for (const method of HTTP_METHODS) {
        const operation = item?.[method];
        if (!operation) continue;
        expect(operation, `${method} ${path}`).toMatchObject({
          operationId: expect.any(String),
          tags: expect.arrayContaining([expect.any(String)]),
          responses: expect.any(Object),
        });
        expect(Object.keys(operation.responses ?? {}).length).toBeGreaterThan(0);
      }
    }
  });

  it('uses only resolvable component references', () => {
    const collectRefs = (value: unknown): string[] => {
      if (Array.isArray(value)) return value.flatMap(collectRefs);
      if (value && typeof value === 'object') {
        return Object.entries(value).flatMap(([key, entry]) =>
          key === '$ref' && typeof entry === 'string' ? [entry] : collectRefs(entry),
        );
      }
      return [];
    };

    const refs = collectRefs(openApiSpec);
    expect(refs.length).toBeGreaterThan(0);
    for (const ref of refs) {
      expect(ref.startsWith('#/components/')).toBe(true);
      const resolved = ref
        .slice(2)
        .split('/')
        .reduce<unknown>((node, segment) => {
          if (node && typeof node === 'object' && segment in node) {
            return (node as Record<string, unknown>)[segment];
          }
          return undefined;
        }, openApiSpec);
      expect(resolved, `Unresolved reference: ${ref}`).toBeDefined();
    }
  });
});
