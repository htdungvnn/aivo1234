import type { Locale } from '@aivo/contracts';
import { useI18n } from '../lib/i18n-context.ts';

export function LocaleSwitcher({ className = '' }: { className?: string }) {
  const { locale, setLocale, t } = useI18n();
  const options: Array<{ value: Locale; label: string }> = [
    { value: 'vi', label: 'VN' },
    { value: 'en', label: 'EN' },
  ];

  return (
    <div
      role="group"
      aria-label={t('common.language')}
      className={`inline-flex items-center rounded-full border border-[#5a4136] p-0.5 ${className}`}
    >
      {options.map((option) => {
        const active = locale === option.value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            aria-label={option.value === 'vi' ? t('common.switchToVietnamese') : t('common.switchToEnglish')}
            onClick={() => setLocale(option.value)}
            className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors ${
              active
                ? 'bg-[#ff6b00] text-white'
                : 'text-[#9ca3af] hover:text-[#e2e2e6]'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
