
export type { Locale, MessageParams } from './types';
export type { PolicySection, FaqItem, FaqSection } from './policy-content';
export type { MessageKey } from './messages';
export { DEFAULT_LOCALE, LOCALES, LOCALE_STORAGE_KEY, isLocale, resolveLocale } from './types';
export { MESSAGES, translate } from './messages';
export { POLICY_CONTENT, getPolicyContent, type LocalizedPolicyContent } from './policy-content';
export { LANDING_CONTENT, getLandingContent } from './landing-content';
