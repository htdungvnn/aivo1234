import { describe, expect, it } from 'vitest';
import { DEFAULT_LOCALE, getPolicyContent } from './locales/index';
import {
  FAQ_SECTIONS,
  POLICY_ROUTES,
  PRIVACY_META,
  PRIVACY_SECTIONS,
  TERMS_META,
  TERMS_SECTIONS,
  TERMS_VERSION,
  TERMS_ACCEPTANCE_EVIDENCE,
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
    expect(getPolicyContent('en').draftBannerText).toContain('Draft');
    expect(getPolicyContent('vi').draftBannerText).toContain('Bản nháp');
  });

  it('validates terms acceptance evidence', () => {
    expect(
      recordTermsAcceptanceRequestSchema.safeParse({
        termsVersion: TERMS_VERSION,
        evidence: TERMS_ACCEPTANCE_EVIDENCE,
      }).success,
    ).toBe(true);
    expect(recordTermsAcceptanceRequestSchema.safeParse({ termsVersion: '', evidence: 'x' }).success).toBe(false);
    expect(
      recordTermsAcceptanceRequestSchema.safeParse({ termsVersion: TERMS_VERSION, evidence: 'other' }).success,
    ).toBe(false);
    expect(recordTermsAcceptanceRequestSchema.safeParse({ termsVersion: 'other', evidence: TERMS_ACCEPTANCE_EVIDENCE }).success).toBe(false);
  });
});
