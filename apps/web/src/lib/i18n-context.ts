import { createContext, useContext } from 'react';
import type { Locale } from '@aivo/contracts';
import type { getLandingContent, getPolicyContent, MessageKey, MessageParams } from '@aivo/contracts';

export interface I18nContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: MessageKey, params?: MessageParams) => string;
  policy: ReturnType<typeof getPolicyContent>;
  landing: ReturnType<typeof getLandingContent>;
}

export const I18nContext = createContext<I18nContextValue | null>(null);

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used within I18nProvider');
  return context;
}
