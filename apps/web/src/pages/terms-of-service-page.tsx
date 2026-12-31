import { TERMS_META, TERMS_SECTIONS } from '@aivo/contracts';
import { PolicyPageShell, PolicySections } from '../components/policy-notices.tsx';

export function TermsOfServicePage() {
  return (
    <PolicyPageShell
      title={TERMS_META.title}
      subtitle="Terms governing access to and use of AIVO."
      meta={[
        { label: 'Effective Date', value: TERMS_META.effectiveDate },
        { label: 'Last Updated', value: TERMS_META.lastUpdated },
        { label: 'Contracting Party', value: TERMS_META.contractingParty },
      ]}
      draft
    >
      <PolicySections sections={TERMS_SECTIONS} />
    </PolicyPageShell>
  );
}
