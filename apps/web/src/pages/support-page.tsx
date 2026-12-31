import { SUPPORT_EMAIL } from '@aivo/contracts';
import { PolicyPageShell } from '../components/policy-notices.tsx';
import { useI18n } from '../lib/i18n-context.ts';

export function SupportPage() {
  const { t, policy } = useI18n();
  return (
    <PolicyPageShell
      title={t('common.support')}
      subtitle={t('policy.subtitle.support')}
    >
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-white">{t('policy.supportCategories')}</h2>
        <div className="overflow-hidden rounded-lg border border-[#333538]">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-[#1a1c1f] text-white">
              <tr>
                <th className="px-4 py-3 font-semibold">{t('policy.category')}</th>
                <th className="px-4 py-3 font-semibold">{t('policy.description')}</th>
              </tr>
            </thead>
            <tbody>
              {policy.supportCategories.map((item) => (
                <tr key={item.category} className="border-t border-[#333538]">
                  <td className="px-4 py-3 font-medium text-white">{item.category}</td>
                  <td className="px-4 py-3 text-[#e2bfb0]">{item.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4 rounded-lg border border-[#333538] bg-[#1a1c1f] p-6">
        <h2 className="text-xl font-semibold text-white">{t('policy.stillNeedHelp')}</h2>
        <p className="text-sm leading-6 text-[#e2e2e6]">
          {t('policy.cantFind')}
        </p>
        <a
          href={`mailto:${SUPPORT_EMAIL}`}
          className="inline-flex rounded-lg bg-[#ff6b00] px-4 py-3 text-sm font-semibold text-[#572000] hover:bg-[#ffb693]"
        >
          {SUPPORT_EMAIL}
        </a>
        <div className="space-y-2 border-t border-[#333538] pt-4 text-sm leading-6 text-[#e2bfb0]">
          <p><strong className="text-white">{t('policy.privacyNotice')}</strong> {policy.supportNotices.privacy}</p>
          <p><strong className="text-white">{t('policy.emergencyNotice')}</strong> {policy.supportNotices.emergency}</p>
          <p><strong className="text-white">{t('policy.supportDisclaimer')}</strong> {policy.supportNotices.disclaimer}</p>
        </div>
      </section>
    </PolicyPageShell>
  );
}
