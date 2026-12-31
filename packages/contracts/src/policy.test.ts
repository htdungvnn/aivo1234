import { describe, expect, it } from 'vitest';
import {
  DRAFT_BANNER_TEXT,
  FAQ_SECTIONS,
  POLICY_ROUTES,
  PRIVACY_META,
  PRIVACY_SECTIONS,
  TERMS_META,
  TERMS_SECTIONS,
  TERMS_VERSION,
  recordTermsAcceptanceRequestSchema,
} from './policy';

describe('policy contracts', () => {
  it('defines the four public routes', () => {
    expect(POLICY_ROUTES).toEqual({
      faq: '/faq',
      support: '/support',
      privacyPolicy: '/privacy-policy',
      termsOfService: '/terms-of-service',
    });
  });

  it('keeps legal placeholders and draft language unedited', () => {
    expect(JSON.stringify([PRIVACY_META, PRIVACY_SECTIONS, TERMS_META, TERMS_SECTIONS])).toContain('[PUBLICATION DATE]');
    expect(JSON.stringify([PRIVACY_META, TERMS_META, PRIVACY_SECTIONS, TERMS_SECTIONS])).toContain('[LEGAL ENTITY NAME');
    expect(DRAFT_BANNER_TEXT).toContain('Draft');
  });

  it('validates terms acceptance evidence', () => {
    expect(
      recordTermsAcceptanceRequestSchema.safeParse({
        termsVersion: TERMS_VERSION,
        evidence: 'web-login-checkbox',
      }).success,
    ).toBe(true);
    expect(recordTermsAcceptanceRequestSchema.safeParse({ termsVersion: '', evidence: 'x' }).success).toBe(false);
    expect(
      recordTermsAcceptanceRequestSchema.safeParse({ termsVersion: TERMS_VERSION, evidence: '' }).success,
    ).toBe(false);
  });
});
