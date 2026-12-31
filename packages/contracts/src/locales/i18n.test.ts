import { describe, expect, it } from 'vitest';
import {
  DEFAULT_LOCALE,
  LOCALES,
  MESSAGES,
  POLICY_CONTENT,
  getLandingContent,
  getPolicyContent,
  isLocale,
  resolveLocale,
  translate,
} from './index';
import type { Locale } from './index';

const collectStrings = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(collectStrings);
  if (value && typeof value === 'object') return Object.values(value).flatMap(collectStrings);
  return [];
};

const placeholders = (texts: string[]): string[] =>
  texts.flatMap((text) => Array.from(text.matchAll(/\[[A-Z][A-Z0-9 _/,:()-]+\]/g), (match) => match[0])).sort();

describe('i18n localization', () => {
  it('defaults to Vietnamese', () => {
    expect(DEFAULT_LOCALE).toBe('vi');
    expect(resolveLocale(undefined)).toBe('vi');
    expect(resolveLocale('fr')).toBe('vi');
    expect(isLocale('en')).toBe(true);
    expect(isLocale('vi')).toBe(true);
    expect(isLocale('EN')).toBe(false);
    expect(LOCALES).toEqual(['vi', 'en']);
  });

  it('keeps message key parity between vi and en with no empty translations', () => {
    const viKeys = Object.keys(MESSAGES.vi).sort();
    const enKeys = Object.keys(MESSAGES.en).sort();
    expect(viKeys).toEqual(enKeys);
    for (const key of viKeys) {
      expect(MESSAGES.vi[key as keyof typeof MESSAGES.vi].trim().length).toBeGreaterThan(0);
      expect(MESSAGES.en[key as keyof typeof MESSAGES.en].trim().length).toBeGreaterThan(0);
    }
  });

  it('interpolates parameters and falls back to English for unknown keys', () => {
    expect(translate('vi', 'login.resendIn', { seconds: 30 })).toBe('Gửi lại sau 30s');
    expect(translate('en', 'login.resendIn', { seconds: 30 })).toBe('Resend in 30s');
    expect(translate('vi', 'login.resendIn')).toContain('{seconds}');
  });

  it('provides localized policy content with identical structure and legal placeholders', () => {
    const en = getPolicyContent('en');
    const vi = getPolicyContent('vi');
    expect(en.draftBannerText).toContain('Draft');
    expect(vi.draftBannerText).toContain('Bản nháp');
    expect(vi.faqSections.length).toBe(en.faqSections.length);
    expect(vi.supportCategories.length).toBe(en.supportCategories.length);
    expect(vi.privacySections.map((s) => s.heading.match(/^\d+\./)?.[0])).toEqual(
      en.privacySections.map((s) => s.heading.match(/^\d+\./)?.[0]),
    );
    expect(vi.termsSections.map((s) => s.heading.match(/^\d+\./)?.[0])).toEqual(
      en.termsSections.map((s) => s.heading.match(/^\d+\./)?.[0]),
    );
    expect(placeholders(collectStrings(POLICY_CONTENT.vi))).toEqual(placeholders(collectStrings(POLICY_CONTENT.en)));
    expect(placeholders(collectStrings(POLICY_CONTENT.vi))).toContain('[INSERT RETENTION SCHEDULE]');
    expect(placeholders(collectStrings(POLICY_CONTENT.vi))).toContain('[APPLICABLE JURISDICTION]');
  });

  it('provides localized landing content with identical array lengths', () => {
    const en = getLandingContent('en');
    const vi = getLandingContent('vi');
    expect(vi.features.length).toBe(en.features.length);
    expect(vi.steps.length).toBe(en.steps.length);
    expect(vi.coachHighlights.length).toBe(en.coachHighlights.length);
    expect(vi.nutritionPoints.length).toBe(en.nutritionPoints.length);
    expect(vi.mealFlow.length).toBe(en.mealFlow.length);
    expect(vi.plannerItems.length).toBe(en.plannerItems.length);
    expect(vi.privacyCards.length).toBe(en.privacyCards.length);
    expect(vi.plans.length).toBe(en.plans.length);
    expect(vi.faqs.length).toBe(en.faqs.length);
    for (const locale of LOCALES as readonly Locale[]) {
      const content = getLandingContent(locale);
      for (const item of content.features) expect(MESSAGES[locale][item.title]).toBeDefined();
      for (const item of content.plans) expect(MESSAGES[locale][item.cta]).toBeDefined();
      for (const item of content.faqs) expect(MESSAGES[locale][item.answer]).toBeDefined();
    }
  });
});
