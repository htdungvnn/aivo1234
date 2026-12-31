import { useI18n } from '../lib/i18n-context.ts';
import {
  POLICY_ROUTES,
  TERMS_VERSION,
  type PolicySection,
} from '@aivo/contracts';
import { useState, type MouseEvent, type ReactNode } from 'react';

export interface PolicyPageShellProps {
  title: string;
  subtitle: string;
  meta?: Array<{ label: string; value: string }>;
  draft?: boolean;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function PolicyPageShell({ title, subtitle, meta, draft = false, headerActions, children }: PolicyPageShellProps) {
  const { t, policy } = useI18n();
  return (
    <div className="min-h-screen bg-[#111317] text-[#e2e2e6]">
      <header className="w-full border-b border-[#333538] px-6 py-6 md:px-12">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <a href="/" className="flex items-center" aria-label="AIVO home">
            <img src="/aivo-logo.svg" alt="AIVO" className="h-8 w-auto object-contain" />
          </a>
          <div className="flex items-center gap-5 text-sm text-[#e2bfb0]">
            {headerActions}
            <a href={POLICY_ROUTES.faq} className="hover:text-[#e2e2e6]">{t('common.faq')}</a>
            <a href={POLICY_ROUTES.support} className="hover:text-[#e2e2e6]">{t('common.support')}</a>
            <a href={POLICY_ROUTES.privacyPolicy} className="hover:text-[#e2e2e6]">{t('common.privacy')}</a>
            <a href={POLICY_ROUTES.termsOfService} className="hover:text-[#e2e2e6]">{t('common.terms')}</a>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-6 py-12 md:px-8">
        {draft && (
          <div
            role="status"
            className="mb-8 rounded-lg border border-[#93000a] bg-[#93000a]/30 px-4 py-3 text-sm font-medium text-[#ffb4ab]"
          >
            {policy.draftBannerText}
          </div>
        )}
        <h1 className="font-display text-3xl font-bold text-white md:text-4xl">{title}</h1>
        <p className="mt-3 text-base text-[#e2bfb0]">{subtitle}</p>
        {meta && meta.length > 0 && (
          <dl className="mt-6 grid gap-2 rounded-lg border border-[#333538] bg-[#1a1c1f] p-4 text-sm">
            {meta.map((item) => (
              <div key={item.label} className="flex flex-wrap gap-2">
                <dt className="font-semibold text-white">{item.label}:</dt>
                <dd className="text-[#e2e2e6]">{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-10 space-y-8">{children}</div>
      </main>
      <footer className="border-t border-[#333538] px-6 py-6 text-sm text-[#e2bfb0] md:px-12">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4">
          <p>{t('common.copyright')}</p>
          <div className="flex items-center gap-5">
            <a href={POLICY_ROUTES.faq} className="hover:text-[#e2e2e6]">{t('common.faq')}</a>
            <a href={POLICY_ROUTES.support} className="hover:text-[#e2e2e6]">{t('common.support')}</a>
            <a href={POLICY_ROUTES.privacyPolicy} className="hover:text-[#e2e2e6]">{t('common.privacyPolicy')}</a>
            <a href={POLICY_ROUTES.termsOfService} className="hover:text-[#e2e2e6]">{t('common.termsOfService')}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function PolicySections({ sections }: { sections: PolicySection[] }) {
  return (
    <>
      {sections.map((section) => (
        <section key={section.heading} className="space-y-3">
          <h2 className="text-xl font-semibold text-white">{section.heading}</h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-6 text-[#e2e2e6]">
              {paragraph}
            </p>
          ))}
          {section.bullets && (
            <ul className="list-disc space-y-2 pl-6 text-sm leading-6 text-[#e2e2e6]">
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          )}
          {section.numbered && (
            <ol className="list-decimal space-y-2 pl-6 text-sm leading-6 text-[#e2e2e6]">
              {section.numbered.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ol>
          )}
          {section.note && (
            <p className="rounded-lg border-l-4 border-l-[#ff6b00] bg-[#1e2023] px-4 py-3 text-sm leading-6 text-[#e2bfb0]">
              {section.note}
            </p>
          )}
        </section>
      ))}
    </>
  );
}

export function AiOutputDisclaimer() {
  const { policy } = useI18n();
  return (
    <div className="rounded-lg border border-[#333538] border-l-4 border-l-[#ff6b00] bg-[#1e2023] p-4 text-sm text-[#e2e2e6]">
      <h3 className="font-semibold text-white">{policy.contextualNotices.aiOutput.title}</h3>
      <p className="mt-1 leading-6 text-[#e2bfb0]">{policy.contextualNotices.aiOutput.body}</p>
    </div>
  );
}

export function NutritionEstimateNotice() {
  const { policy } = useI18n();
  return (
    <div className="rounded-lg border border-[#333538] border-l-4 border-l-[#ff6b00] bg-[#1e2023] p-4 text-sm text-[#e2e2e6]">
      <h3 className="font-semibold text-white">{policy.contextualNotices.nutritionEstimate.title}</h3>
      <p className="mt-1 leading-6 text-[#e2bfb0]">{policy.contextualNotices.nutritionEstimate.body}</p>
    </div>
  );
}

interface WorkoutSafetyWarningProps {
  onAcknowledge?: () => void;
}

export function WorkoutSafetyWarning({ onAcknowledge }: WorkoutSafetyWarningProps) {
  const { policy } = useI18n();
  const [acknowledged, setAcknowledged] = useState(false);

  return (
    <div className="rounded-lg border border-[#333538] border-l-4 border-l-[#ff6b00] bg-[#1e2023] p-4 text-sm text-[#e2e2e6]">
      <h3 className="font-semibold text-white">{policy.contextualNotices.workoutSafety.title}</h3>
      <p className="mt-1 leading-6 text-[#e2bfb0]">{policy.contextualNotices.workoutSafety.body}</p>
      <label className="mt-4 flex items-start gap-3 text-sm text-[#e2e2e6]">
        <input
          type="checkbox"
          checked={acknowledged}
          onChange={(event) => setAcknowledged(event.target.checked)}
          className="mt-1 h-4 w-4 accent-[#ff6b00]"
        />
        <span>{policy.contextualNotices.workoutSafety.checkbox}</span>
      </label>
      <button
        type="button"
        disabled={!acknowledged}
        onClick={onAcknowledge}
        className="mt-4 rounded-lg bg-[#ff6b00] px-4 py-2 text-sm font-semibold text-[#572000] hover:bg-[#ffb693] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {policy.contextualNotices.workoutSafety.button}
      </button>
    </div>
  );
}

export function TermsAcceptanceCheckbox({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const { t, policy } = useI18n();
  const stopLinkPropagation = (event: MouseEvent<HTMLAnchorElement>) => event.stopPropagation();

  return (
    <div className="mt-6 flex items-start gap-3 rounded-lg border border-[#333538] bg-[#0c0e11] p-4 text-sm leading-5 text-[#e2bfb0]">
      <input
        id="terms-acceptance"
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[#ff6b00]"
      />
      <label htmlFor="terms-acceptance" className="cursor-pointer">
        {t('login.termsAgree')}{' '}
        <a
          href={POLICY_ROUTES.termsOfService}
          onClick={stopLinkPropagation}
          className="text-[#e2e2e6] underline underline-offset-4"
        >
          {t('common.termsOfService')}
        </a>{' '}
        {t('login.termsAnd')}{' '}
        <a
          href={POLICY_ROUTES.privacyPolicy}
          onClick={stopLinkPropagation}
          className="text-[#e2e2e6] underline underline-offset-4"
        >
          {t('common.privacyPolicy')}
        </a>
        .
      </label>
      <span className="sr-only">{policy.termsCheckboxLabel} ({TERMS_VERSION})</span>
    </div>
  );
}
