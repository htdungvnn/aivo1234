import { afterEach, describe, expect, it, vi } from 'vitest';
import { getPolicyContent, POLICY_ROUTES, PRIVACY_SECTIONS, TERMS_SECTIONS, TERMS_VERSION } from '@aivo/contracts';
import { recordTermsAcceptance, verifySignInOtp } from '../lib/auth.ts';
import { viewFromPathname } from '../lib/policy-routing.ts';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('web policy behavior', () => {
  it('resolves the four public routes to their views', () => {
    expect(viewFromPathname(POLICY_ROUTES.faq)).toBe('faq');
    expect(viewFromPathname(POLICY_ROUTES.support)).toBe('support');
    expect(viewFromPathname(POLICY_ROUTES.privacyPolicy)).toBe('privacy-policy');
    expect(viewFromPathname(POLICY_ROUTES.termsOfService)).toBe('terms-of-service');
    expect(viewFromPathname('/')).toBe('landing');
  });

  it('blocks OTP verification before any network call when Terms are not accepted', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(verifySignInOtp('user@example.com', '123456', false)).rejects.toThrow(
      'Please accept the Terms of Service before signing in',
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('verifies OTP then records versioned acceptance evidence', async () => {
    const user = { id: 'user-1', email: 'user@example.com', emailVerified: true, displayName: 'User', avatarUrl: null };
    const fetchMock = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
      const url = String(input);
      if (url === '/api/v1/auth/otp/verify') return jsonResponse({ user, token: 'session-token' });
      if (url === '/api/v1/auth/terms-acceptance') {
        return jsonResponse({
          acceptance: {
            userId: user.id,
            termsVersion: TERMS_VERSION,
            acceptedAt: new Date().toISOString(),
            evidence: 'web-login-checkbox',
          },
        });
      }
      throw new Error(`Unexpected fetch ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(verifySignInOtp('user@example.com', '123456', true)).resolves.toEqual(user);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/v1/auth/otp/verify');
    expect(fetchMock.mock.calls[1]?.[0]).toBe('/api/v1/auth/terms-acceptance');
    expect(JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body))).toEqual({
      termsVersion: TERMS_VERSION,
      evidence: 'web-login-checkbox',
    });
  });

  it('does not complete sign-in when recording acceptance fails', async () => {
    const user = { id: 'user-1', email: 'user@example.com', emailVerified: true, displayName: 'User', avatarUrl: null };
    vi.stubGlobal('fetch', vi.fn(async (input: RequestInfo | URL) => {
      if (String(input) === '/api/v1/auth/otp/verify') return jsonResponse({ user, token: 'session-token' });
      return jsonResponse({ error: { code: 'INTERNAL_ERROR', message: 'Unable to record terms acceptance.' } }, 500);
    }));

    await expect(verifySignInOtp('user@example.com', '123456', true)).rejects.toThrow(
      'Unable to record terms acceptance.',
    );
  });

  it('keeps legal draft language and placeholders verbatim', () => {
    expect(getPolicyContent('en').draftBannerText).toContain('Draft');
    expect(getPolicyContent('vi').draftBannerText).toContain('Bản nháp');
    expect(JSON.stringify(PRIVACY_SECTIONS)).toContain('[INSERT RETENTION SCHEDULE]');
    expect(JSON.stringify(TERMS_SECTIONS)).toContain('[APPLICABLE JURISDICTION]');
  });

  it('records acceptance with the active terms version', async () => {
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, _init?: RequestInit) =>
      jsonResponse({
        acceptance: {
          userId: 'user-1',
          termsVersion: TERMS_VERSION,
          acceptedAt: new Date().toISOString(),
          evidence: 'web-login-checkbox',
        },
      }),
    );
    vi.stubGlobal('fetch', fetchMock);
    await recordTermsAcceptance(TERMS_VERSION);
    expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body))).toMatchObject({ termsVersion: TERMS_VERSION });
  });
});
