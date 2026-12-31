import { PolicyPageShell, PolicySections } from '../components/policy-notices.tsx';
import { useI18n } from '../lib/i18n-context.ts';

export function TermsOfServicePage() {
  const { t, policy } = useI18n();
  return (
    <PolicyPageShell
      title={policy.termsMeta.title}
      subtitle={t('policy.subtitle.terms')}
      meta={[
        { label: t('policy.effectiveDate'), value: policy.termsMeta.effectiveDate },
        { label: t('policy.lastUpdated'), value: policy.termsMeta.lastUpdated },
        { label: t('policy.contractingParty'), value: policy.termsMeta.contractingParty },
      ]}
      draft
    >
      <PolicySections sections={policy.termsSections} />
    </PolicyPageShell>
  );
}
