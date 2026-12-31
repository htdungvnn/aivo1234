import { POLICY_ROUTES } from '@aivo/contracts';
import { PolicyPageShell } from '../components/policy-notices.tsx';
import { useI18n } from '../lib/i18n-context.ts';
import { LocaleSwitcher } from '../components/locale-switcher.tsx';

export function FaqPage() {
  const { t, policy } = useI18n();
  return (
    <PolicyPageShell
      title={t('common.faq')}
      subtitle={t('policy.subtitle.faq')}
      headerActions={<LocaleSwitcher className="border-[#333538] bg-[#1a1c1f]" />}
    >
      {policy.faqSections.map((section) => (
        <section key={section.title} className="space-y-4">
          <h2 className="text-xl font-semibold text-white">{section.title}</h2>
          <div className="space-y-3">
            {section.items.map((item) => (
              <details
                key={item.question}
                className="group rounded-lg border border-[#333538] bg-[#1a1c1f] p-4"
              >
                <summary className="cursor-pointer list-none font-semibold text-white marker:hidden">
                  {item.question}
                </summary>
                <p className="mt-3 text-sm leading-6 text-[#e2bfb0]">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ))}
      <p className="text-sm text-[#e2bfb0]">
        {t('policy.stillNeedHelpShort')}{' '}
        <a href={POLICY_ROUTES.support} className="text-[#ff6b00] underline underline-offset-4">
          {t('policy.contactSupport')}
        </a>
        .
      </p>
    </PolicyPageShell>
  );
}
