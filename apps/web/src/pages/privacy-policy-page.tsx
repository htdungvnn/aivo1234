import { PolicyPageShell, PolicySections } from '../components/policy-notices.tsx';
import { useI18n } from '../lib/i18n-context.ts';

export function PrivacyPolicyPage() {
  const { t, policy } = useI18n();
  return (
    <PolicyPageShell
      title={policy.privacyMeta.title}
      subtitle={t('policy.subtitle.privacy')}
      meta={[
        { label: t('policy.effectiveDate'), value: policy.privacyMeta.effectiveDate },
        { label: t('policy.lastUpdated'), value: policy.privacyMeta.lastUpdated },
        { label: t('policy.controller'), value: policy.privacyMeta.controller },
      ]}
      draft
    >
      <PolicySections sections={policy.privacySections} />
    </PolicyPageShell>
  );
}
