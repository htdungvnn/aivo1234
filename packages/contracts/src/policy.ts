import { z } from 'zod';

export const POLICY_ROUTES = {
  faq: '/faq',
  support: '/support',
  privacyPolicy: '/privacy-policy',
  termsOfService: '/terms-of-service',
} as const;

export const TERMS_VERSION = 'draft-2026-12-31';
export const TERMS_ACCEPTANCE_EVIDENCE = 'web-login-checkbox' as const;
export const SUPPORT_EMAIL = 'support@aivo.app';
export const DRAFT_BANNER_TEXT = getPolicyContent(DEFAULT_LOCALE).draftBannerText;
export const TERMS_CHECKBOX_LABEL = getPolicyContent(DEFAULT_LOCALE).termsCheckboxLabel;

import { DEFAULT_LOCALE, getPolicyContent } from './locales/index';

export {
  DEFAULT_LOCALE,
  LOCALES,
  LOCALE_STORAGE_KEY,
  MESSAGES,
  POLICY_CONTENT,
  getLandingContent,
  getPolicyContent,
  isLocale,
  resolveLocale,
  translate,
  type Locale,
  type MessageKey,
  type MessageParams,
  type LocalizedPolicyContent,
  type PolicySection,
  type FaqItem,
  type FaqSection,
} from './locales/index';

export const FAQ_SECTIONS = getPolicyContent(DEFAULT_LOCALE).faqSections;
export const SUPPORT_CATEGORIES = getPolicyContent(DEFAULT_LOCALE).supportCategories;
export const SUPPORT_NOTICES = getPolicyContent(DEFAULT_LOCALE).supportNotices;
export const PRIVACY_META = getPolicyContent(DEFAULT_LOCALE).privacyMeta;
export const PRIVACY_SECTIONS = getPolicyContent(DEFAULT_LOCALE).privacySections;
export const TERMS_META = getPolicyContent(DEFAULT_LOCALE).termsMeta;
export const TERMS_SECTIONS = getPolicyContent(DEFAULT_LOCALE).termsSections;
export const CONTEXTUAL_NOTICES = getPolicyContent(DEFAULT_LOCALE).contextualNotices;

export const recordTermsAcceptanceRequestSchema = z.object({
  termsVersion: z.literal(TERMS_VERSION),
  evidence: z.literal(TERMS_ACCEPTANCE_EVIDENCE),
});

export type RecordTermsAcceptanceRequest = z.infer<typeof recordTermsAcceptanceRequestSchema>;

export const termsAcceptanceSchema = z.object({
  userId: z.string(),
  termsVersion: z.string(),
  acceptedAt: z.string().datetime(),
  evidence: z.string(),
});

export type TermsAcceptance = z.infer<typeof termsAcceptanceSchema>;

export const recordTermsAcceptanceResponseSchema = z.object({
  acceptance: termsAcceptanceSchema,
});

export type RecordTermsAcceptanceResponse = z.infer<typeof recordTermsAcceptanceResponseSchema>;
