import { PRIVACY_META, PRIVACY_SECTIONS } from '@aivo/contracts';
import { PolicyPageShell, PolicySections } from '../components/policy-notices.tsx';

export function PrivacyPolicyPage() {
  return (
    <PolicyPageShell
      title={PRIVACY_META.title}
      subtitle="How AIVO collects, uses, stores, discloses, and protects personal information."
      meta={[
        { label: 'Effective Date', value: PRIVACY_META.effectiveDate },
        { label: 'Last Updated', value: PRIVACY_META.lastUpdated },
        { label: 'Controller/Operator', value: PRIVACY_META.controller },
      ]}
      draft
    >
      <PolicySections sections={PRIVACY_SECTIONS} />
    </PolicyPageShell>
  );
}
